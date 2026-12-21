import { describe, expect, it } from 'vitest'
import { computePeaks } from './peaks'

describe('computePeaks', () => {
  it('gives the loudest sample of each bucket, from 0 to 1', () => {
    const samples = new Int16Array([0, 16384, -32768, 100, 0, 0, 8192, -8192])
    expect(computePeaks(samples, 4)).toEqual([0.5, 1, 0, 0.25])
  })

  it('returns silence for no samples', () => {
    expect(computePeaks(new Int16Array(0), 3)).toEqual([0, 0, 0])
  })
})
