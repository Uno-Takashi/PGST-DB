/**
 * ゲームの用語 (dataset/terms/<言語>.json) を読む。
 * 日本語はバンドルに含め、ほかの言語は選ばれたときに取りに行く。
 */
import jaTerms from '../../../dataset/terms/ja.json'
import type { GameTerms } from '@/domain/GameTerms'
import type { Locale } from './locales'

const loaders = import.meta.glob<GameTerms>(['/dataset/terms/*.json', '!/dataset/terms/ja.json'], {
  import: 'default',
})

export const defaultTerms: GameTerms = jaTerms

export async function loadTerms(locale: Locale): Promise<GameTerms> {
  if (locale === 'ja') return defaultTerms
  const load = loaders[`/dataset/terms/${locale}.json`]
  if (!load) throw new Error(`terms/${locale}.json がありません`)
  return load()
}
