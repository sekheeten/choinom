import commit from '../../voice/ESPEAK_COMMIT?raw'
import { VOICE_NAMES, type SpeechSettings } from '../speech/settings'

export const ESPEAK_COMMIT = commit.trim()

const NEW_ISSUE = 'https://github.com/btseee/espeak-ng/issues/new'
// GitHub rejects very long URLs; Cyrillic grows ~6x when URL-encoded, so measure the real URL.
const MAX_URL = 7900
const MAX_TITLE_WORDS = 60 // characters of the first words shown in the title

/** A link to a pre-filled "wrong pronunciation" issue on the voice's repo. */
export function buildIssueUrl(text: string, settings: SpeechSettings, espeakCommit: string): string {
  const firstWords = (text.match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 3).join(' ')
  const title = `mn: "${Array.from(firstWords).slice(0, MAX_TITLE_WORDS).join('')}"`
  const chars = Array.from(text)
  let keep = chars.length
  let url = issueUrl(title, issueBody(text, settings, espeakCommit))
  while (url.length > MAX_URL && keep > 0) {
    keep = Math.floor(keep * 0.8)
    url = issueUrl(title, issueBody(chars.slice(0, keep).join('') + '…', settings, espeakCommit))
  }
  return url
}

function issueUrl(title: string, body: string): string {
  return `${NEW_ISSUE}?${new URLSearchParams({ title, body })}`
}

function issueBody(quoted: string, settings: SpeechSettings, espeakCommit: string): string {
  return [
    '**Текст / Text**',
    '```',
    quoted,
    '```',
    '',
    '**Тохиргоо / Settings**',
    `- voice: \`${VOICE_NAMES[settings.voice]}\``,
    `- speed: ${settings.rate}`,
    `- pitch: ${settings.pitch}`,
    `- espeak-ng: btseee/espeak-ng@${espeakCommit}`,
    '',
    '**Аль үг буруу сонсогдсон бэ? / Which word sounded wrong?**',
    '',
    '',
    '_Татаж авсан WAV файлаа энд чирж оруулж болно. / You can drag the downloaded WAV file here._',
  ].join('\n')
}
