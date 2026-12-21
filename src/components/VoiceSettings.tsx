import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { StringKey } from '@/i18n/strings'
import { PITCH, RATE, type SpeechSettings, type Voice } from '@/speech/settings'

interface Props {
  t(key: StringKey): string
  settings: SpeechSettings
  onChange(settings: SpeechSettings): void
}

const SELECTED =
  'h-11 flex-1 px-4 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background'

export function VoiceSettings({ t, settings, onChange }: Props) {
  return (
    <div className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-4 rounded-xl border bg-white p-4 shadow-sm">
      <span id="voice-label" className="font-medium">
        {t('voice')}
      </span>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-labelledby="voice-label"
        value={settings.voice}
        onValueChange={(voice: string) => voice && onChange({ ...settings, voice: voice as Voice })}
        className="w-full"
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
        onChange={(rate) => onChange({ ...settings, rate })}
      />
      <LabelledSlider
        label={t('pitch')}
        from={t('low')}
        to={t('high')}
        range={PITCH}
        value={settings.pitch}
        onChange={(pitch) => onChange({ ...settings, pitch })}
      />
    </div>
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
        <span className="w-12 text-right">{from}</span>
        <Slider
          thumbLabel={label}
          min={range.min}
          max={range.max}
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          className="h-11"
        />
        <span className="w-12">{to}</span>
      </div>
    </>
  )
}
