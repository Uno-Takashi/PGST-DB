/**
 * ページごとの HTML の組み立て。ここが壊れると全ページが同じ文言のまま配信される
 * (ブラウザで開くとアプリが書き換えるので、人の目には正しく見えてしまう)。
 */
import { describe, expect, it } from 'vitest'
import type { PageMeta } from './pageMeta.ts'
import { renderNotFound, renderPage } from './renderPage.ts'

const TEMPLATE = `<!doctype html>
<html lang="ja">
  <head>
    <title>サイト名</title>
    <meta
      name="description"
      content="サイトの説明"
    />
    <link rel="canonical" href="https://example.test/" />
    <meta property="og:title" content="サイト名" />
    <meta property="og:description" content="サイトの説明" />
    <meta property="og:url" content="https://example.test/" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/index-abc123.js"></script>
  </body>
</html>
`

const OPTIONS = { siteUrl: 'https://example.test/', siteName: 'サイト名' }
const page = (overrides: Partial<PageMeta> = {}): PageMeta => ({
  path: 'drinks',
  title: 'お酒',
  description: 'お酒の説明',
  ...overrides,
})

function attr(html: string, pattern: RegExp): string | undefined {
  return html.match(pattern)?.[1]?.replace(/\s+/g, ' ').trim()
}
const TITLE = /<title>([\s\S]*?)<\/title>/
const DESCRIPTION = /<meta[^>]*name="description"[^>]*content="([^"]*)"/
const CANONICAL = /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/
const OG_URL = /<meta[^>]*property="og:url"[^>]*content="([^"]*)"/

describe('renderPage', () => {
  it('見出しにサイト名を添える', () => {
    expect(attr(renderPage(TEMPLATE, page(), OPTIONS), TITLE)).toBe('お酒 | サイト名')
  })

  it('見出しを持たないページ (ホーム) はサイト名だけにする', () => {
    const html = renderPage(TEMPLATE, page({ path: '', title: undefined }), OPTIONS)
    expect(attr(html, TITLE)).toBe('サイト名')
    expect(attr(html, CANONICAL)).toBe('https://example.test/')
  })

  it('入口の title は、渡されたものを使う', () => {
    const html = renderPage(TEMPLATE, page({ path: '', title: undefined }), {
      ...OPTIONS,
      homeTitle: 'サイト名 - 説明',
    })
    expect(attr(html, TITLE)).toBe('サイト名 - 説明')
  })

  it('改行をまたぐ meta の content も差し替える', () => {
    expect(attr(renderPage(TEMPLATE, page(), OPTIONS), DESCRIPTION)).toBe('お酒の説明')
  })

  it('canonical と og:url をそのページの URL にする', () => {
    const html = renderPage(TEMPLATE, page({ path: 'tricks/4' }), OPTIONS)
    expect(attr(html, CANONICAL)).toBe('https://example.test/tricks/4')
    expect(attr(html, OG_URL)).toBe('https://example.test/tricks/4')
  })

  it('資産への参照と空の root はそのまま残す', () => {
    const html = renderPage(TEMPLATE, page(), OPTIONS)
    expect(html).toContain('/assets/index-abc123.js')
    expect(html).toContain('<div id="root"></div>')
  })

  it('中身の要約を root に入れ、項目のリンクは絶対 URL にする', () => {
    const html = renderPage(
      TEMPLATE,
      page({
        body: {
          heading: 'お酒 <一覧>',
          paragraphs: ['説明'],
          items: [{ text: 'ヘルモット' }, { text: 'チェック', path: 'tricks/1' }],
        },
      }),
      OPTIONS,
    )
    expect(html).toContain('<h1>お酒 &lt;一覧&gt;</h1>')
    expect(html).toContain('<li>ヘルモット</li>')
    expect(html).toContain('<a href="https://example.test/tricks/1">チェック</a>')
    expect(html).not.toContain('<div id="root"></div>')
  })

  it('ホームはサイト、ほかはパンくずの構造化データを持つ', () => {
    const data = (html: string) =>
      JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '')
    expect(data(renderPage(TEMPLATE, page({ path: '', title: undefined }), OPTIONS))).toMatchObject(
      { '@type': 'WebSite', url: 'https://example.test/' },
    )
    const crumbs = data(
      renderPage(
        TEMPLATE,
        page({
          path: 'tricks/1',
          breadcrumb: [
            { name: '酩酊トリック', path: 'tricks' },
            { name: 'a</script>b', path: 'tricks/1' },
          ],
        }),
        OPTIONS,
      ),
    )
    expect(crumbs['@type']).toBe('BreadcrumbList')
    expect(crumbs.itemListElement.map((c: { item: string }) => c.item)).toEqual([
      'https://example.test/',
      'https://example.test/tricks',
      'https://example.test/tricks/1',
    ])
    expect(crumbs.itemListElement[2].name).toBe('a</script>b')
  })

  it('文言に含まれる引用符や記号を逃がす', () => {
    const html = renderPage(TEMPLATE, page({ title: 'a "b"', description: 'a & b < c' }), OPTIONS)
    expect(html).toContain('a &quot;b&quot;')
    expect(attr(html, DESCRIPTION)).toBe('a &amp; b &lt; c')
  })
})

describe('renderNotFound', () => {
  it('索引に載せず、canonical を消す', () => {
    const html = renderNotFound(TEMPLATE)
    expect(html).toContain('<meta name="robots" content="noindex, follow" />')
    expect(html).not.toContain('rel="canonical"')
  })

  it('アプリは起動できるままにする', () => {
    expect(renderNotFound(TEMPLATE)).toContain('/assets/index-abc123.js')
  })
})
