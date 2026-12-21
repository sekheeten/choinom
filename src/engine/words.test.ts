import { describe, expect, it } from 'vitest'
import { toSpokenWords } from './words'

describe('toSpokenWords', () => {
  it('maps 1-based code points to UTF-16', () => {
    const raw = new Int32Array([1, 4, 0, 6, 5, 300])
    expect(toSpokenWords('сайн байна', raw)).toEqual([
      { start: 0, end: 4, atMs: 0 },
      { start: 5, end: 10, atMs: 300 },
    ])
  })

  it('stays aligned after an emoji', () => {
    const raw = new Int32Array([3, 4, 120])
    expect(toSpokenWords('😀 сайн', raw)).toEqual([{ start: 3, end: 7, atMs: 120 }])
  })

  it('drops events past the end of text', () => {
    const raw = new Int32Array([1, 4, 0, 40, 3, 500])
    expect(toSpokenWords('сайн', raw)).toEqual([{ start: 0, end: 4, atMs: 0 }])
  })
  it('drops events that do not move forward (multi-word dictionary phrases)', () => {
    // espeak reads "сайн байна уу" as one dictionary phrase and reports [1,4,0, 2,4,414]
    const raw = new Int32Array([1, 4, 0, 2, 4, 414])
    expect(toSpokenWords('Сайн байна уу?', raw)).toEqual([{ start: 0, end: 4, atMs: 0 }])
  })
})
