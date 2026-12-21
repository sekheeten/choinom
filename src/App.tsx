import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { ActionBar } from '@/components/ActionBar'
import { Editor } from '@/components/Editor'
import { LineList } from '@/components/LineList'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { VoiceSettings } from '@/components/VoiceSettings'
import { Waveform } from '@/components/Waveform'
import { createEngine, type Engine } from '@/engine/engine'
import { useLang } from '@/i18n/useLang'
import { buildIssueUrl, ESPEAK_COMMIT } from '@/report/issueUrl'
import { wavFileName } from '@/speech/fileName'
import { splitLines } from '@/speech/lines'
import { DEFAULT_SETTINGS } from '@/speech/settings'
import { usePlayer } from '@/speech/usePlayer'

const DEFAULT_TEXT = 'Сайн байна уу?\nБи монгол хэлээр ярьж байна. Hello!'

// One voice for the page's lifetime; never disposed, so React StrictMode's
// mount-unmount-mount in development can't kill the worker.
let pageEngine: Engine | undefined
const getPageEngine = () => (pageEngine ??= createEngine())

export default function App({ engine }: { engine?: Engine }) {
  const [activeEngine] = useState(() => engine ?? getPageEngine())
  const { lang, setLang, t } = useLang()
  const [text, setText] = useState(DEFAULT_TEXT)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const player = usePlayer(activeEngine, settings)
  const lines = splitLines(text)
  const busy = player.status === 'generating' || player.status === 'loading' || player.status === 'error'

  const message =
    player.status === 'loading' ? t('engineLoading') : player.error ? t(player.error) : ''
  const numbered = (key: 'playLine' | 'downloadLine') => (n: number) => t(key).replace('{n}', String(n))

  return (
    <div className="flex min-h-svh flex-col bg-muted/30 lg:h-svh">
      <div className="border-b bg-white px-4 py-3 sm:px-6">
        <SiteHeader lang={lang} setLang={setLang} t={t} />
      </div>

      <main className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:min-h-0 lg:flex-row">
        <section className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
          <Editor
            label={t('textLabel')}
            placeholder={t('placeholder')}
            text={text}
            onChange={setText}
            readOnly={player.status === 'playing' || player.status === 'generating'}
          />
          <Waveform label={t('waveform')} peaks={player.now?.peaks ?? null} progress={player.now?.progress ?? 0} />
          <p role="status" aria-live="polite" className="min-h-5 text-sm text-spoken">
            {message}
          </p>
          <ActionBar
            t={t}
            status={player.status}
            onListenAll={() => void player.playLines(lines)}
            onStop={player.stop}
            onDownloadAll={() => void player.download(text, wavFileName(text))}
          />
        </section>

        <aside className="flex flex-col gap-5 lg:min-h-0 lg:w-[26rem]">
          <VoiceSettings t={t} settings={settings} onChange={setSettings} />
          <LineList
            label={t('lines')}
            playLabel={numbered('playLine')}
            downloadLabel={numbered('downloadLine')}
            lines={lines}
            current={player.now}
            busy={busy}
            onPlay={(line) => void player.playLines([line])}
            onDownload={(line) => void player.download(line.text, wavFileName(line.text))}
          />
          <a
            href={buildIssueUrl(text, settings, ESPEAK_COMMIT)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {t('report')}
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </aside>
      </main>

      <SiteFooter t={t} />
    </div>
  )
}
