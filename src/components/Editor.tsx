import { Download, Play } from 'lucide-react'
import type { SpokenWord } from '@/engine/words'
import { highlightRange } from '@/speech/highlight'
import { editorLines, type EditorLine, type Line } from '@/speech/lines'
import { cn } from '@/lib/utils'

const MAX_TEXT_LENGTH = 5000

// The textarea and the text drawn under it must lay out identically, or the caret drifts from the letters.
const TEXT = 'font-stage text-lg leading-10 whitespace-pre-wrap break-words sm:text-xl'
const GUTTER = '2.25rem'
const ACTIONS = '5.75rem'

interface Props {
  label: string
  placeholder: string
  playLabel(n: number): string
  downloadLabel(n: number): string
  text: string
  onChange(text: string): void
  readOnly: boolean
  current: { lineNumber: number; words: SpokenWord[]; activeWord: number } | null
  busy: boolean
  onPlay(line: Line): void
  onDownload(line: Line): void
}

const ICON_BUTTON =
  'inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-disabled:opacity-40 aria-disabled:hover:bg-transparent'

/**
 * The text box. A transparent textarea sits over a copy of the text laid out line by line, which
 * carries the line numbers, each line's buttons, and the highlight of the word being read.
 */
export function Editor(props: Props) {
  const { label, placeholder, text, onChange, readOnly, current } = props
  return (
    <div className="flex min-h-[42svh] flex-col gap-2 lg:min-h-0 lg:flex-1">
      <label htmlFor="editor" className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <div className="flex-1 overflow-y-auto rounded-xl border border-input bg-white py-2 pr-1 shadow-sm transition-colors focus-within:border-ring focus-within:outline-3 focus-within:outline-ring/25 hover:border-foreground/30">
        <div
          className="relative grid min-h-[calc(42svh-3rem)] content-start lg:min-h-full"
          style={{ gridTemplateColumns: `${GUTTER} minmax(0,1fr) ${ACTIONS}` }}
        >
          {editorLines(text).map((line) => (
            <Row
              key={line.number}
              {...props}
              line={line}
              current={current?.lineNumber === line.number ? current : null}
            />
          ))}
          <textarea
            id="editor"
            lang="mn"
            value={text}
            placeholder={placeholder}
            maxLength={MAX_TEXT_LENGTH}
            readOnly={readOnly}
            onChange={(event) => onChange(event.target.value)}
            spellCheck={false}
            style={{ left: GUTTER, right: ACTIONS }}
            className={cn(
              TEXT,
              'absolute inset-y-0 m-0 resize-none overflow-hidden border-0 bg-transparent p-0 text-transparent caret-foreground outline-none placeholder:text-muted-foreground/70 selection:bg-spoken/20',
            )}
          />
        </div>
      </div>
    </div>
  )
}

function Row({
  line,
  current,
  busy,
  playLabel,
  downloadLabel,
  onPlay,
  onDownload,
}: Props & { line: EditorLine; current: Props['current'] }) {
  const active = current !== null
  const tint = active && 'bg-spoken/5'
  return (
    <div className="contents" data-current={active || undefined}>
      <span
        aria-hidden="true"
        data-line-number
        className={cn(
          'flex h-10 items-center justify-end pr-3 font-mono text-xs text-muted-foreground select-none',
          active && 'font-semibold text-spoken',
          tint,
        )}
      >
        {line.number}
      </span>
      <div aria-hidden="true" lang="mn" className={cn(TEXT, tint)}>
        {current ? <SpokenLine line={line} {...current} /> : line.raw || '\u200b'}
      </div>
      <div className={cn('flex h-10 items-center justify-end gap-1', tint)}>
        {line.text && (
          <>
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
          </>
        )}
      </div>
    </div>
  )
}

function SpokenLine({ line, words, activeWord }: { line: EditorLine; words: SpokenWord[]; activeWord: number }) {
  const range = highlightRange(line.text, words, activeWord)
  if (!range) return <span className="text-upcoming">{line.raw}</span>
  const start = line.indent + range.start
  const end = line.indent + range.end
  return (
    <>
      <span>{line.raw.slice(0, start)}</span>
      <span aria-current="true" className="text-spoken underline decoration-2 underline-offset-4">
        {line.raw.slice(start, end)}
      </span>
      <span className="text-upcoming">{line.raw.slice(end)}</span>
    </>
  )
}
