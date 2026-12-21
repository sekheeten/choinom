import type { SpeechSettings } from '../speech/settings'
import type { SpokenWord } from './words'

export interface SynthesizeRequest {
  type: 'synthesize'
  id: number
  text: string
  settings: SpeechSettings
}

export type WorkerResponse =
  | { type: 'ready' }
  | { type: 'init-error'; message: string }
  | { type: 'speech'; id: number; wav: Blob; words: SpokenWord[]; durationMs: number; peaks: number[] }
  | { type: 'synth-error'; id: number; message: string }
