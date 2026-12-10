import { describe, expect, it } from 'vitest'
import {
  addRow,
  clearCards,
  decodeBoard,
  defaultBoard,
  encodeBoard,
  MAX_ROWS,
  moveCard,
  removeRow,
  rowOf,
  setTitle,
  shiftRow,
  unrankedKeys,
  updateRow,
} from './tierList'

const KEYS = ['1', '2', '4', 'demon-liver']

describe('tierList', () => {
  it('最初は S〜D の 5 段で、カードはすべて未分類', () => {
    const board = defaultBoard()
    expect(board.rows.map((r) => r.label)).toEqual(['S', 'A', 'B', 'C', 'D'])
    expect(unrankedKeys(board, KEYS)).toEqual(KEYS)
  })

  it('カードを動かすと前の段から消える', () => {
    let b = moveCard(defaultBoard(), '1', 'r0')
    b = moveCard(b, '2', 'r0')
    b = moveCard(b, '1', 'r2')
    expect(b.rows[0]?.keys).toEqual(['2'])
    expect(rowOf(b, '1')).toBe('r2')
  })

  it('位置を指定して入れられ、null で未分類に戻せる', () => {
    let b = moveCard(defaultBoard(), '1', 'r1')
    b = moveCard(b, '4', 'r1', 0)
    expect(b.rows[1]?.keys).toEqual(['4', '1'])
    b = moveCard(b, '4', null)
    expect(unrankedKeys(b, KEYS)).toEqual(['2', '4', 'demon-liver'])
  })

  it('段の名前と色を変え、足し、消し、並べ替えられる', () => {
    let b = updateRow(defaultBoard(), 'r0', { label: '神カード！とても長い名前の段です', color: 9 })
    expect(b.rows[0]?.label).toBe('神カード！とても長い名前の')
    expect(b.rows[0]?.color).toBe(1)
    b = moveCard(b, '1', 'r4')
    b = removeRow(b, 'r4')
    expect(b.rows).toHaveLength(4)
    expect(unrankedKeys(b, KEYS)).toContain('1')
    b = addRow(b, 'E')
    expect(b.rows.at(-1)?.label).toBe('E')
    expect(new Set(b.rows.map((r) => r.id)).size).toBe(b.rows.length)
    b = shiftRow(b, b.rows.at(-1)?.id ?? '', -1)
    expect(b.rows.at(-2)?.label).toBe('E')
  })

  it('段は上限まで、最後の 1 段は消せない', () => {
    let b = defaultBoard()
    for (let i = 0; i < 20; i++) b = addRow(b, 'x')
    expect(b.rows).toHaveLength(MAX_ROWS)
    let one = defaultBoard()
    for (const r of [...one.rows]) one = removeRow(one, r.id)
    expect(one.rows).toHaveLength(1)
  })

  it('カードだけを全部外せる', () => {
    const b = clearCards(moveCard(defaultBoard(), '1', 'r0'))
    expect(unrankedKeys(b, KEYS)).toEqual(KEYS)
    expect(b.rows).toHaveLength(5)
  })

  it('文字列にして読み戻せる (日本語のタイトルや段の名前も)', () => {
    let b = setTitle(defaultBoard(), '私の最強トリック')
    b = updateRow(b, 'r0', { label: '神' })
    b = moveCard(b, 'demon-liver', 'r0')
    b = moveCard(b, '4', 'r3')
    const text = encodeBoard(b)
    expect(text).toMatch(/^[\w-]+$/)
    expect(decodeBoard(text, KEYS)).toEqual(b)
  })

  it('知らないキー・重複は捨て、壊れた文字列は null', () => {
    const b = moveCard(moveCard(defaultBoard(), '1', 'r0'), '2', 'r1')
    const text = encodeBoard({
      ...b,
      rows: b.rows.map((r) => (r.id === 'r1' ? { ...r, keys: ['2', '1', '99'] } : r)),
    })
    expect(decodeBoard(text, KEYS)?.rows[1]?.keys).toEqual(['2'])
    expect(decodeBoard('%%%', KEYS)).toBeNull()
    expect(decodeBoard(btoa('{"v":2}'), KEYS)).toBeNull()
  })
})
