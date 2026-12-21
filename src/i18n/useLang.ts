import { useCallback, useEffect, useState } from 'react'
import { STRINGS, type Lang, type StringKey } from './strings'

const STORAGE_KEY = 'choinom.lang'

function storedLang(): Lang {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === 'en' || value === 'mn' ? value : 'mn'
}

/** Interface language: Mongolian by default, remembered on this device. */
export function useLang() {
  const [lang, setLangState] = useState<Lang>(storedLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    localStorage.setItem(STORAGE_KEY, next)
    setLangState(next)
  }, [])

  const t = useCallback((key: StringKey) => STRINGS[lang][key], [lang])

  return { lang, setLang, t }
}
