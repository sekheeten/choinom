const MAX_TEXT_LENGTH = 5000

interface Props {
  label: string
  placeholder: string
  text: string
  onChange(text: string): void
  readOnly: boolean
}

/** The text box: one sentence or many lines, each line read on its own. */
export function Editor({ label, placeholder, text, onChange, readOnly }: Props) {
  return (
    <div className="flex min-h-[38svh] flex-col gap-2 lg:min-h-0 lg:flex-1">
      <label htmlFor="editor" className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <textarea
        id="editor"
        lang="mn"
        value={text}
        placeholder={placeholder}
        maxLength={MAX_TEXT_LENGTH}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        className="font-stage min-h-48 w-full flex-1 resize-none rounded-xl border border-input bg-white p-4 text-[clamp(1.25rem,2.4vw,1.75rem)] leading-relaxed shadow-sm transition-colors placeholder:text-muted-foreground/70 hover:border-foreground/30 focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-ring/25 read-only:bg-muted/40 sm:p-5"
      />
    </div>
  )
}
