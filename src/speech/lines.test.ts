import { describe, expect, it } from 'vitest'
import { splitLines } from './lines'

describe('splitLines', () => {
  it('gives each non-blank line with its line number', () => {
    expect(splitLines('Сайн байна уу?\n\n  Би монгол  \nhello')).toEqual([
      { number: 1, text: 'Сайн байна уу?' },
      { number: 3, text: 'Би монгол' },
      { number: 4, text: 'hello' },
    ])
  })

  it('handles Windows line endings', () => {
    expect(splitLines('нэг\r\nхоёр')).toEqual([
      { number: 1, text: 'нэг' },
      { number: 2, text: 'хоёр' },
    ])
  })

  it('is empty for blank text', () => {
    expect(splitLines(' \n \n')).toEqual([])
  })
})
