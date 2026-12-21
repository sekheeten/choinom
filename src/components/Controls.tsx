import { Download, ExternalLink, LoaderCircle, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { StringKey } from '@/i18n/strings'
import { PITCH, RATE, type SpeechSettings, type Voice } from '@/speech/settings'
import type { SpeechStatus } from '@/speech/useSpeech'

interface Props {
  t(key: StringKey): string
  status: SpeechStatus
  onListen(): void
  onStop(): void
  downloadUrl: string | null
  fileName: string
  settings: SpeechSettings
  onSettings(settings: SpeechSettings): void
  reportUrl: string
}

const BIG = 'h-12 gap-2 px-5 text-base'
const SELECTED =
  'h-11 px-4 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background'

export function Controls(props: Props) {
  const { t, settings, onSettings } = props
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <ListenButton {...props} />
        {props.downloadUrl ? (
          <Button asChild variant="outline" className={BIG}>
            <a href={props.downloadUrl} download={props.fileName}>
              <Download aria-hidden="true" />
              {t('download')}
            </a>
          </Button>
        ) : (
          <Button variant="outline" className={BIG} disabled>
            <Download aria-hidden="true" />
            {t('download')}
          </Button>
        )}
      </div>

      <div className="grid max-w-md grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-5">
        <span id="voice-label" className="font-medium">
          {t('voice')}
        </span>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-labelledby="voice-label"
          value={settings.voice}
          onValueChange={(voice: string) => voice && onSettings({ ...settings, voice: voice as Voice })}
          className="justify-start"
        >
          <ToggleGroupItem value="male" className={SELECTED}>
            {t('male')}
          </ToggleGroupItem>
          <ToggleGroupItem value="female" className={SELECTED}>
            {t('female')}
          </ToggleGroupItem>
        </ToggleGroup>

        <LabelledSlider
          label={t('speed')}
          from={t('slow')}
          to={t('fast')}
          range={RATE}
          value={settings.rate}
          onChange={(rate) => onSettings({ ...settings, rate })}
        />
        <LabelledSlider
          label={t('pitch')}
          from={t('low')}
          to={t('high')}
          range={PITCH}
          value={settings.pitch}
          onChange={(pitch) => onSettings({ ...settings, pitch })}
        />
      </div>

      <a
        href={props.reportUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        {t('report')}
        <ExternalLink aria-hidden="true" className="size-3.5" />
      </a>
    </div>
  )
}

function ListenButton({ t, status, onListen, onStop }: Props) {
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
    <Button className={BIG} onClick={onListen} disabled={status !== 'ready'}>
      <Play aria-hidden="true" />
      {t('listen')}
    </Button>
  )
}

interface SliderProps {
  label: string
  from: string
  to: string
  range: { min: number; max: number }
  value: number
  onChange(value: number): void
}

function LabelledSlider({ label, from, to, range, value, onChange }: SliderProps) {
  return (
    <>
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="w-14 text-right">{from}</span>
        <Slider
          thumbLabel={label}
          min={range.min}
          max={range.max}
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          className="h-11"
        />
        <span className="w-14">{to}</span>
      </div>
    </>
  )
}
