import type { StringKey } from '@/i18n/strings'
import { LICENSE_URL, SITE_REPO, VOICE_COMMIT_URL, VOICE_REPO } from '@/links'
import { ESPEAK_COMMIT } from '@/report/issueUrl'

const LINK = 'underline underline-offset-4 hover:text-foreground'

export function SiteFooter({ t }: { t(key: StringKey): string }) {
  return (
    <footer className="border-t bg-white px-4 py-3 text-xs text-muted-foreground sm:px-6">
      <p>{t('privacy')}</p>
      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
        <span>
          {t('voiceRepo')}:{' '}
          <a className={LINK} href={VOICE_REPO}>
            btseee/espeak-ng (mongolian)
          </a>{' '}
          @{' '}
          <a className={`${LINK} font-mono`} href={VOICE_COMMIT_URL}>
            {ESPEAK_COMMIT.slice(0, 7)}
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {t('siteRepo')}:{' '}
          <a className={LINK} href={SITE_REPO}>
            sekheeten/choinom
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <a className={LINK} href={LICENSE_URL}>
          {t('license')}
        </a>
      </p>
    </footer>
  )
}
