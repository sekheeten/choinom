import type { SpeechSettings } from '../speech/settings'
import type { SynthesizeRequest, WorkerResponse } from './protocol'
import type { SpokenWord } from './words'

export interface Speech {
  wav: Blob
  words: SpokenWord[]
  durationMs: number
  /** Loudness per slice of the audio, 0..1, for the sound wave. */
  peaks: number[]
}

export interface Engine {
  ready: Promise<void>
  synthesize(text: string, settings: SpeechSettings): Promise<Speech>
  dispose(): void
}

export interface WorkerLike {
  postMessage(request: SynthesizeRequest): void
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null
  onerror: ((event: ErrorEvent) => void) | null
  terminate(): void
}

const startWorker = (): WorkerLike =>
  new Worker(new URL('./espeak.worker.ts', import.meta.url), { type: 'module' })

/** Talks to the voice running in a Web Worker. The worker handles one request at a time. */
export function createEngine(makeWorker: () => WorkerLike = startWorker): Engine {
  const worker = makeWorker()
  const pending = new Map<number, { resolve(s: Speech): void; reject(e: Error): void }>()
  let nextId = 1
  let settleReady!: { resolve(): void; reject(e: Error): void }
  const ready = new Promise<void>((resolve, reject) => {
    settleReady = { resolve, reject }
  })

  // The worker script itself failed (e.g. a stale page after a redeploy asks for a deleted chunk).
  worker.onerror = () => {
    const error = new Error('The voice could not be loaded')
    settleReady.reject(error)
    pending.forEach(({ reject }) => reject(error))
    pending.clear()
  }

  worker.onmessage = ({ data }) => {
    switch (data.type) {
      case 'ready':
        return settleReady.resolve()
      case 'init-error':
        return settleReady.reject(new Error(data.message))
      case 'speech':
        pending.get(data.id)?.resolve({
          wav: data.wav,
          words: data.words,
          durationMs: data.durationMs,
          peaks: data.peaks,
        })
        return pending.delete(data.id)
      case 'synth-error':
        pending.get(data.id)?.reject(new Error(data.message))
        return pending.delete(data.id)
    }
  }

  return {
    ready,
    synthesize(text, settings) {
      const id = nextId++
      return new Promise<Speech>((resolve, reject) => {
        pending.set(id, { resolve, reject })
        worker.postMessage({ type: 'synthesize', id, text, settings })
      })
    },
    dispose() {
      worker.terminate()
      pending.forEach(({ reject }) => reject(new Error('Engine disposed')))
      pending.clear()
    },
  }
}
