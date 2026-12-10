/** お酒。名前はゲームの文言から引くので、ここには数値だけを持つ。 */
export type Drink = {
  readonly id: number
  /** 度数。飲んだときの酔い度の増え方の基準 (お水は負)。 */
  readonly alcohol: number
  /** 特殊酒か。 */
  readonly special: boolean
}

/** 度数の強さの区分。色分けと並べ替えに使う。 */
export type AlcoholBand = 'chaser' | 'light' | 'strong' | 'deadly'

export function alcoholBand(alcohol: number): AlcoholBand {
  if (alcohol < 0) return 'chaser'
  if (alcohol < 5) return 'light'
  if (alcohol < 9) return 'strong'
  return 'deadly'
}

/** 度数のゲージの長さ (0〜1)。いちばん強いお酒を 1 にする。お水のように負なら 0。 */
export function alcoholRatio(alcohol: number, strongest: number): number {
  if (strongest <= 0) return 0
  return Math.min(1, Math.max(0, alcohol / strongest))
}
