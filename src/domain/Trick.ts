/**
 * 酩酊トリック (プレイヤーのカード)。
 *
 * 必要酔い度は Lv1 / Lv2 / Lv3 / MAX の 4 段。101〜 は試合中にほかのカードや
 * ファムトリックから生まれる派生カードで、Lv ごとに別の ID を持つ (family で束ねる)。
 */

/** 必要酔い度。数値か、「酔い度上限 − n」か、不明 (null)。 */
export type RequiredIntoxication = number | { readonly maxMinus: number } | null

export type TrickFamily = 'demon-liver' | 'bad-drunk'

export type Trick = {
  readonly id: number
  readonly special: boolean
  /** Lv ごとの必要酔い度。派生カードは空。 */
  readonly required: readonly RequiredIntoxication[]
  readonly unlock?: {
    /** 解放に使う魂の SoulID。 */
    readonly soul: string
    /** オーバーキルでの勝利も要るか。 */
    readonly overkill: boolean
  }
  readonly derived?: { readonly family: TrickFamily; readonly level: number }
}

/** Lv の数。ふつうのカードは 4 段、派生カードは ID ごとに 1 段。 */
export const RANK_COUNT = 4

export function isDerived(trick: Trick): boolean {
  return trick.derived !== undefined
}

/** 最初から使えるか (解放に魂が要らないか)。派生カードは対象外なので false。 */
export function isStarter(trick: Trick): boolean {
  return !isDerived(trick) && trick.unlock === undefined
}

/** 必要酔い度を表示用の文字にする。「上限 − n」の言い回しは言語ごとに違うので受け取る。 */
export function formatRequired(
  value: RequiredIntoxication | undefined,
  maxMinus: (n: number) => string,
): string {
  if (value === null || value === undefined) return '?'
  if (typeof value === 'number') return String(value)
  return maxMinus(value.maxMinus)
}

/** Lv の表示 (1 / 2 / 3 / MAX)。`rank` は 0 始まり。 */
export function rankLabel(rank: number): string {
  return rank >= RANK_COUNT - 1 ? 'MAX' : String(rank + 1)
}
