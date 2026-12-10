import { describe, expect, it } from 'vitest'
import { fixtureCatalog, fixtureTerms } from '@/fixtures/catalog'
import { levelKey, tierCards } from './tierCards'
import { trickViews } from './views'

const views = trickViews(fixtureCatalog, fixtureTerms, { query: '', filter: 'all' })
const normal = views.find((v) => !v.family)
const family = views.find((v) => v.family)

describe('tierCards', () => {
  it('rank の表はトリック 1 つにつき 1 枚で、キーはトリックのキー', () => {
    const cards = tierCards(views, 'rank', 1)
    expect(cards.map((c) => c.key)).toEqual(views.map((v) => v.key))
    expect(cards.find((c) => c.key === normal?.key)?.level).toBe('2')
  })

  it('rank の表で、派生カードは選んだ Lv に近い ID の絵を引く', () => {
    const members = family?.members ?? []
    const card = tierCards(views, 'rank', 3).find((c) => c.key === family?.key)
    expect(card?.trickId).toBe(members[members.length - 1]?.id)
    expect(card?.level).toBe('MAX')
    expect(card?.required).toBeUndefined()
  })

  it('all の表は Lv ごとに 1 枚で、キーが重ならない', () => {
    const cards = tierCards(views, 'all', 0)
    const expected = views.reduce((n, v) => n + (v.family ? v.members.length : 4), 0)
    expect(cards).toHaveLength(expected)
    expect(new Set(cards.map((c) => c.key)).size).toBe(expected)
    const own = cards.filter((c) => c.key.startsWith(`${normal?.key}@`))
    expect(own.map((c) => c.level)).toEqual(['1', '2', '3', 'MAX'])
    expect(own[2]?.key).toBe(levelKey(normal?.key ?? '', 2))
  })

  it('Lv ごとの必要酔い度と効果を持つ', () => {
    if (!normal) throw new Error('fixture にふつうのトリックがない')
    const cards = tierCards([normal], 'all', 0)
    expect(cards.map((c) => c.required)).toEqual(normal.trick.required.slice(0, 4))
    for (const card of cards) {
      expect(card.description).toBe(
        normal.descriptions[Math.min(card.rank, normal.descriptions.length - 1)] ?? '',
      )
    }
  })
})
