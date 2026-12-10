import type { Locale } from './locales'
import { en } from './messages/en'
import { ja, type MessageKey } from './messages/ja'

export type { MessageKey }
export type Messages = Readonly<Record<MessageKey, string>>

/** サイト自身の文言は日本語と英語だけ用意し、ほかの言語では英語を使う。 */
export function messagesFor(locale: Locale): Messages {
  return locale === 'ja' ? ja : en
}

/** `{name}` を差し込む。 */
export function format(template: string, params?: Readonly<Record<string, string | number>>) {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in params ? String(params[key]) : whole,
  )
}
