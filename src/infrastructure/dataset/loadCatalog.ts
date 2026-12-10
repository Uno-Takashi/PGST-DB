/**
 * dataset/ の YAML をビルド時に取り込み、カタログを組み立てる。
 * 静的なサイトなので実行時には取りに行かず、文字列としてバンドルに含める。
 */
import { parse } from 'yaml'
import { type Catalog, validateCatalog } from '@/domain/Catalog'
import type { RawDrinks, RawFamRules, RawSouls, RawTricks } from './rawTypes'
import { toCatalog } from './toCatalog'

export const DATASET_FILES = {
  drinks: '/dataset/drinks.yaml',
  tricks: '/dataset/tricks.yaml',
  famRules: '/dataset/fam-rules.yaml',
  souls: '/dataset/souls.yaml',
} as const

/** dataset/ の YAML をパスごとに引ける形。CI の検証もこれを使う。 */
export const datasetSources: Readonly<Record<string, string>> = import.meta.glob(
  '/dataset/*.yaml',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)

export function parseSource<T>(path: string): T {
  const source = datasetSources[path]
  if (source === undefined) throw new Error(`${path} が見つかりません`)
  try {
    return parse(source) as T
  } catch (cause) {
    throw new Error(`${path} の YAML を解釈できませんでした: ${String(cause)}`, { cause })
  }
}

export function loadCatalog(): Catalog {
  const catalog = toCatalog({
    drinks: parseSource<RawDrinks>(DATASET_FILES.drinks),
    tricks: parseSource<RawTricks>(DATASET_FILES.tricks),
    famRules: parseSource<RawFamRules>(DATASET_FILES.famRules),
    souls: parseSource<RawSouls>(DATASET_FILES.souls),
  })
  const errors = validateCatalog(catalog)
  if (errors.length > 0) throw new Error(`dataset の整合性エラー:\n- ${errors.join('\n- ')}`)
  return catalog
}
