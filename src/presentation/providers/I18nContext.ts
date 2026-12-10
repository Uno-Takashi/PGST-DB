import { createContext, useContext } from 'react'
import type { GameTerms } from '@/domain/GameTerms'
import type { MessageKey } from '@/infrastructure/i18n/messages'
import type { Locale } from '@/infrastructure/i18n/locales'

export type I18n = {
  readonly locale: Locale
  readonly setLocale: (locale: Locale) => void
  /** サイト自身の文言。 */
  readonly t: (key: MessageKey, params?: Readonly<Record<string, string | number>>) => string
  /** ゲームの文言 (いま選んでいる言語)。 */
  readonly terms: GameTerms
  /**
   * ゲーム内の UI の言葉 (glossary) を優先し、なければサイトの文言を使う。
   * 「酩酊トリック」のようにゲームに訳がある言葉を、15 言語すべてでゲームと同じ表記にするため。
   */
  readonly game: (glossaryKey: string, fallback: MessageKey) => string
}

export const I18nContext = createContext<I18n | null>(null)

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('I18nProvider の内側で使ってください')
  return value
}
