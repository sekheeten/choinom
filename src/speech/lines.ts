export interface Line {
  /** 1-based line number in the text, so people can find it. */
  number: number
  /** The line without surrounding spaces: what is read aloud. */
  text: string
}

export interface EditorLine extends Line {
  /** The line as typed. */
  raw: string
  /** Where `text` starts inside `raw`. */
  indent: number
}

/** Every line of a text, blank ones included, as the editor shows them. */
export function editorLines(text: string): EditorLine[] {
  return text.split(/\r?\n/).map((raw, i) => ({
    number: i + 1,
    raw,
    text: raw.trim(),
    indent: raw.length - raw.trimStart().length,
  }))
}

/** The non-blank lines of a text, each read and downloaded on its own. */
export function splitLines(text: string): Line[] {
  return editorLines(text)
    .filter((line) => line.text !== '')
    .map(({ number, text }) => ({ number, text }))
}
