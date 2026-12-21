import type { Lang, StringKey } from '@/i18n/strings'
import { SITE_REPO } from '@/links'
import { GithubMark } from './GithubMark'

interface Props {
  lang: Lang
  setLang(lang: Lang): void
  t(key: StringKey): string
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'mn', label: 'МН' },
  { lang: 'en', label: 'EN' },
]

export function SiteHeader({ lang, setLang, t }: Props) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width={48} height={48} className="size-11 shrink-0 sm:size-12" />
        <div className="min-w-0">
          <h1 className="font-stage text-2xl leading-tight tracking-tight sm:text-3xl">Чойном</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <a
          href={SITE_REPO}
          aria-label={t('sourceCode')}
          className="inline-flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
        >
          <GithubMark className="size-5" />
        </a>
        <div role="group" aria-label={t('language')} className="flex">
          {LANGS.map((option) => (
            <button
              key={option.lang}
              type="button"
              lang={option.lang}
              aria-pressed={lang === option.lang}
              onClick={() => setLang(option.lang)}
              className="h-11 min-w-11 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:bg-muted aria-pressed:text-foreground aria-pressed:underline aria-pressed:underline-offset-4"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
