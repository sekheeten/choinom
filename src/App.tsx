import { useState } from 'react'
import { Controls } from '@/components/Controls'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { TextStage } from '@/components/TextStage'
import { createEngine, type Engine } from '@/engine/engine'
import { useLang } from '@/i18n/useLang'
import { buildIssueUrl, ESPEAK_COMMIT } from '@/report/issueUrl'
import { wavFileName } from '@/speech/fileName'
import { DEFAULT_SETTINGS } from '@/speech/settings'
import { useSpeech } from '@/speech/useSpeech'

const DEFAULT_TEXT = 'Сайн байна уу? Би монгол хэлээр ярьж байна.'

// One voice for the page's lifetime; never disposed, so React StrictMode's
// mount-unmount-mount in development can't kill the worker.
let pageEngine: Engine | undefined
const getPageEngine = () => (pageEngine ??= createEngine())

export default function App({ engine }: { engine?: Engine }) {
  const [activeEngine] = useState(() => engine ?? getPageEngine())
  const { lang, setLang, t } = useLang()
  const [text, setText] = useState(DEFAULT_TEXT)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const speech = useSpeech(activeEngine, text, settings)

  const message =
    speech.status === 'loading' ? t('engineLoading') : speech.error ? t(speech.error) : ''

  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col px-5 py-6 sm:px-8 sm:py-10">
      <SiteHeader lang={lang} setLang={setLang} t={t} />
      <main className="mt-8 flex flex-col gap-6 sm:mt-12">
        <TextStage
          label={t('textLabel')}
          text={text}
          onChange={setText}
          playing={speech.status === 'playing'}
          words={speech.words}
          activeWord={speech.activeWord}
        />
        <p role="status" aria-live="polite" className="min-h-6 text-sm text-spoken">
          {message}
        </p>
        <Controls
          t={t}
          status={speech.status}
          onListen={speech.listen}
          onStop={speech.stop}
          downloadUrl={speech.downloadUrl}
          fileName={wavFileName(text)}
          settings={settings}
          onSettings={setSettings}
          reportUrl={buildIssueUrl(text, settings, ESPEAK_COMMIT)}
        />
      </main>
      <SiteFooter t={t} />
    </div>
  )
}
