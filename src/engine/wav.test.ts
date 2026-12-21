import { describe, expect, it } from 'vitest'
import { encodeWav } from './wav'

const ascii = (view: DataView, at: number) =>
  String.fromCharCode(...Array.from({ length: 4 }, (_, i) => view.getUint8(at + i)))

describe('encodeWav', () => {
  it('encodes a RIFF header', async () => {
    const blob = encodeWav(new Int16Array([0, 1, -1]), 22050)
    const view = new DataView(await blob.arrayBuffer())

    expect(blob.size).toBe(44 + 6)
    expect(blob.type).toBe('audio/wav')
    expect(ascii(view, 0)).toBe('RIFF')
    expect(ascii(view, 8)).toBe('WAVE')
    expect(view.getUint32(24, true)).toBe(22050)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(6)
    expect(view.getInt16(46, true)).toBe(1)
    expect(view.getInt16(48, true)).toBe(-1)
  })
})
