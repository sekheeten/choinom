import { describe, expect, it } from 'vitest'
import type { SpokenWord } from '../engine/words'
import { activeWordIndex, highlightRange } from './highlight'

const text = 'Сайн байна уу? Би монгол.'
const words: SpokenWord[] = [
  { start: 0, end: 4, atMs: 0 },
  { start: 15, end: 17, atMs: 300 },
  { start: 18, end: 24, atMs: 700 },
]

describe('activeWordIndex', () => {
  it.each([
    [-1, -1],
    [0, 0],
    [299, 0],
    [300, 1],
    [5000, 2],
  ])('at %i ms is word %i', (ms, index) => {
    expect(activeWordIndex(words, ms)).toBe(index)
  })

  it('is -1 when there are no words', () => {
    expect(activeWordIndex([], 100)).toBe(-1)
  })
})

describe('highlightRange', () => {
  it('runs from a word to the next word, so a dictionary phrase lights up whole', () => {
    expect(text.slice(...span(highlightRange(text, words, 0)))).toBe('Сайн байна уу?')
  })

  it('runs to the end of the text for the last word', () => {
    expect(text.slice(...span(highlightRange(text, words, 2)))).toBe('монгол.')
  })

  it('is null when no word is active', () => {
    expect(highlightRange(text, words, -1)).toBeNull()
  })
})

function span(range: { start: number; end: number } | null): [number, number] {
  if (!range) throw new Error('expected a range')
  return [range.start, range.end]
}
