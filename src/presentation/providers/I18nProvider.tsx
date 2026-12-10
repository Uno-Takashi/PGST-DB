import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { GameTerms } from '@/domain/GameTerms'
import { BCP47, isLocale, matchLocale, type Locale } from '@/infrastructure/i18n/locales'
import { format, messagesFor, type MessageKey } from '@/infrastructure/i18n/messages'
import { defaultTerms, loadTerms } from '@/infrastructure/i18n/terms'
import { readStorage, writeStorage } from '@/infrastructure/storage'
import { I18nContext, type I18n } from './I18nContext'

const STORAGE_KEY = 'pgst-db.locale'

/** ?lang= → 前回選んだ言語 → ブラウザの言語 の順に決める。 */
function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'ja'
  const fromQuery = new URLSearchParams(window.location.search).get('lang')
  if (fromQuery && isLocale(fromQuery)) return fromQuery
  const stored = readStorage(STORAGE_KEY)
  if (stored && isLocale(stored)) return stored
  return matchLocale(navigator.languages ?? [navigator.language])
}

export function I18nProvider({
  children,
  locale: fixedLocale,
  terms: fixedTerms,
}: {
  children: ReactNode
  /** Storybook などで言語と文言を固定するとき。 */
  locale?: Locale
  terms?: GameTerms
}) {
  const [locale, setLocaleState] = useState<Locale>(() => fixedLocale ?? initialLocale())
  const [loaded, setLoaded] = useState<{ locale: Locale; terms: GameTerms }>({
    locale: 'ja',
    terms: fixedTerms ?? defaultTerms,
  })

  useEffect(() => {
    if (fixedTerms || loaded.locale === locale) return
    let cancelled = false
    loadTerms(locale)
      .then((terms) => !cancelled && setLoaded({ locale, terms }))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [locale, loaded.locale, fixedTerms])

  useEffect(() => {
    document.documentElement.lang = BCP47[locale]
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    writeStorage(STORAGE_KEY, next)
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      window.history.replaceState(null, '', url)
    }
  }, [])

  const value = useMemo<I18n>(() => {
    const messages = messagesFor(locale)
    const t = (key: MessageKey, params?: Readonly<Record<string, string | number>>) =>
      format(messages[key], params)
    const terms = loaded.terms
    return {
      locale,
      setLocale,
      t,
      terms,
      game: (glossaryKey, fallback) => terms.glossary[glossaryKey] ?? t(fallback),
    }
  }, [locale, loaded.terms, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
