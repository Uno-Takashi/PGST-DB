/**
 * Tier 表を 1 枚の画像にするときの配置。座標の計算だけを持つ純粋な関数で、
 * 実際に描くのは `draw.ts` (ブラウザの canvas が要る)。
 *
 * 画面をそのまま写すのではなく、ここで組み直す。画面の表には編集用のボタンが並び、
 * すりガラスの背景などは写し取れないので、保存用の絵は別に描いたほうが確実にきれいになる。
 */
export type TierImageCard = {
  readonly name: string
  /** カードの絵の URL。なければ名前だけの札を描く。 */
  readonly src: string | null
  /** 絵の隅に入れる短い札 (例: Lv 2)。 */
  readonly badge?: string
}

export type TierImageInput = {
  readonly title: string
  readonly rows: readonly {
    readonly label: string
    /** 段の色 (#rrggbb)。 */
    readonly color: string
    readonly cards: readonly TierImageCard[]
  }[]
  /** 右下に入れる出どころの文言。 */
  readonly credit: string
}

export const IMAGE = {
  width: 1200,
  padding: 32,
  titleHeight: 76,
  labelWidth: 150,
  cardWidth: 96,
  /** カードの絵の縦横比 (267 : 480) に合わせる。 */
  cardHeight: 173,
  captionHeight: 22,
  gap: 12,
  rowGap: 8,
  creditHeight: 40,
} as const

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number }

export type TierImageLayout = {
  readonly width: number
  readonly height: number
  /** タイトルの基準位置。タイトルがなければ null。 */
  readonly title: { readonly x: number; readonly y: number } | null
  readonly rows: readonly {
    readonly box: Box
    readonly label: Box
    /** カードの絵の枠。`input.rows[i].cards` と同じ順。 */
    readonly cards: readonly Box[]
  }[]
  readonly credit: { readonly x: number; readonly y: number }
}

/** 1 行に並ぶカードの数。 */
export function cardsPerLine(): number {
  const inner = IMAGE.width - IMAGE.padding * 2 - IMAGE.labelWidth - IMAGE.gap
  return Math.max(1, Math.floor(inner / (IMAGE.cardWidth + IMAGE.gap)))
}

export function layoutTierImage(input: TierImageInput): TierImageLayout {
  const perLine = cardsPerLine()
  const cell = IMAGE.cardHeight + IMAGE.captionHeight + IMAGE.gap
  const hasTitle = input.title.trim() !== ''
  let y = IMAGE.padding + (hasTitle ? IMAGE.titleHeight : 0)

  const rows = input.rows.map((row) => {
    // 空の段も 1 行分の高さを取る (段の名前が読めるように)
    const lines = Math.max(1, Math.ceil(row.cards.length / perLine))
    const h = lines * cell + IMAGE.gap
    const box = { x: IMAGE.padding, y, w: IMAGE.width - IMAGE.padding * 2, h }
    const cardsLeft = box.x + IMAGE.labelWidth + IMAGE.gap
    const cards = row.cards.map((_, i) => ({
      x: cardsLeft + (i % perLine) * (IMAGE.cardWidth + IMAGE.gap),
      y: y + IMAGE.gap + Math.floor(i / perLine) * cell,
      w: IMAGE.cardWidth,
      h: IMAGE.cardHeight,
    }))
    y += h + IMAGE.rowGap
    return { box, label: { x: box.x, y: box.y, w: IMAGE.labelWidth, h }, cards }
  })

  const height = y - IMAGE.rowGap + IMAGE.creditHeight + IMAGE.padding / 2
  return {
    width: IMAGE.width,
    height,
    title: hasTitle ? { x: IMAGE.padding, y: IMAGE.padding + IMAGE.titleHeight / 2 - 6 } : null,
    rows,
    credit: { x: IMAGE.width - IMAGE.padding, y: height - IMAGE.padding / 2 - 8 },
  }
}
