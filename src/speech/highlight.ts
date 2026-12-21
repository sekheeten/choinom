import type { SpokenWord } from '../engine/words'

/** Index of the word being spoken at `timeMs`, or -1 before the first one. */
export function activeWordIndex(words: SpokenWord[], timeMs: number): number {
  let active = -1
  for (let i = 0; i < words.length && words[i].atMs <= timeMs; i++) active = i
  return active
}

/**
 * The stretch of text to light up for word `index`: from its start to where the
 * next timed word begins. espeak times a dictionary phrase as one word, so this
 * lights the whole phrase instead of only its first word.
 */
export function highlightRange(
  text: string,
  words: SpokenWord[],
  index: number,
): { start: number; end: number } | null {
  const word = words[index]
  if (!word) return null
  const until = words[index + 1]?.start ?? text.length
  return { start: word.start, end: word.start + text.slice(word.start, until).trimEnd().length }
}
