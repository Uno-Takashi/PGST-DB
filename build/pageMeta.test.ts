/** ページの一覧。sitemap に載る URL と、書き出す HTML の両方がここから決まる。 */
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseRoute } from '../src/presentation/routing/routes.ts'
import { GAME_NAME, latestDatasetDir, readSummary, readTricks, sitePages } from './pageMeta.ts'

const dir = latestDatasetDir(path.resolve(import.meta.dirname, '..', 'dataset'))
const tricks = readTricks(dir)
const summary = readSummary(dir)
const pages = sitePages(tricks, summary)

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

  it('説明文は検索結果で切られない長さで、入口以外はゲームの名前を含む', () => {
    for (const page of pages) expect(page.description.length, page.path).toBeLessThanOrEqual(160)
    for (const page of pages.slice(1)) expect(page.description, page.path).toContain(GAME_NAME)
  })

  it('トリックの詳細は Lv ごとの効果と必要酔い度を持つ', () => {
    const check = pages.find((p) => p.path === 'tricks/1')
    expect(check?.body?.items).toHaveLength(4)
    expect(check?.body?.paragraphs[0]).toMatch(/Lv1 \d+ \/ Lv2 \d+/)
    expect(check?.breadcrumb?.map((c) => c.path)).toEqual(['tricks', 'tricks/1'])
    const liver = pages.find((p) => p.path === 'tricks/demon-liver')
    expect(liver?.body?.items.length).toBeGreaterThan(1)
  })

  it('一覧ページは項目の名前を並べ、トリックは詳細へつなぐ', () => {
    const body = (pagePath: string) => pages.find((p) => p.path === pagePath)?.body
    expect(body('drinks')?.items).toHaveLength(summary.drinks.length)
    expect(body('fam-tricks')?.items).toHaveLength(summary.famRules.length)
    expect(body('souls')?.items).toHaveLength(summary.souls.length)
    expect(body('tricks')?.items.map((i) => i.path)).toEqual(tricks.map((t) => `tricks/${t.key}`))
  })

  it('トリックごとの詳細ページがある', () => {
    expect(pages.some((p) => p.path === 'tricks/1')).toBe(true)
    expect(pages.some((p) => p.path === 'tricks/demon-liver')).toBe(true)
  })
})
