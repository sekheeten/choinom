import type { SpokenWord } from '@/engine/words'
import { highlightRange } from '@/speech/highlight'

const MAX_TEXT_LENGTH = 2000
const STAGE = 'font-stage text-[clamp(1.75rem,4vw,2.5rem)] leading-snug'

interface Props {
  label: string
  text: string
  onChange(text: string): void
  playing: boolean
  words: SpokenWord[]
  activeWord: number
}

/** The text being read: editable, or while playing, the same text with the spoken words lit. */
export function TextStage({ label, text, onChange, playing, words, activeWord }: Props) {
  return (
    <div>
      <label htmlFor="stage" className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      {playing ? (
        <SpokenText text={text} words={words} activeWord={activeWord} />
      ) : (
        <textarea
          id="stage"
          lang="mn"
          value={text}
          maxLength={MAX_TEXT_LENGTH}
          onChange={(event) => onChange(event.target.value)}
          rows={2}
          spellCheck={false}
          className={`${STAGE} mt-2 block min-h-[2lh] w-full resize-none py-1 rounded-lg bg-transparent [field-sizing:content] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring`}
        />
      )}
    </div>
  )
}

function SpokenText({ text, words, activeWord }: Omit<Props, 'label' | 'onChange' | 'playing'>) {
  const range = highlightRange(text, words, activeWord)
  const start = range?.start ?? 0
  const end = range?.end ?? 0
  return (
    <p lang="mn" className={`${STAGE} mt-2 min-h-[2lh] py-1 whitespace-pre-wrap break-words`}>
      <span>{text.slice(0, start)}</span>
      {range && (
        <span aria-current="true" className="text-spoken underline decoration-2 underline-offset-8">
          {text.slice(start, end)}
        </span>
      )}
      <span className="text-upcoming">{text.slice(end)}</span>
    </p>
  )
}
