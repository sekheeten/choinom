import { describe, expect, it } from 'vitest'
import { wavFileName } from './fileName'

describe('wavFileName', () => {
  it('names the file after the first three words', () => {
    expect(wavFileName('Сайн байна уу? Би монгол')).toBe('choinom-Сайн-байна-уу.wav')
  })

  it('falls back when there are no letters', () => {
    expect(wavFileName('???')).toBe('choinom.wav')
  })
  it('keeps the name short for text without spaces', () => {
    expect(wavFileName('ү'.repeat(500)).length).toBeLessThanOrEqual(60)
  })
})
