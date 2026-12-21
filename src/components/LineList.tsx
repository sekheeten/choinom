import { Download, Play } from 'lucide-react'
import type { SpokenWord } from '@/engine/words'
import { highlightRange } from '@/speech/highlight'
import type { Line } from '@/speech/lines'

interface Props {
  label: string
  playLabel(n: number): string
  downloadLabel(n: number): string
  lines: Line[]
  current: { lineNumber: number; words: SpokenWord[]; activeWord: number } | null
  busy: boolean
  onPlay(line: Line): void
  onDownload(line: Line): void
}

const ICON_BUTTON =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-muted aria-disabled:opacity-40 aria-disabled:hover:bg-transparent'

/** Every line of the text, each with its own listen and download buttons. */
export function LineList({ label, playLabel, downloadLabel, lines, current, busy, onPlay, onDownload }: Props) {
  return (
    <section className="flex flex-col gap-2 lg:min-h-0 lg:flex-1">
      <h2 id="lines-label" className="text-sm font-medium text-muted-foreground">
        {label}
      </h2>
      <ol
        role="list"
        aria-labelledby="lines-label"
        className="flex flex-col divide-y rounded-xl border bg-white shadow-sm lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
      >
        {lines.map((line) => {
          const active = current?.lineNumber === line.number
          return (
            <li
              key={line.number}
              aria-current={active ? 'true' : undefined}
              className="flex items-center gap-2 py-1 pr-1 pl-3 aria-[current=true]:bg-spoken/5"
            >
              <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground">{line.number}</span>
              <p lang="mn" className="font-stage min-w-0 flex-1 py-2 text-lg leading-snug break-words">
                {active ? <SpokenLine text={line.text} {...current} /> : line.text}
              </p>
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label={playLabel(line.number)}
                aria-disabled={busy || undefined}
                onClick={() => !busy && onPlay(line)}
              >
                <Play aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label={downloadLabel(line.number)}
                aria-disabled={busy || undefined}
                onClick={() => !busy && onDownload(line)}
              >
                <Download aria-hidden="true" className="size-4" />
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function SpokenLine({ text, words, activeWord }: { text: string; words: SpokenWord[]; activeWord: number }) {
  const range = highlightRange(text, words, activeWord)
  if (!range) return <span className="text-upcoming">{text}</span>
  return (
    <>
      <span>{text.slice(0, range.start)}</span>
      <span aria-current="true" className="text-spoken underline decoration-2 underline-offset-4">
        {text.slice(range.start, range.end)}
      </span>
      <span className="text-upcoming">{text.slice(range.end)}</span>
    </>
  )
}
