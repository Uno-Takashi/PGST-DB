/** 魂。名前はゲームの文言から引く。 */
export type SoulRank = 'common' | 'unique' | 'special'

/** 系統。七つの大罪と、それ以外 (美徳・ダレカなど) の名前。ID から読み取る。 */
export const DEADLY_SINS = ['pride', 'greed', 'lust', 'envy', 'gluttony', 'wrath', 'sloth'] as const
export type DeadlySin = (typeof DEADLY_SINS)[number]

export type Soul = {
  /** ゲームの SoulID (例: SOULS_UNIQUE_GREED01)。 */
  readonly id: string
  readonly rank: SoulRank
  /** 系統 (例: greed / charity / dareka)。 */
  readonly sin: string
  /** 同じ系統の中の番号。 */
  readonly tier: number
  /** この魂で解放される酩酊トリックの ID。 */
  readonly unlocks?: number
}

export function isDeadlySin(sin: string): sin is DeadlySin {
  return (DEADLY_SINS as readonly string[]).includes(sin)
}

const RANK_ORDER: Record<SoulRank, number> = { unique: 0, special: 1, common: 2 }

/** 並び順: ランク → 七つの大罪を先に → 系統名 → 番号。 */
export function compareSouls(a: Soul, b: Soul): number {
  return (
    RANK_ORDER[a.rank] - RANK_ORDER[b.rank] ||
    Number(isDeadlySin(b.sin)) - Number(isDeadlySin(a.sin)) ||
    a.sin.localeCompare(b.sin) ||
    a.tier - b.tier
  )
}
