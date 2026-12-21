import { describe, expect, it } from 'vitest'
import { STRINGS } from './strings'

describe('STRINGS', () => {
  it('has every key in both languages', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.mn).sort())
    for (const lang of ['mn', 'en'] as const) {
      for (const value of Object.values(STRINGS[lang])) expect(value.trim()).not.toBe('')
    }
  })

  it('uses the agreed button words', () => {
    expect(STRINGS.mn.listen).toBe('Сонсох')
    expect(STRINGS.en.listen).toBe('Listen')
    expect(STRINGS.mn.download).toBe('Татаж авах')
  })
})
