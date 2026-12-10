/**
 * dataset/ の YAML と terms の JSON の形を定める Zod スキーマ。型の出どころでもある。
 *
 * **CI の検証 (`pnpm test:dataset`) でだけ実行する。** アプリは `rawTypes.ts` から
 * `import type` で型だけを使うので、zod は配信するバンドルに入らない。
 * すべて `strictObject` なので、書いていないキーは検証で落ちる。
 */
import { z } from 'zod'

const id = z.number().int().nonnegative()

export const drinksSchema = z.array(
  z.strictObject({
    id,
    alcohol: z.number().int(),
    /** ゲーム内のデータ TP。意味は未確認なので画面には出さない。 */
    tp: z.number().int(),
    special: z.boolean(),
  }),
)

const required = z.union([
  z.number().int().nonnegative(),
  z.string().regex(/^max-\d+$/, '"max-N" の形で書いてください'),
  z.null(),
])

export const tricksSchema = z.array(
  z.strictObject({
    id,
    special: z.boolean(),
    required: z.array(required).max(4),
    unlock: z
      .strictObject({
        soul: z.string().regex(/^SOULS_[A-Z]+_[A-Z]+\d{2}$/),
        overkill: z.boolean().optional(),
      })
      .optional(),
    derived: z
      .strictObject({
        family: z.enum(['demon-liver', 'bad-drunk']),
        level: z.number().int().min(1).max(4),
      })
      .optional(),
  }),
)

export const famRulesSchema = z.array(z.strictObject({ id }))

export const soulsSchema = z.array(
  z.strictObject({
    id: z.string().regex(/^SOULS_[A-Z]+_[A-Z]+\d{2}$/),
    rank: z.enum(['common', 'unique', 'special']),
    sin: z.string().regex(/^[a-z]+$/),
    tier: z.number().int().min(1),
    unlocks: id.optional(),
  }),
)

const textMap = z.record(z.string(), z.string().min(1))

export const termsSchema = z.strictObject({
  drinks: textMap,
  tricks: textMap,
  trickDesc: z.record(z.string(), z.array(z.string().min(1)).min(1)),
  fam_rules: textMap,
  famRuleDesc: textMap,
  souls: textMap,
  glossary: textMap,
  languages: textMap,
})

/** dataset/versions.json。ID はフォルダ名になるので、数字だけ (Steam のビルド ID) に限る。 */
export const versionsSchema = z
  .array(
    z.strictObject({
      id: z.string().regex(/^\d+$/),
      label: z.string().min(1),
      buildId: z.string().regex(/^\d+$/),
      updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  )
  .min(1)
