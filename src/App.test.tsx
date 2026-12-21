import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { Engine } from './engine/engine'

function fakeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    ready: Promise.resolve(),
    synthesize: vi.fn(() =>
      Promise.resolve({
        wav: new Blob(['wav']),
        words: [
          { start: 0, end: 4, atMs: 0 },
          { start: 5, end: 10, atMs: 300 },
        ],
        durationMs: 500,
      }),
    ),
    dispose: vi.fn(),
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('URL', Object.assign(URL, {
    createObjectURL: vi.fn(() => 'blob:fake/1'),
    revokeObjectURL: vi.fn(),
  }))
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const listenButton = () => screen.getByRole('button', { name: 'Сонсох' })

describe('App', () => {
  it('is ready to read the default text', async () => {
    render(<App engine={fakeEngine()} />)
    expect(screen.getByRole('textbox', { name: 'Бичвэр' })).toHaveProperty(
      'value',
      'Сайн байна уу? Би монгол хэлээр ярьж байна.',
    )
    await waitFor(() => expect(listenButton()).toHaveProperty('disabled', false))
  })

  it('offers no download before listening', async () => {
    render(<App engine={fakeEngine()} />)
    await waitFor(() => expect(listenButton()).toHaveProperty('disabled', false))
    expect(screen.getByRole('button', { name: 'Татаж авах' })).toHaveProperty('disabled', true)
  })

  it('plays, highlights the spoken word and offers the download', async () => {
    render(<App engine={fakeEngine()} />)
    await waitFor(() => expect(listenButton()).toHaveProperty('disabled', false))
    fireEvent.click(listenButton())

    const spoken = await screen.findByText('Сайн', { selector: '[aria-current="true"]' })
    expect(spoken).toBeTruthy()
    const download = screen.getByRole('link', { name: 'Татаж авах' })
    expect(download.getAttribute('href')).toBe('blob:fake/1')
    expect(download.getAttribute('download')).toBe('choinom-Сайн-байна-уу.wav')
    expect(screen.getByRole('button', { name: 'Зогсоох' })).toBeTruthy()
  })

  it('asks for text when the box is empty', async () => {
    render(<App engine={fakeEngine()} />)
    await waitFor(() => expect(listenButton()).toHaveProperty('disabled', false))
    fireEvent.change(screen.getByRole('textbox', { name: 'Бичвэр' }), { target: { value: ' ' } })
    fireEvent.click(listenButton())
    expect(await screen.findByText('Эхлээд юм бичээрэй.')).toBeTruthy()
  })

  it('says so when the voice fails to load', async () => {
    render(<App engine={fakeEngine({ ready: Promise.reject(new Error('x')) })} />)
    expect(await screen.findByText('Хоолой ачаалагдсангүй. Хуудсаа дахин ачаална уу.')).toBeTruthy()
    expect(listenButton()).toHaveProperty('disabled', true)
  })

  it('switches the interface to English', async () => {
    render(<App engine={fakeEngine()} />)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('button', { name: 'Listen' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
  })

  it('links both repositories, the commit and the issue form', () => {
    render(<App engine={fakeEngine()} />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('https://github.com/sekheeten/choinom')
    expect(hrefs).toContain('https://github.com/btseee/espeak-ng/tree/mongolian')
    expect(hrefs).toContain('https://github.com/btseee/espeak-ng/commit/ea8a1eaa9ac37b38829fa74df194e917531e254c')
    expect(hrefs.some((h) => h?.startsWith('https://github.com/btseee/espeak-ng/issues/new?'))).toBe(true)
    expect(screen.getByText('ea8a1ea')).toBeTruthy()
  })

  it('keeps the Listen button focusable while the voice is working', async () => {
    // A disabled button drops keyboard focus in browsers; aria-disabled keeps it.
    const engine = fakeEngine({ synthesize: vi.fn(() => new Promise<never>(() => {})) })
    render(<App engine={engine} />)
    await waitFor(() => expect(listenButton()).toHaveProperty('disabled', false))
    fireEvent.click(listenButton())
    const busy = screen.getByRole('button', { name: 'Бэлдэж байна…' })
    expect(busy).toHaveProperty('disabled', false)
    expect(busy.getAttribute('aria-disabled')).toBe('true')
  })
})
