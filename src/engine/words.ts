/** A spoken word: UTF-16 offsets into the input text (end exclusive) and when it starts. */
export interface SpokenWord {
  start: number
  end: number
  atMs: number
}

/**
 * espeak reports words as triples [text_position, length, audio_ms], counting
 * code points from 1. JS strings index UTF-16 units, so convert.
 * A multi-word dictionary phrase (e.g. "сайн байна уу") is spoken as one unit and
 * espeak reports a bogus position for its later words; drop events that don't
 * move forward so timings stay monotonic.
 */
export function toSpokenWords(text: string, raw: Int32Array): SpokenWord[] {
  const offsets = [0]
  for (const char of text) offsets.push(offsets[offsets.length - 1] + char.length)
  const codePoints = offsets.length - 1

  const words: SpokenWord[] = []
  for (let i = 0; i + 2 < raw.length; i += 3) {
    const first = raw[i] - 1
    const last = Math.min(first + raw[i + 1], codePoints)
    if (first < 0 || first >= codePoints) continue
    const previous = words[words.length - 1]
    if (previous && offsets[first] < previous.end) continue
    words.push({ start: offsets[first], end: offsets[last], atMs: raw[i + 2] })
  }
  return words
}
