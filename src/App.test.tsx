import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { Engine, Speech } from './engine/engine'
import voiceCommit from '../voice/ESPEAK_COMMIT?raw'

const DEFAULT_TEXT = 'Сайн байна уу?\nБи монгол хэлээр ярьж байна. Hello!'

function fakeEngine(overrides: Partial<Engine> = {}): Engine {
  return {
    ready: Promise.resolve(),
    synthesize: vi.fn(
      (text: string): Promise<Speech> =>
        Promise.resolve({
          wav: new Blob([text]),
          words: [
            { start: 0, end: 4, atMs: 0 },
            { start: 5, end: 10, atMs: 300 },
          ],
          durationMs: 500,
          peaks: [0.1, 0.9, 0.4],
        }),
    ),
    dispose: vi.fn(),
    ...overrides,
  }
}

let clicked: { href: string; download: string }[]
beforeEach(() => {
  localStorage.clear()
  clicked = []
  vi.stubGlobal('URL', Object.assign(URL, {
    createObjectURL: vi.fn(() => 'blob:fake/1'),
    revokeObjectURL: vi.fn(),
  }))
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push({ href: this.href, download: this.download })
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const listenAll = () => screen.getByRole('button', { name: 'Бүгдийг сонсох' })
const editor = () => screen.getByRole('textbox', { name: 'Бичвэр' })

async function renderReady(engine = fakeEngine()) {
  render(<App engine={engine} />)
  await waitFor(() => expect(listenAll()).toHaveProperty('disabled', false))
  return engine
}

describe('App', () => {
  it('starts with two example lines in the editor', async () => {
    await renderReady()
    expect(editor()).toHaveProperty('value', DEFAULT_TEXT)
  })

  it('numbers every line of the editor and gives each its own listen and download buttons', async () => {
    await renderReady()
    fireEvent.change(editor(), { target: { value: 'нэг\n\nгурав' } })
    expect([...document.querySelectorAll('[data-line-number]')].map((n) => n.textContent)).toEqual(['1', '2', '3'])
    expect(screen.getByRole('button', { name: '1-р мөрийг сонсох' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '3-р мөрийг татах' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: '2-р мөрийг сонсох' })).toBeNull() // blank line
  })

  it('shows the description', async () => {
    await renderReady()
    expect(screen.getByText('Бичвэрийг яриа болгон хөрвүүлэгч')).toBeTruthy()
  })

  it('reads one line on its own', async () => {
    const engine = await renderReady()
    fireEvent.click(screen.getByRole('button', { name: '2-р мөрийг сонсох' }))
    await screen.findByRole('button', { name: 'Зогсоох' })
    expect(vi.mocked(engine.synthesize).mock.calls[0][0]).toBe('Би монгол хэлээр ярьж байна. Hello!')
  })

  it('reads all lines, marking the current line and word in the editor', async () => {
    await renderReady()
    fireEvent.click(listenAll())
    await screen.findByRole('button', { name: 'Зогсоох' })
    const current = document.querySelector('[data-current]')!
    expect(current.textContent).toContain('Сайн байна уу?')
    expect(current.querySelector('[aria-current="true"]')?.textContent).toBe('Сайн')
  })

  it('marks the right word on a line that starts with spaces', async () => {
    await renderReady()
    fireEvent.change(editor(), { target: { value: '   Сайн байна' } })
    fireEvent.click(screen.getByRole('button', { name: '1-р мөрийг сонсох' }))
    await screen.findByRole('button', { name: 'Зогсоох' })
    expect(document.querySelector('[data-current] [aria-current="true"]')?.textContent).toBe('Сайн')
  })

  it('downloads one line', async () => {
    const engine = await renderReady()
    fireEvent.click(screen.getByRole('button', { name: '1-р мөрийг татах' }))
    await waitFor(() => expect(clicked).toHaveLength(1))
    expect(vi.mocked(engine.synthesize).mock.calls[0][0]).toBe('Сайн байна уу?')
    expect(clicked[0].download).toBe('choinom-Сайн-байна-уу.wav')
  })

  it('downloads the whole text as one file', async () => {
    const engine = await renderReady()
    fireEvent.click(screen.getByRole('button', { name: 'Бүгдийг татах' }))
    await waitFor(() => expect(clicked).toHaveLength(1))
    expect(vi.mocked(engine.synthesize).mock.calls[0][0]).toBe(DEFAULT_TEXT)
  })

  it('shows the sound wave', async () => {
    await renderReady()
    expect(screen.getByRole('img', { name: 'Дууны долгион' })).toBeTruthy()
  })

  it('asks for text when the editor is empty', async () => {
    await renderReady()
    fireEvent.change(editor(), { target: { value: ' \n ' } })
    fireEvent.click(listenAll())
    expect(await screen.findByText('Эхлээд юм бичээрэй.')).toBeTruthy()
  })

  it('says so when the voice fails to load', async () => {
    render(<App engine={fakeEngine({ ready: Promise.reject(new Error('x')) })} />)
    expect(await screen.findByText('Хоолой ачаалагдсангүй. Хуудсаа дахин ачаална уу.')).toBeTruthy()
    expect(listenAll()).toHaveProperty('disabled', true)
  })

  it('keeps the Listen button focusable while the voice is working', async () => {
    // A disabled button drops keyboard focus in browsers; aria-disabled keeps it.
    await renderReady(fakeEngine({ synthesize: vi.fn(() => new Promise<never>(() => {})) }))
    fireEvent.click(listenAll())
    const busy = screen.getByRole('button', { name: 'Бэлдэж байна…' })
    expect(busy).toHaveProperty('disabled', false)
    expect(busy.getAttribute('aria-disabled')).toBe('true')
  })

  it('switches the interface to English', async () => {
    render(<App engine={fakeEngine()} />)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('button', { name: 'Listen to all' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
  })

  it('links both repositories, the commit and the issue form', () => {
    render(<App engine={fakeEngine()} />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('https://github.com/sekheeten/choinom')
    expect(hrefs).toContain('https://github.com/btseee/espeak-ng/tree/mongolian')
    expect(hrefs).toContain(`https://github.com/btseee/espeak-ng/commit/${voiceCommit.trim()}`)
    expect(hrefs.some((h) => h?.startsWith('https://github.com/btseee/espeak-ng/issues/new?'))).toBe(true)
  })
})
