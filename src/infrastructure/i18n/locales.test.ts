import { describe, expect, it } from 'vitest'
import { localeFromTag, matchLocale } from './locales'

describe('localeFromTag', () => {
  it.each([
    ['ja-JP', 'ja'],
    ['zh-TW', 'zh-hant'],
    ['zh-Hant-HK', 'zh-hant'],
    ['zh-CN', 'zh-hans'],
    ['zh', 'zh-hans'],
    ['pt-PT', 'pt-br'],
    ['es-ES', 'es'],
    ['es-MX', 'es-419'],
    ['de-AT', 'de'],
    ['nl', null],
  ])('%s → %s', (tag, expected) => {
    expect(localeFromTag(tag)).toBe(expected)
  })

  it('対応する言語がなければ日本語', () => {
    expect(matchLocale(['nl-NL', 'sv'])).toBe('ja')
    expect(matchLocale(['nl-NL', 'ko-KR'])).toBe('ko')
  })
})
