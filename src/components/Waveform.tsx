const IDLE_PEAKS = Array.from({ length: 80 }, (_, i) => 0.04 + 0.03 * Math.abs(Math.sin(i * 0.7)))

interface Props {
  label: string
  /** Loudness per slice, 0..1; null when nothing is playing. */
  peaks: number[] | null
  /** 0..1 through the audio. */
  progress: number
}

/** The sound wave of the line being heard; the part already heard is drawn in the accent colour. */
export function Waveform({ label, peaks, progress }: Props) {
  const bars = peaks ?? IDLE_PEAKS
  const heard = peaks ? progress * bars.length : 0
  return (
    <div className="rounded-xl border bg-white px-3 py-2 shadow-sm">
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${bars.length} 100`}
        preserveAspectRatio="none"
        className="block h-16 w-full sm:h-20"
      >
        {bars.map((peak, i) => {
          const height = Math.max(3, peak * 96)
          return (
            <rect
              key={i}
              x={i + 0.18}
              y={(100 - height) / 2}
              width={0.64}
              height={height}
              rx={0.3}
              className={i < heard ? 'fill-spoken' : peaks ? 'fill-upcoming/60' : 'fill-border'}
            />
          )
        })}
      </svg>
    </div>
  )
}
