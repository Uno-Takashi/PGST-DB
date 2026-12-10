/** ページの一覧。sitemap に載る URL と、書き出す HTML の両方がここから決まる。 */
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseRoute } from '../src/presentation/routing/routes.ts'
import { readTricks, sitePages } from './pageMeta.ts'

const tricks = readTricks(path.resolve(import.meta.dirname, '..', 'dataset'))
const pages = sitePages(tricks)

describe('readTricks', () => {
  it('派生カードは family ごとに 1 つにまとめ、名前から Lv を外す', () => {
    const liver = tricks.filter((t) => t.key === 'demon-liver')
    expect(liver).toHaveLength(1)
    expect(liver[0]?.name).not.toMatch(/Lv/)
  })

  it('URL に使えない文字をキーに持たせない', () => {
    for (const trick of tricks) expect(trick.key).toMatch(/^[\w-]+$/)
  })
})

describe('sitePages', () => {
  it('URL は重複しない', () => {
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length)
  })

  it('どの URL も実際のルーティングで開ける', () => {
    for (const page of pages) expect(parseRoute(page.path).page, page.path).not.toBe('notFound')
  })

  it('どのページにも説明文があり、入口だけは見出しを持たない', () => {
    for (const page of pages) expect(page.description.length, page.path).toBeGreaterThan(0)
    expect(pages[0]).toMatchObject({ path: '' })
    expect(pages[0]?.title).toBeUndefined()
    for (const page of pages.slice(1)) expect(page.title, page.path).toBeTruthy()
  })

  it('トリックごとの詳細ページがある', () => {
    expect(pages.some((p) => p.path === 'tricks/1')).toBe(true)
    expect(pages.some((p) => p.path === 'tricks/demon-liver')).toBe(true)
  })
})
