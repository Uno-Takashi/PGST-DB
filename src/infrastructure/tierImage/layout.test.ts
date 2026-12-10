import { describe, expect, it } from 'vitest'
import { cardsPerLine, IMAGE, layoutTierImage, type TierImageInput } from './layout'

const card = { name: 'チェック', src: null }
const input = (cards: number[], title = ''): TierImageInput => ({
  title,
  credit: 'PGST DB',
  rows: cards.map((n, i) => ({
    label: String(i),
    color: '#ff3d6e',
    cards: Array.from({ length: n }, () => card),
  })),
})

describe('layoutTierImage', () => {
  it('カードは枠からはみ出さず、入りきらない分は次の行へ折り返す', () => {
    const perLine = cardsPerLine()
    const layout = layoutTierImage(input([perLine + 1]))
    const cards = layout.rows[0]?.cards ?? []
    for (const c of cards) expect(c.x + c.w).toBeLessThanOrEqual(IMAGE.width - IMAGE.padding)
    expect(cards[perLine]?.x).toBe(cards[0]?.x)
    expect(cards[perLine]?.y).toBeGreaterThan(cards[0]?.y ?? 0)
  })

  it('折り返した段は高くなり、次の段と重ならない', () => {
    const layout = layoutTierImage(input([cardsPerLine() + 1, 1]))
    const [first, second] = layout.rows
    expect(first!.box.h).toBeGreaterThan(second!.box.h)
    expect(second!.box.y).toBeGreaterThanOrEqual(first!.box.y + first!.box.h)
  })

  it('空の段も高さを持つ', () => {
    expect(layoutTierImage(input([0])).rows[0]?.box.h).toBeGreaterThan(IMAGE.cardHeight)
  })

  it('タイトルがあるときだけ、その分の高さを足す', () => {
    const without = layoutTierImage(input([1]))
    const withTitle = layoutTierImage(input([1], '濃いめ攻略'))
    expect(without.title).toBeNull()
    expect(withTitle.height - without.height).toBe(IMAGE.titleHeight)
  })

  it('すべての段が画像の中に収まる', () => {
    const layout = layoutTierImage(input([3, 0, 12, 1, 0]))
    const last = layout.rows.at(-1)!
    expect(last.box.y + last.box.h).toBeLessThan(layout.height)
  })
})
