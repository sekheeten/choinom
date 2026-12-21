/// <reference lib="webworker" />
import type { SynthesizeRequest, WorkerResponse } from './protocol'
import { loadEspeak, synthesizeWith } from './synthesize'
import { computePeaks } from './peaks'
import { encodeWav } from './wav'

const PEAK_COUNT = 160

const scope = self as unknown as DedicatedWorkerGlobalScope
const post = (message: WorkerResponse) => scope.postMessage(message)
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

const espeak = loadEspeak()
espeak.then(
  () => post({ type: 'ready' }),
  (error: unknown) => post({ type: 'init-error', message: messageOf(error) }),
)

scope.onmessage = async ({ data }: MessageEvent<SynthesizeRequest>) => {
  try {
    const raw = synthesizeWith(await espeak, data.text, data.settings)
    post({
      type: 'speech',
      id: data.id,
      wav: encodeWav(raw.samples, raw.sampleRate),
      words: raw.words,
      durationMs: (raw.samples.length / raw.sampleRate) * 1000,
      peaks: computePeaks(raw.samples, PEAK_COUNT),
    })
  } catch (error) {
    post({ type: 'synth-error', id: data.id, message: messageOf(error) })
  }
}
