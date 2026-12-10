import type { Drink } from './Drink'
import type { FamRule } from './FamRule'
import type { Soul } from './Soul'
import type { Trick } from './Trick'

/** データベース全体。 */
export type Catalog = {
  readonly drinks: readonly Drink[]
  readonly tricks: readonly Trick[]
  readonly famRules: readonly FamRule[]
  readonly souls: readonly Soul[]
}

function duplicates<T>(values: readonly T[]): T[] {
  const seen = new Set<T>()
  const dup = new Set<T>()
  for (const v of values) (seen.has(v) ? dup : seen).add(v)
  return [...dup]
}

/**
 * 参照の整合性を確かめる。問題を文で返す (空なら正しい)。
 *
 * - ID が重複していない
 * - トリックの解放に使う魂が存在し、その魂の unlocks がそのトリックを指している (両方向)
 */
export function validateCatalog(catalog: Catalog): string[] {
  const errors: string[] = []
  for (const [name, ids] of [
    ['drinks', catalog.drinks.map((d) => d.id)],
    ['tricks', catalog.tricks.map((t) => t.id)],
    ['famRules', catalog.famRules.map((f) => f.id)],
    ['souls', catalog.souls.map((s) => s.id)],
  ] as const) {
    for (const id of duplicates<number | string>(ids))
      errors.push(`${name} の ID ${id} が重複しています`)
  }

  const souls = new Map(catalog.souls.map((s) => [s.id, s]))
  const tricks = new Map(catalog.tricks.map((t) => [t.id, t]))
  for (const trick of catalog.tricks) {
    if (!trick.unlock) continue
    const soul = souls.get(trick.unlock.soul)
    if (!soul) errors.push(`トリック ${trick.id} の解放に使う魂 ${trick.unlock.soul} がありません`)
    else if (soul.unlocks !== trick.id)
      errors.push(`魂 ${soul.id} の unlocks がトリック ${trick.id} を指していません`)
  }
  for (const soul of catalog.souls) {
    if (soul.unlocks === undefined) continue
    const trick = tricks.get(soul.unlocks)
    if (!trick) errors.push(`魂 ${soul.id} が解放するトリック ${soul.unlocks} がありません`)
    else if (trick.unlock?.soul !== soul.id)
      errors.push(`トリック ${trick.id} の unlock.soul が魂 ${soul.id} を指していません`)
  }
  for (const trick of catalog.tricks) {
    if (!trick.derived && trick.required.length !== 4)
      errors.push(`トリック ${trick.id} の required は 4 段 (Lv1〜MAX) にしてください`)
  }
  return errors
}
