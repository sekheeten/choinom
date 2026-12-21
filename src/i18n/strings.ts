// Every word the interface shows, in Mongolian and English.
// Proofreaders: edit the text between the quotes only.

const mn = {
  subtitle: 'Монгол бичвэрийг чангаар уншина.',
  textLabel: 'Бичвэр',
  listen: 'Сонсох',
  generating: 'Бэлдэж байна…',
  stop: 'Зогсоох',
  download: 'Татаж авах',
  voice: 'Хоолой',
  male: 'Эрэгтэй',
  female: 'Эмэгтэй',
  speed: 'Хурд',
  slow: 'удаан',
  fast: 'хурдан',
  pitch: 'Дуу',
  low: 'нам',
  high: 'өндөр',
  emptyText: 'Эхлээд юм бичээрэй.',
  engineLoading: 'Хоолойг ачаалж байна…',
  engineFailed: 'Хоолой ачаалагдсангүй. Хуудсаа дахин ачаална уу.',
  synthFailed: 'Уншиж чадсангүй. Дахин оролдоно уу.',
  playFailed: 'Дуу тоглуулж чадсангүй. Сонсох товчийг дахин дарна уу.',
  report: 'Буруу дуудсан үг байна уу? GitHub дээр бичээрэй',
  privacy: 'Дуу таны төхөөрөмж дээр үүснэ. Бичвэр хаашаа ч илгээгдэхгүй.',
  siteRepo: 'Сайт',
  voiceRepo: 'Хоолой',
  license: 'GPL-3.0',
  language: 'Хэл',
  sourceCode: 'GitHub дээрх код',
}

export type StringKey = keyof typeof mn
export type Lang = 'mn' | 'en'

const en: Record<StringKey, string> = {
  subtitle: 'Reads Mongolian text out loud.',
  textLabel: 'Text',
  listen: 'Listen',
  generating: 'Getting ready…',
  stop: 'Stop',
  download: 'Download',
  voice: 'Voice',
  male: 'Male',
  female: 'Female',
  speed: 'Speed',
  slow: 'slow',
  fast: 'fast',
  pitch: 'Pitch',
  low: 'low',
  high: 'high',
  emptyText: 'Type something first.',
  engineLoading: 'Loading the voice…',
  engineFailed: "The voice didn't load. Please reload the page.",
  synthFailed: "Couldn't read that. Please try again.",
  playFailed: "Couldn't play the audio. Press Listen again.",
  report: 'Heard a word said wrong? Tell us on GitHub',
  privacy: "The audio is made on your device. Your text isn't sent anywhere.",
  siteRepo: 'Site',
  voiceRepo: 'Voice',
  license: 'GPL-3.0',
  language: 'Language',
  sourceCode: 'Source on GitHub',
}

export const STRINGS: Record<Lang, Record<StringKey, string>> = { mn, en }
