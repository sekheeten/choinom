import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Engine, Speech } from '../engine/engine'
import { DEFAULT_SETTINGS, type SpeechSettings } from './settings'
import { useSpeech } from './useSpeech'

const speech: Speech = {
  wav: new Blob(['wav'], { type: 'audio/wav' }),
  words: [{ start: 0, end: 4, atMs: 0 }],
  durationMs: 500,
}

function fakeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    ready: Promise.resolve(),
    synthesize: vi.fn(() => Promise.resolve(speech)),
    dispose: vi.fn(),
    ...overrides,
  }
}

function render(engine: Engine, text = 'Сайн байна', settings: SpeechSettings = DEFAULT_SETTINGS) {
  return renderHook((props) => useSpeech(engine, props.text, props.settings), {
    initialProps: { text, settings },
  })
}

beforeEach(() => {
  let n = 0
  vi.stubGlobal('URL', Object.assign(URL, {
    createObjectURL: vi.fn(() => `blob:fake/${++n}`),
    revokeObjectURL: vi.fn(),
  }))
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  cleanup() // unmount while play/pause are still stubbed
  vi.restoreAllMocks()
})

describe('useSpeech', () => {
  it('is loading until the voice is ready', async () => {
    const { result } = render(fakeEngine())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
  })

  it('reports a voice that failed to load', async () => {
    const { result } = render(fakeEngine({ ready: Promise.reject(new Error('no wasm')) }))
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toBe('engineFailed')
  })

  it('asks for text instead of reading blank text', async () => {
    const engine = fakeEngine()
    const { result } = render(engine, '   ')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    expect(result.current.error).toBe('emptyText')
    expect(engine.synthesize).not.toHaveBeenCalled()
  })

  it('plays the speech and offers it for download', async () => {
    const { result } = render(fakeEngine())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    expect(result.current.status).toBe('generating')
    await waitFor(() => expect(result.current.status).toBe('playing'))
    expect(result.current.downloadUrl).toMatch(/^blob:/)
    expect(result.current.words).toEqual(speech.words)
  })

  it('stops offering the download once the text changes', async () => {
    const { result, rerender } = render(fakeEngine())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.downloadUrl).not.toBeNull())
    rerender({ text: 'Сайн байна уу', settings: DEFAULT_SETTINGS })
    expect(result.current.downloadUrl).toBeNull()
  })

  it('stops offering the download once a setting changes', async () => {
    const { result, rerender } = render(fakeEngine())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.downloadUrl).not.toBeNull())
    rerender({ text: 'Сайн байна', settings: { ...DEFAULT_SETTINGS, rate: 200 } })
    expect(result.current.downloadUrl).toBeNull()
  })

  it('stops playing on stop', async () => {
    const { result } = render(fakeEngine())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.status).toBe('playing'))
    act(() => result.current.stop())
    expect(result.current.status).toBe('ready')
    expect(result.current.activeWord).toBe(-1)
  })

  it('reuses the audio when nothing changed', async () => {
    const engine = fakeEngine()
    const { result } = render(engine)
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.status).toBe('playing'))
    act(() => result.current.stop())
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.status).toBe('playing'))
    expect(engine.synthesize).toHaveBeenCalledTimes(1)
  })

  it('reports text the voice could not read', async () => {
    const engine = fakeEngine({ synthesize: vi.fn(() => Promise.reject(new Error('boom'))) })
    const { result } = render(engine)
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.error).toBe('synthFailed'))
    expect(result.current.status).toBe('ready')
  })

  it('does not play audio made for text that has since changed', async () => {
    let finish!: (s: Speech) => void
    const engine = fakeEngine({ synthesize: vi.fn(() => new Promise<Speech>((r) => (finish = r))) })
    const { result, rerender } = render(engine)
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    rerender({ text: 'Өөр бичвэр', settings: DEFAULT_SETTINGS })
    await act(async () => finish(speech))

    expect(result.current.status).toBe('ready')
    expect(result.current.downloadUrl).toBeNull()
    expect(result.current.words).toEqual([])
  })

  it('unlocks audio inside the tap, before the voice answers', async () => {
    const engine = fakeEngine({ synthesize: vi.fn(() => new Promise<Speech>(() => {})) })
    const { result } = render(engine)
    await waitFor(() => expect(result.current.status).toBe('ready'))
    const play = vi.mocked(HTMLMediaElement.prototype.play)
    play.mockClear()
    act(() => result.current.listen())
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('says so when the browser refuses to play', async () => {
    const { result } = render(fakeEngine())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('NotAllowedError'))
    act(() => result.current.listen())
    await waitFor(() => expect(result.current.error).toBe('playFailed'))
    expect(result.current.status).toBe('ready')
  })

  it('ignores the silent unlock clip ending while the voice is working', async () => {
    let element: HTMLMediaElement | undefined
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(function (this: HTMLMediaElement) {
      element = this
      return Promise.resolve()
    })
    const engine = fakeEngine({ synthesize: vi.fn(() => new Promise<Speech>(() => {})) })
    const { result } = render(engine)
    await waitFor(() => expect(result.current.status).toBe('ready'))
    act(() => result.current.listen())
    act(() => {
      element!.dispatchEvent(new Event('ended'))
    })
    expect(result.current.status).toBe('generating')
  })
})

