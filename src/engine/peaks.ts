/** Loudest sample per bucket, scaled to 0..1, for drawing a sound wave. */
export function computePeaks(samples: Int16Array, buckets: number): number[] {
  const peaks = new Array<number>(buckets).fill(0)
  for (let b = 0; b < buckets; b++) {
    const from = Math.floor((b * samples.length) / buckets)
    const to = Math.floor(((b + 1) * samples.length) / buckets)
    let loudest = 0
    for (let i = from; i < to; i++) loudest = Math.max(loudest, Math.abs(samples[i]))
    peaks[b] = loudest / 32768
  }
  return peaks
}
