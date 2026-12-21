import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Engine } from '../engine/engine'
import type { SpokenWord } from '../engine/words'
import { activeWordIndex } from './highlight'
import type { SpeechSettings } from './settings'

export type SpeechStatus = 'loading' | 'ready' | 'generating' | 'playing' | 'error'
export type SpeechError = 'emptyText' | 'engineFailed' | 'synthFailed' | 'playFailed'

/** Audio made for one exact text + settings. */
interface Rendered {
  key: string
  url: string
  words: SpokenWord[]
}

// A silent 1-sample WAV. Playing it inside the tap lets iOS Safari play the real audio later,
// after the voice has answered.
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQIAAAAAAA=='

const keyOf = (text: string, s: SpeechSettings) => JSON.stringify([text, s.voice, s.rate, s.pitch])

/**
 * Listen / Stop / Download for the page. Download is only offered while the audio
 * matches the current text and settings, so people save exactly what they heard.
 */
export function useSpeech(engine: Engine, text: string, settings: SpeechSettings) {
  const [status, setStatus] = useState<SpeechStatus>('loading')
  const [error, setError] = useState<SpeechError | null>(null)
  const [rendered, setRendered] = useState<Rendered | null>(null)
  const [activeWord, setActiveWord] = useState(-1)
  const [audio] = useState(() => new Audio())
  const frame = useRef(0)
  const unlocked = useRef(false)

  useEffect(() => {
    let live = true
    engine.ready.then(
      () => live && setStatus('ready'),
      () => {
        if (!live) return
        setStatus('error')
        setError('engineFailed')
      },
    )
    return () => {
      live = false
    }
  }, [engine])

  useEffect(() => {
    if (!rendered) return
    return () => URL.revokeObjectURL(rendered.url)
  }, [rendered])

  const finish = useCallback(() => {
    cancelAnimationFrame(frame.current)
    setActiveWord(-1)
    setStatus('ready')
  }, [])

  useEffect(() => {
    const onEnded = () => {
      if (audio.src !== SILENT_WAV) finish() // the unlock clip ending means nothing
    }
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('ended', onEnded)
      audio.pause()
      cancelAnimationFrame(frame.current)
    }
  }, [audio, finish])

  const play = useCallback(
    async (speech: Rendered) => {
      if (audio.src !== speech.url) audio.src = speech.url
      audio.currentTime = 0
      try {
        await audio.play()
      } catch {
        setError('playFailed') // e.g. the browser blocked playback; pressing Listen again retries
        setStatus('ready')
        return
      }
      setStatus('playing')
      const track = () => {
        setActiveWord(activeWordIndex(speech.words, audio.currentTime * 1000))
        frame.current = requestAnimationFrame(track)
      }
      track()
    },
    [audio],
  )

  const key = keyOf(text, settings)
  const current = rendered?.key === key ? rendered : null
  const latestKey = useRef(key)
  useLayoutEffect(() => {
    latestKey.current = key
  })

  const unlockAudio = useCallback(() => {
    if (unlocked.current) return
    unlocked.current = true
    audio.src = SILENT_WAV
    audio.play().catch(() => {}) // only unlocks; the real play reports its own failure
  }, [audio])

  const listen = useCallback(() => {
    if (status !== 'ready') return
    if (!text.trim()) {
      setError('emptyText')
      return
    }
    setError(null)
    unlockAudio()
    if (current) {
      void play(current)
      return
    }
    setStatus('generating')
    engine.synthesize(text, settings).then(
      (speech) => {
        const next = { key, url: URL.createObjectURL(speech.wav), words: speech.words }
        setRendered(next)
        if (next.key !== latestKey.current) {
          setStatus('ready') // the text or settings changed meanwhile; don't play stale audio
          return
        }
        return play(next)
      },
      () => {
        setError('synthFailed')
        setStatus('ready')
      },
    )
  }, [status, text, settings, key, current, engine, play, unlockAudio])

  const stop = useCallback(() => {
    audio.pause()
    finish()
  }, [audio, finish])

  return {
    status,
    error,
    activeWord,
    words: current?.words ?? [],
    downloadUrl: current?.url ?? null,
    listen,
    stop,
  }
}
