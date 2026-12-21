import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../speech/settings'
import { createEngine, type WorkerLike } from './engine'
import type { SynthesizeRequest, WorkerResponse } from './protocol'

class FakeWorker implements WorkerLike {
  sent: SynthesizeRequest[] = []
  terminated = false
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null
  onerror: ((event: ErrorEvent) => void) | null = null
  postMessage(request: SynthesizeRequest) {
    this.sent.push(request)
  }
  terminate() {
    this.terminated = true
  }
  reply(data: WorkerResponse) {
    this.onmessage?.({ data } as MessageEvent<WorkerResponse>)
  }
}

function setup() {
  const worker = new FakeWorker()
  const engine = createEngine(() => worker)
  return { worker, engine }
}

describe('createEngine', () => {
  it('becomes ready when the worker says so', async () => {
    const { worker, engine } = setup()
    worker.reply({ type: 'ready' })
    await expect(engine.ready).resolves.toBeUndefined()
  })

  it('rejects ready when the voice fails to load', async () => {
    const { worker, engine } = setup()
    worker.reply({ type: 'init-error', message: 'no wasm' })
    await expect(engine.ready).rejects.toThrow('no wasm')
  })

  it('resolves each request with its own speech', async () => {
    const { worker, engine } = setup()
    const first = engine.synthesize('нэг', DEFAULT_SETTINGS)
    const second = engine.synthesize('хоёр', DEFAULT_SETTINGS)
    const [a, b] = worker.sent
    expect(a.text).toBe('нэг')
    expect(b.id).not.toBe(a.id)

    const wav = new Blob(['x'])
    worker.reply({ type: 'speech', id: b.id, wav, words: [], durationMs: 2, peaks: [0.5] })
    worker.reply({ type: 'speech', id: a.id, wav, words: [], durationMs: 1, peaks: [0.1] })
    await expect(first).resolves.toMatchObject({ durationMs: 1, peaks: [0.1] })
    await expect(second).resolves.toMatchObject({ durationMs: 2 })
  })

  it('rejects a request the worker could not synthesize', async () => {
    const { worker, engine } = setup()
    const speech = engine.synthesize('нэг', DEFAULT_SETTINGS)
    worker.reply({ type: 'synth-error', id: worker.sent[0].id, message: 'boom' })
    await expect(speech).rejects.toThrow('boom')
  })

  it('stops the worker on dispose', () => {
    const { worker, engine } = setup()
    engine.dispose()
    expect(worker.terminated).toBe(true)
  })

  it('fails ready and pending requests when the worker script cannot load', async () => {
    const { worker, engine } = setup()
    const speech = engine.synthesize('нэг', DEFAULT_SETTINGS)
    worker.onerror?.(new ErrorEvent('error'))
    await expect(engine.ready).rejects.toThrow()
    await expect(speech).rejects.toThrow()
  })
})

