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
    expect(STRINGS.mn.listenAll).toBe('Бүгдийг сонсох')
    expect(STRINGS.en.listenAll).toBe('Listen to all')
    expect(STRINGS.mn.downloadAll).toBe('Бүгдийг татах')
  })
})
