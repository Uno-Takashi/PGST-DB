/**
 * ゲームの用語 (dataset/<バージョン>/terms/<言語>.json) を読む。
 * 日本語はバンドルに含め、ほかの言語は選ばれたときに取りに行く。
 */
import type { GameTerms } from '@/domain/GameTerms'
import type { Locale } from './locales'

const japanese = import.meta.glob<GameTerms>('/dataset/*/terms/ja.json', {
  import: 'default',
  eager: true,
})

const loaders = import.meta.glob<GameTerms>(
  ['/dataset/*/terms/*.json', '!/dataset/*/terms/ja.json'],
  { import: 'default' },
)

/** そのバージョンの日本語の用語。待たずに使える。 */
export function defaultTerms(version: string): GameTerms {
  const terms = japanese[`/dataset/${version}/terms/ja.json`]
  if (!terms) throw new Error(`dataset/${version}/terms/ja.json がありません`)
  return terms
}

export async function loadTerms(version: string, locale: Locale): Promise<GameTerms> {
  if (locale === 'ja') return defaultTerms(version)
  const load = loaders[`/dataset/${version}/terms/${locale}.json`]
  if (!load) throw new Error(`dataset/${version}/terms/${locale}.json がありません`)
  return load()
}
