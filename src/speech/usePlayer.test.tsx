import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Engine, Speech } from '../engine/engine'
import type { Line } from './lines'
import { DEFAULT_SETTINGS, type SpeechSettings } from './settings'
import { usePlayer } from './usePlayer'

const speechFor = (text: string): Speech => ({
  wav: new Blob([text], { type: 'audio/wav' }),
  words: [{ start: 0, end: text.length, atMs: 0 }],
  durationMs: 500,
  peaks: [0.2, 0.8],
})

function fakeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    ready: Promise.resolve(),
    synthesize: vi.fn((text: string) => Promise.resolve(speechFor(text))),
    dispose: vi.fn(),
    ...overrides,
  }
}

const LINES: Line[] = [
  { number: 1, text: 'Сайн байна уу?' },
  { number: 3, text: 'Би монгол' },
]

let audioElement: HTMLMediaElement | undefined
const endClip = () => act(() => void audioElement!.dispatchEvent(new Event('ended')))

function render(engine: Engine, settings: SpeechSettings = DEFAULT_SETTINGS) {
  return renderHook((props) => usePlayer(engine, props.settings), { initialProps: { settings } })
}

async function ready(engine = fakeEngine()) {
  const hook = render(engine)
  await waitFor(() => expect(hook.result.current.status).toBe('ready'))
  return { ...hook, engine }
}

beforeEach(() => {
  let n = 0
  vi.stubGlobal('URL', Object.assign(URL, {
    createObjectURL: vi.fn(() => `blob:fake/${++n}`),
    revokeObjectURL: vi.fn(),
  }))
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    audioElement = this
    return Promise.resolve()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('usePlayer', () => {
  it('is loading until the voice is ready', async () => {
    const { result } = render(fakeEngine())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
  })

  it('reports a voice that failed to load', async () => {
    const { result } = render(fakeEngine({ ready: Promise.reject(new Error('no wasm')) }))
    await waitFor(() => expect(result.current.error).toBe('engineFailed'))
    expect(result.current.status).toBe('error')
  })

  it('asks for text when there are no lines', async () => {
    const { result, engine } = await ready()
    act(() => void result.current.playLines([]))
    expect(result.current.error).toBe('emptyText')
    expect(engine.synthesize).not.toHaveBeenCalled()
  })

  it('plays the lines one after another', async () => {
    const { result, engine } = await ready()
    act(() => void result.current.playLines(LINES))
    await waitFor(() => expect(result.current.now?.lineNumber).toBe(1))
    expect(result.current.status).toBe('playing')
    expect(result.current.now?.peaks).toEqual([0.2, 0.8])

    endClip()
    await waitFor(() => expect(result.current.now?.lineNumber).toBe(3))
    endClip()
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.now).toBeNull()
    expect(vi.mocked(engine.synthesize).mock.calls.map(([text]) => text)).toEqual([
      'Сайн байна уу?',
      'Би монгол',
    ])
  })

  it('stops and does not go on to the next line', async () => {
    const { result } = await ready()
    act(() => void result.current.playLines(LINES))
    await waitFor(() => expect(result.current.now?.lineNumber).toBe(1))
    act(() => result.current.stop())
    expect(result.current.status).toBe('ready')
    expect(result.current.now).toBeNull()
    endClip()
    expect(result.current.now).toBeNull()
  })

  it('reuses audio it already made', async () => {
    const { result, engine } = await ready()
    act(() => void result.current.playLines([LINES[0]]))
    await waitFor(() => expect(result.current.status).toBe('playing'))
    endClip()
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => void result.current.playLines([LINES[0]]))
    await waitFor(() => expect(result.current.status).toBe('playing'))
    expect(engine.synthesize).toHaveBeenCalledTimes(1)
  })

  it('makes new audio when a setting changes', async () => {
    const { result, rerender, engine } = await ready()
    act(() => void result.current.playLines([LINES[0]]))
    await waitFor(() => expect(result.current.status).toBe('playing'))
    act(() => result.current.stop())
    rerender({ settings: { ...DEFAULT_SETTINGS, rate: 300 } })
    act(() => void result.current.playLines([LINES[0]]))
    await waitFor(() => expect(result.current.status).toBe('playing'))
    expect(engine.synthesize).toHaveBeenCalledTimes(2)
    expect(vi.mocked(engine.synthesize).mock.calls[1][1].rate).toBe(300)
  })

  it('unlocks audio inside the tap, before the voice answers', async () => {
    const { result } = await ready(fakeEngine({ synthesize: vi.fn(() => new Promise<Speech>(() => {})) }))
    const play = vi.mocked(HTMLMediaElement.prototype.play)
    play.mockClear()
    act(() => void result.current.playLines(LINES))
    expect(play).toHaveBeenCalledTimes(1)
    expect(result.current.status).toBe('generating')
  })

  it('reports text the voice could not read', async () => {
    const { result } = await ready(fakeEngine({ synthesize: vi.fn(() => Promise.reject(new Error('boom'))) }))
    act(() => void result.current.playLines(LINES))
    await waitFor(() => expect(result.current.error).toBe('synthFailed'))
    expect(result.current.status).toBe('ready')
  })

  it('says so when the browser refuses to play', async () => {
    const { result } = await ready()
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('NotAllowedError'))
    act(() => void result.current.playLines(LINES))
    await waitFor(() => expect(result.current.error).toBe('playFailed'))
    expect(result.current.status).toBe('ready')
  })

  it('downloads the audio for a text without playing it', async () => {
    const clicked: { href: string; download: string }[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push({ href: this.href, download: this.download })
    })
    const { result, engine } = await ready()
    await act(async () => result.current.download('Сайн байна уу?\nБи монгол', 'choinom.wav'))
    expect(engine.synthesize).toHaveBeenCalledWith('Сайн байна уу?\nБи монгол', DEFAULT_SETTINGS)
    expect(clicked).toEqual([{ href: 'blob:fake/1', download: 'choinom.wav' }])
    expect(result.current.status).toBe('ready')
  })

  it('asks for text before downloading blank text', async () => {
    const { result, engine } = await ready()
    await act(async () => result.current.download('  ', 'choinom.wav'))
    expect(result.current.error).toBe('emptyText')
    expect(engine.synthesize).not.toHaveBeenCalled()
  })
})
