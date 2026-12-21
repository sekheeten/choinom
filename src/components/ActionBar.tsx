import { Download, LoaderCircle, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { StringKey } from '@/i18n/strings'
import type { PlayerStatus } from '@/speech/usePlayer'

interface Props {
  t(key: StringKey): string
  status: PlayerStatus
  onListenAll(): void
  onStop(): void
  onDownloadAll(): void
}

const BIG = 'h-12 min-w-0 flex-1 gap-1.5 px-3 text-[0.95rem] sm:flex-none sm:gap-2 sm:px-5 sm:text-base'

export function ActionBar({ t, status, onListenAll, onStop, onDownloadAll }: Props) {
  const usable = status === 'ready' || status === 'playing'
  return (
    <div className="flex gap-3">
      <ListenButton t={t} status={status} onListenAll={onListenAll} onStop={onStop} />
      <Button variant="outline" className={BIG} disabled={!usable} onClick={onDownloadAll}>
        <Download aria-hidden="true" />
        {t('downloadAll')}
      </Button>
    </div>
  )
}

function ListenButton({ t, status, onListenAll, onStop }: Omit<Props, 'onDownloadAll'>) {
  if (status === 'playing') {
    return (
      <Button className={BIG} onClick={onStop}>
        <Square aria-hidden="true" />
        {t('stop')}
      </Button>
    )
  }
  if (status === 'generating') {
    return (
      // aria-disabled, not disabled: a disabled button drops keyboard focus
      <Button className={`${BIG} cursor-default opacity-50`} aria-disabled="true">
        <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        {t('generating')}
      </Button>
    )
  }
  return (
    <Button className={BIG} onClick={onListenAll} disabled={status !== 'ready'}>
      <Play aria-hidden="true" />
      {t('listenAll')}
    </Button>
  )
}
