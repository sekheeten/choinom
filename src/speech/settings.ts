export type Voice = 'male' | 'female'

export const VOICE_NAMES: Record<Voice, string> = { male: 'mn', female: 'mn+f3' }

export const RATE = { min: 80, max: 450, default: 175 } as const
export const PITCH = { min: 0, max: 99, default: 50 } as const

export interface SpeechSettings {
  voice: Voice
  rate: number
  pitch: number
}

export const DEFAULT_SETTINGS: SpeechSettings = {
  voice: 'male',
  rate: RATE.default,
  pitch: PITCH.default,
}
