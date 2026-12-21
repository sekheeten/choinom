import createEspeak, { type MainModule } from './wasm/espeak.mjs'
import { VOICE_NAMES, type SpeechSettings } from '../speech/settings'
import { toSpokenWords, type SpokenWord } from './words'

export interface Espeak {
  module: MainModule
  sampleRate: number
  synth: (text: string, voice: string, rate: number, pitch: number) => number
}

export interface RawSpeech {
  samples: Int16Array
  sampleRate: number
  words: SpokenWord[]
}

export async function loadEspeak(): Promise<Espeak> {
  const module = await createEspeak()
  const sampleRate = module._choinom_init()
  if (sampleRate <= 0) throw new Error(`espeak-ng failed to initialise (${sampleRate})`)
  const synth = module.cwrap('choinom_synth', 'number', ['string', 'string', 'number', 'number'])
  return { module, sampleRate, synth }
}

export function synthesizeWith(espeak: Espeak, text: string, settings: SpeechSettings): RawSpeech {
  const { module } = espeak
  const count = espeak.synth(text, VOICE_NAMES[settings.voice], settings.rate, settings.pitch)
  if (count < 0) throw new Error(`espeak-ng synthesis failed (${count})`)

  const samplesAt = module._choinom_samples() >> 1
  const wordsAt = module._choinom_words() >> 2
  const samples = module.HEAP16.slice(samplesAt, samplesAt + count)
  const raw = module.HEAP32.slice(wordsAt, wordsAt + module._choinom_word_count() * 3)
  return { samples, sampleRate: espeak.sampleRate, words: toSpokenWords(text, raw) }
}
