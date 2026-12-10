/**
 * dataset/<バージョン>/ の YAML をビルド時に取り込み、カタログを組み立てる。
 * 静的なサイトなので実行時には取りに行かず、文字列としてバンドルに含める。
 */
import { parse } from 'yaml'
import { type Catalog, validateCatalog } from '@/domain/Catalog'
import type { RawDrinks, RawFamRules, RawSouls, RawTricks } from './rawTypes'
import { toCatalog } from './toCatalog'

export const DATASET_FILES = {
  drinks: 'drinks.yaml',
  tricks: 'tricks.yaml',
  famRules: 'fam-rules.yaml',
  souls: 'souls.yaml',
} as const

/** dataset/ の YAML をパスごとに引ける形。CI の検証もこれを使う。 */
export const datasetSources: Readonly<Record<string, string>> = import.meta.glob(
  '/dataset/*/*.yaml',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)

export function parseSource<T>(version: string, file: string): T {
  const path = `/dataset/${version}/${file}`
  const source = datasetSources[path]
  if (source === undefined) throw new Error(`${path} が見つかりません`)
  try {
    return parse(source) as T
  } catch (cause) {
    throw new Error(`${path} の YAML を解釈できませんでした: ${String(cause)}`, { cause })
  }
}

const cache = new Map<string, Catalog>()

/** そのバージョンのカタログ。一度組み立てたものは使い回す。 */
export function loadCatalog(version: string): Catalog {
  const cached = cache.get(version)
  if (cached) return cached
  const catalog = toCatalog({
    drinks: parseSource<RawDrinks>(version, DATASET_FILES.drinks),
    tricks: parseSource<RawTricks>(version, DATASET_FILES.tricks),
    famRules: parseSource<RawFamRules>(version, DATASET_FILES.famRules),
    souls: parseSource<RawSouls>(version, DATASET_FILES.souls),
  })
  const errors = validateCatalog(catalog)
  if (errors.length > 0)
    throw new Error(`dataset/${version} の整合性エラー:\n- ${errors.join('\n- ')}`)
  cache.set(version, catalog)
  return catalog
}
