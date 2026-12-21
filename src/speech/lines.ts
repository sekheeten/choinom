export interface Line {
  /** 1-based line number in the text, so people can find it. */
  number: number
  text: string
}

/** The non-blank lines of a text, trimmed, each read and downloaded on its own. */
export function splitLines(text: string): Line[] {
  return text
    .split(/\r?\n/)
    .map((line, i) => ({ number: i + 1, text: line.trim() }))
    .filter((line) => line.text !== '')
}
