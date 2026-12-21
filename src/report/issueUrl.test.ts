import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../speech/settings'
import { buildIssueUrl } from './issueUrl'

const COMMIT = 'ea8a1eaa9ac37b38829fa74df194e917531e254c'
const params = (url: string) => new URL(url).searchParams

describe('buildIssueUrl', () => {
  const text = 'Сайн байна уу? Би монгол хэлээр ярьж байна.'

  it('opens a new issue on the voice repo', () => {
    expect(buildIssueUrl(text, DEFAULT_SETTINGS, COMMIT)).toMatch(
      /^https:\/\/github\.com\/btseee\/espeak-ng\/issues\/new\?/,
    )
  })

  it('titles the issue with the first words', () => {
    expect(params(buildIssueUrl(text, DEFAULT_SETTINGS, COMMIT)).get('title')).toBe(
      'mn: "Сайн байна уу"',
    )
  })

  it('puts the text, voice, speed, pitch and commit in the body', () => {
    const body = params(
      buildIssueUrl(text, { voice: 'female', rate: 175, pitch: 50 }, COMMIT),
    ).get('body')!
    for (const part of [text, 'mn+f3', '175', '50', COMMIT]) expect(body).toContain(part)
  })

  it('stays under the URL limit for very long text', () => {
    const url = buildIssueUrl('ү'.repeat(5000), DEFAULT_SETTINGS, COMMIT)
    expect(url.length).toBeLessThan(8000)
    expect(params(url).get('body')).toContain('…')
  })
})
