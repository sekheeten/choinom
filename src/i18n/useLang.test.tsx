import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useLang } from './useLang'

describe('useLang', () => {
  beforeEach(() => localStorage.clear())

  it('starts in Mongolian', () => {
    const { result } = renderHook(() => useLang())
    expect(result.current.lang).toBe('mn')
    expect(result.current.t('listenAll')).toBe('Бүгдийг сонсох')
    expect(document.documentElement.lang).toBe('mn')
  })

  it('switches to English and remembers it', () => {
    const { result, unmount } = renderHook(() => useLang())
    act(() => result.current.setLang('en'))
    expect(result.current.t('listenAll')).toBe('Listen to all')
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem('choinom.lang')).toBe('en')
    unmount()

    expect(renderHook(() => useLang()).result.current.lang).toBe('en')
  })

  it('ignores an unknown stored value', () => {
    localStorage.setItem('choinom.lang', 'fr')
    expect(renderHook(() => useLang()).result.current.lang).toBe('mn')
  })
})
