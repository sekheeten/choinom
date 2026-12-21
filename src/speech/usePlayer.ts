import { useCallback, useEffect, useRef, useState } from 'react'
import type { Engine } from '../engine/engine'
import type { SpokenWord } from '../engine/words'
import { activeWordIndex } from './highlight'
import type { Line } from './lines'
import type { SpeechSettings } from './settings'

export type PlayerStatus = 'loading' | 'ready' | 'generating' | 'playing' | 'error'
export type PlayerError = 'emptyText' | 'engineFailed' | 'synthFailed' | 'playFailed'

/** What is being heard right now. */
export interface NowPlaying {
  lineNumber: number
  words: SpokenWord[]
  activeWord: number
  peaks: number[]
  /** 0..1 through the current line's audio. */
  progress: number
}

interface Clip {
  url: string
  words: SpokenWord[]
  peaks: number[]
  durationMs: number
}

const MAX_CACHED_CLIPS = 50

// A silent 1-sample WAV. Playing it inside the tap lets iOS Safari play the real audio later,
// after the voice has answered.
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQIAAAAAAA=='

const keyOf = (text: string, s: SpeechSettings) => JSON.stringify([text, s.voice, s.rate, s.pitch])

/** Reads lines aloud one after another, and downloads the audio for any text. */
export function usePlayer(engine: Engine, settings: SpeechSettings) {
  const [status, setStatus] = useState<PlayerStatus>('loading')
  const [error, setError] = useState<PlayerError | null>(null)
  const [now, setNow] = useState<NowPlaying | null>(null)
  const [audio] = useState(() => new Audio())
  const clips = useRef(new Map<string, Clip>())
  const run = useRef(0) // bumps on every play/stop, so an older run knows to quit
  const frame = useRef(0)
  const endCurrent = useRef<(() => void) | null>(null)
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
    const cache = clips.current
    return () => {
      audio.pause()
      cancelAnimationFrame(frame.current)
      cache.forEach((clip) => URL.revokeObjectURL(clip.url))
      cache.clear()
    }
  }, [audio])

  const getClip = useCallback(
    async (text: string): Promise<Clip> => {
      const key = keyOf(text, settings)
      const cached = clips.current.get(key)
      if (cached) return cached
      const speech = await engine.synthesize(text, settings)
      const clip = { ...speech, url: URL.createObjectURL(speech.wav) }
      clips.current.set(key, clip)
      if (clips.current.size > MAX_CACHED_CLIPS) {
        const [oldestKey, oldest] = clips.current.entries().next().value!
        URL.revokeObjectURL(oldest.url)
        clips.current.delete(oldestKey)
      }
      return clip
    },
    [engine, settings],
  )

  const unlockAudio = useCallback(() => {
    if (unlocked.current) return
    unlocked.current = true
    audio.src = SILENT_WAV
    audio.play().catch(() => {}) // only unlocks; the real play reports its own failure
  }, [audio])

  /** Resolves true when the clip played to its end, false when stopped or refused. */
  const playClip = useCallback(
    (clip: Clip) =>
      new Promise<boolean>((resolve) => {
        const settle = (finished: boolean) => {
          audio.removeEventListener('ended', onEnded)
          cancelAnimationFrame(frame.current)
          endCurrent.current = null
          resolve(finished)
        }
        const onEnded = () => settle(true)
        endCurrent.current = () => settle(false)
        audio.addEventListener('ended', onEnded)
        audio.src = clip.url
        audio.currentTime = 0
        audio.play().then(
          () => {
            setStatus('playing')
            const track = () => {
              const ms = audio.currentTime * 1000
              setNow((current) =>
                current && {
                  ...current,
                  activeWord: activeWordIndex(clip.words, ms),
                  progress: Math.min(1, ms / clip.durationMs),
                },
              )
              frame.current = requestAnimationFrame(track)
            }
            track()
          },
          () => {
            setError('playFailed')
            settle(false)
          },
        )
      }),
    [audio],
  )

  const stop = useCallback(() => {
    run.current++
    audio.pause()
    endCurrent.current?.()
    setNow(null)
    setStatus((current) => (current === 'error' || current === 'loading' ? current : 'ready'))
  }, [audio])

  const playLines = useCallback(
    async (lines: Line[]) => {
      if (status !== 'ready' && status !== 'playing') return
      if (lines.length === 0) {
        setError('emptyText')
        return
      }
      endCurrent.current?.()
      setError(null)
      unlockAudio()
      const token = ++run.current
      for (const line of lines) {
        setStatus((current) => (current === 'playing' ? current : 'generating'))
        let clip: Clip
        try {
          clip = await getClip(line.text)
        } catch {
          if (token !== run.current) return
          setError('synthFailed')
          setNow(null)
          setStatus('ready')
          return
        }
        if (token !== run.current) return
        setNow({ lineNumber: line.number, words: clip.words, activeWord: -1, peaks: clip.peaks, progress: 0 })
        const finished = await playClip(clip)
        if (token !== run.current) return
        if (!finished) {
          setNow(null)
          setStatus('ready')
          return
        }
      }
      setNow(null)
      setStatus('ready')
    },
    [status, unlockAudio, getClip, playClip],
  )

  const download = useCallback(
    async (text: string, fileName: string) => {
      if (status !== 'ready' && status !== 'playing') return
      if (!text.trim()) {
        setError('emptyText')
        return
      }
      setError(null)
      const wasPlaying = status === 'playing'
      if (!wasPlaying) setStatus('generating')
      try {
        const clip = await getClip(text)
        const link = document.createElement('a')
        link.href = clip.url
        link.download = fileName
        link.click()
      } catch {
        setError('synthFailed')
      }
      if (!wasPlaying) setStatus('ready')
    },
    [status, getClip],
  )

  return { status, error, now, playLines, download, stop }
}
