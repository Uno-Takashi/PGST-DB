export type TierCardData = {
  /** 表の中でカードを見分けるキー。 */
  readonly key: string
  readonly name: string
  readonly src: string | null
  /** Lv の表示 (1 / 2 / 3 / MAX)。 */
  readonly level: string
  /** カードの絵の隅に Lv を出すか (Lv ごとに並べる表で、同じ絵のカードを見分けるため)。 */
  readonly showLevel: boolean
  /** この Lv での効果。 */
  readonly description: string
  /** この Lv での必要酔い度 (表示用の文字)。なければ null。 */
  readonly required: string | null
}

/** ドラッグで運ぶカードのキーを入れる MIME。ほかのドラッグ (文字や画像) と区別する。 */
export const DRAG_TYPE = 'application/x-pgst-tier-card'
