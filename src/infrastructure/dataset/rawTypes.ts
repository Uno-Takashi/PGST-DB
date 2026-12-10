/** YAML をそのまま写した型。スキーマから導くので、項目を増やすときはスキーマだけを直す。 */
import type { z } from 'zod'
import type { drinksSchema, famRulesSchema, soulsSchema, tricksSchema } from './datasetSchema'

export type RawDrinks = z.infer<typeof drinksSchema>
export type RawTricks = z.infer<typeof tricksSchema>
export type RawFamRules = z.infer<typeof famRulesSchema>
export type RawSouls = z.infer<typeof soulsSchema>
