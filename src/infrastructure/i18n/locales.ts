/**
 * サイトが対応する言語。ゲームが対応している 15 言語と同じにする。
 *
 * ゲームの用語 (お酒・トリックなどの名前と効果の文) はすべての言語でゲームの文言を使う。
 * サイト自身の文言は日本語と英語を用意し、ほかの言語では英語を出す。
 *
 * このファイルは何も import しない (build/ からも読むため)。
 */
export const LOCALES = [
  'ja',
  'en',
  'zh-hans',
  'zh-hant',
  'ko',
  'fr',
  'de',
  'pl',
  'ru',
  'pt-br',
  'es',
  'es-419',
  'it',
  'tr',
  'th',
] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'ja'

/** `<html lang>` に入れる BCP 47 の表記。 */
export const BCP47: Record<Locale, string> = {
  ja: 'ja',
  en: 'en',
  'zh-hans': 'zh-Hans',
  'zh-hant': 'zh-Hant',
  ko: 'ko',
  fr: 'fr',
  de: 'de',
  pl: 'pl',
  ru: 'ru',
  'pt-br': 'pt-BR',
  es: 'es-ES',
  'es-419': 'es-419',
  it: 'it',
  tr: 'tr',
  th: 'th',
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/**
 * ブラウザの言語タグ (例: zh-TW, pt-BR, es-MX) を対応する言語に寄せる。
 * 合うものがなければ null。
 */
export function localeFromTag(tag: string): Locale | null {
  const lower = tag.toLowerCase()
  if (isLocale(lower)) return lower
  const [lang, ...rest] = lower.split('-')
  const region = rest.join('-')
  if (lang === 'zh') {
    if (/hant|tw|hk|mo/.test(region)) return 'zh-hant'
    return 'zh-hans'
  }
  if (lang === 'pt') return 'pt-br'
  if (lang === 'es') return region === '' || region === 'es' ? 'es' : 'es-419'
  return lang !== undefined && isLocale(lang) ? lang : null
}

/** 優先順に並んだ言語タグから、最初に対応できるものを選ぶ。 */
export function matchLocale(tags: readonly string[]): Locale {
  for (const tag of tags) {
    const locale = localeFromTag(tag)
    if (locale) return locale
  }
  return DEFAULT_LOCALE
}
