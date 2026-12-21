const MAX_WORDS_LENGTH = 40 // characters, so file systems accept the name

/** "Сайн байна уу? …" → "choinom-Сайн-байна-уу.wav" */
export function wavFileName(text: string): string {
  const firstWords = (text.match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 3).join('-')
  const short = Array.from(firstWords).slice(0, MAX_WORDS_LENGTH).join('')
  return (short ? `choinom-${short}` : 'choinom') + '.wav'
}
