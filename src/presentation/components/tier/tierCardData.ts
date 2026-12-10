export type TierCardData = {
  /** トリックの ID か、派生カードの family。 */
  readonly key: string
  readonly name: string
  readonly src: string | null
}

/** ドラッグで運ぶカードのキーを入れる MIME。ほかのドラッグ (文字や画像) と区別する。 */
export const DRAG_TYPE = 'application/x-pgst-tier-card'
