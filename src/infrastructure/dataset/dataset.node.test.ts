/** dataset/ の検証。ビルドは YAML を解釈しないので、壊れたデータを止められるのはここだけ。 */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/infrastructure/i18n/locales'
import {
  drinksSchema,
  famRulesSchema,
  soulsSchema,
  termsSchema,
  tricksSchema,
} from './datasetSchema'
import { DATASET_FILES, loadCatalog, parseSource } from './loadCatalog'

const TERMS_DIR = path.resolve(import.meta.dirname, '../../../dataset/terms')

function readTerms(locale: string) {
  return termsSchema.parse(
    JSON.parse(fs.readFileSync(path.join(TERMS_DIR, `${locale}.json`), 'utf8')),
  )
}

describe('dataset', () => {
  it.each([
    [DATASET_FILES.drinks, drinksSchema],
    [DATASET_FILES.tricks, tricksSchema],
    [DATASET_FILES.famRules, famRulesSchema],
    [DATASET_FILES.souls, soulsSchema],
  ] as const)('%s がスキーマに合う', (file, schema) => {
    const result = schema.safeParse(parseSource(file))
    expect(result.error?.issues ?? []).toEqual([])
  })

  it('参照の整合性が取れている', () => {
    expect(() => loadCatalog()).not.toThrow()
  })

  it.each(LOCALES)('terms/%s.json がスキーマに合い、すべての項目の名前がある', (locale) => {
    const terms = readTerms(locale)
    const catalog = loadCatalog()
    const missing = [
      ...catalog.drinks.filter((d) => !terms.drinks[d.id]).map((d) => `drink ${d.id}`),
      ...catalog.tricks.filter((t) => !terms.tricks[t.id]).map((t) => `trick ${t.id}`),
      ...catalog.tricks.filter((t) => !terms.trickDesc[t.id]).map((t) => `trickDesc ${t.id}`),
      ...catalog.famRules.filter((f) => !terms.fam_rules[f.id]).map((f) => `famRule ${f.id}`),
      ...catalog.famRules.filter((f) => !terms.famRuleDesc[f.id]).map((f) => `famRuleDesc ${f.id}`),
      ...catalog.souls.filter((s) => !terms.souls[s.id]).map((s) => `soul ${s.id}`),
    ]
    expect(missing).toEqual([])
  })
})
