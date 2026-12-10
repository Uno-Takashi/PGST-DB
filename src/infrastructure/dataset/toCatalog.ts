/** 生データ → ドメインモデル。YAML の形はここで止め、ドメインに漏らさない。 */
import type { Catalog } from '@/domain/Catalog'
import type { RequiredIntoxication } from '@/domain/Trick'
import type { RawDrinks, RawFamRules, RawSouls, RawTricks } from './rawTypes'

function toRequired(value: number | string | null): RequiredIntoxication {
  if (typeof value === 'string') return { maxMinus: Number(value.slice('max-'.length)) }
  return value
}

export function toCatalog(raw: {
  drinks: RawDrinks
  tricks: RawTricks
  famRules: RawFamRules
  souls: RawSouls
}): Catalog {
  return {
    drinks: raw.drinks.map(({ id, alcohol, special }) => ({ id, alcohol, special })),
    tricks: raw.tricks.map((t) => ({
      id: t.id,
      special: t.special,
      required: t.required.map(toRequired),
      ...(t.unlock
        ? { unlock: { soul: t.unlock.soul, overkill: t.unlock.overkill ?? false } }
        : {}),
      ...(t.derived ? { derived: t.derived } : {}),
    })),
    famRules: raw.famRules.map(({ id }) => ({ id })),
    souls: raw.souls.map((s) => ({ ...s })),
  }
}
