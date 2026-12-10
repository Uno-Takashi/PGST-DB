import { describe, expect, it } from 'vitest'
import { fixtureCatalog, fixtureTerms } from '@/fixtures/catalog'
import { drinkViews, findTrickView, soulGroups, trickViews } from './views'

describe('drinkViews', () => {
  it('度数の高い順に並べ、同じ度数は ID 順', () => {
    const ids = drinkViews(fixtureCatalog, fixtureTerms, { query: '', sort: 'alcoholDesc' }).map(
      (d) => d.id,
    )
    expect(ids).toEqual([40, 20, 10, 30])
  })

  it('特殊酒だけに絞れる', () => {
    const views = drinkViews(fixtureCatalog, fixtureTerms, { query: '', sort: 'id', special: true })
    expect(views.map((d) => d.id)).toEqual([40])
  })
})

describe('trickViews', () => {
  it('派生カードは family ごとに 1 枚へ束ね、名前から Lv を外す', () => {
    const views = trickViews(fixtureCatalog, fixtureTerms, { query: '', filter: 'derived' })
    expect(views).toHaveLength(1)
    expect(views[0]?.name).toBe('悪魔の肝臓')
    expect(views[0]?.members.map((m) => m.id)).toEqual([101, 102])
  })

  it('効果の文でも絞り込める', () => {
    const views = trickViews(fixtureCatalog, fixtureTerms, { query: '確認', filter: 'all' })
    expect(views.map((v) => v.key)).toEqual(['1'])
  })

  it('派生カードの ID からも束ねたカードを引ける', () => {
    const views = trickViews(fixtureCatalog, fixtureTerms, { query: '', filter: 'all' })
    expect(findTrickView(views, '102')?.key).toBe('demon-liver')
  })
})

describe('soulGroups', () => {
  it('七つの大罪の系統を先に並べる', () => {
    const groups = soulGroups(fixtureCatalog, fixtureTerms, '')
    expect(groups.map((g) => g.sin)).toEqual(['greed', 'lust', 'charity'])
    expect(groups[0]?.souls[0]?.unlockName).toBe('悪魔の祝福')
  })
})
