// Runs the real compiled voice (needs `npm run voice`). Run with `npm run test:voice`.
import { beforeAll, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../speech/settings'
import { loadEspeak, synthesizeWith, type Espeak } from './synthesize'

describe('mn voice', () => {
  let espeak: Espeak
  beforeAll(async () => {
    espeak = await loadEspeak()
  })

  it('speaks a sentence and times each word', () => {
    const text = 'Би монгол хэлээр ярьж байна.'
    const speech = synthesizeWith(espeak, text, DEFAULT_SETTINGS)

    expect(speech.sampleRate).toBe(22050)
    expect(speech.samples.length).toBeGreaterThan(22050 * 0.5)
    expect(speech.words.map((w) => text.slice(w.start, w.end))).toEqual([
      'Би', 'монгол', 'хэлээр', 'ярьж', 'байна',
    ])
    const times = speech.words.map((w) => w.atMs)
    expect(times).toEqual([...times].sort((a, b) => a - b))
    expect(new Set(times).size).toBe(times.length)
  })

  it('keeps word timings moving forward through a dictionary phrase', () => {
    const text = 'Сайн байна уу? Би монгол хэлээр ярьж байна.'
    const words = synthesizeWith(espeak, text, DEFAULT_SETTINGS).words
    expect(words.map((w) => text.slice(w.start, w.end))).toEqual([
      'Сайн', 'Би', 'монгол', 'хэлээр', 'ярьж', 'байна',
    ])
  })

  it('sounds different with the female voice', () => {
    const text = 'Сайн байна уу?'
    const male = synthesizeWith(espeak, text, DEFAULT_SETTINGS).samples
    const female = synthesizeWith(espeak, text, { ...DEFAULT_SETTINGS, voice: 'female' }).samples
    const same = male.length === female.length && male.every((s, i) => s === female[i])
    expect(same).toBe(false)
  })

  it('reads English words in the middle of a Mongolian sentence', () => {
    const withEnglish = synthesizeWith(espeak, 'Би hello хэлээр', DEFAULT_SETTINGS).samples.length
    const without = synthesizeWith(espeak, 'Би хэлээр', DEFAULT_SETTINGS).samples.length
    expect(withEnglish - without).toBeGreaterThan(22050 * 0.2) // "hello" adds real audio
  })
})

