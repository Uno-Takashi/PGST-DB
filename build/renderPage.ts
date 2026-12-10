/**
 * ページごとの HTML を作る。
 *
 * **なぜ要るか。** 静的ホスティングは実体の無いパスに 404 を返す。ビルド時にページごとの
 * 実体を書き出すと 200 で返るようになり、JavaScript を実行しない収集器 (SNS のカードなど)
 * にもそのページの title / description が届く。
 *
 * `<div id="root">` には、そのページの中身の要約 (見出し・説明・項目の一覧) を入れておく。
 * JavaScript を実行しない収集器にも中身が届き、アプリが起動すると画面に置き換わる。
 * あわせて、検索エンジン向けの構造化データ (JSON-LD) を head に入れる。
 */
import type { PageBody, PageMeta } from './pageMeta.ts'

/** 属性値や本文に置く文字列を安全にする。 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function replaceTitle(html: string, title: string): string {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
}

/**
 * `<meta name="..." content="...">` の content を差し替える。
 * 属性の並びは整形の結果に左右されるので、名前を先に見つけてからその要素の中だけを書き換える。
 */
function replaceMeta(html: string, attribute: 'name' | 'property', key: string, value: string) {
  const pattern = new RegExp(`(<meta\\s+[^>]*${attribute}="${key}"[^>]*>)`)
  return html.replace(pattern, (tag) =>
    tag.replace(/content="[^"]*"/, `content="${escapeHtml(value)}"`),
  )
}

function replaceCanonical(html: string, url: string): string {
  return html.replace(/(<link\s+[^>]*rel="canonical"[^>]*>)/, (tag) =>
    tag.replace(/href="[^"]*"/, `href="${escapeHtml(url)}"`),
  )
}

/** 収集器向けの中身。アプリが起動するまでの一瞬だけ見えるので、読める程度に体裁を付ける。 */
function renderBody(body: PageBody, siteUrl: string): string {
  const items = body.items
    .map((item) => {
      const text = escapeHtml(item.text)
      return item.path === undefined
        ? `<li>${text}</li>`
        : `<li><a href="${escapeHtml(`${siteUrl}${item.path}`)}">${text}</a></li>`
    })
    .join('')
  return (
    `<main style="max-width:48rem;margin:2rem auto;padding:0 1rem;line-height:1.7">` +
    `<h1>${escapeHtml(body.heading)}</h1>` +
    body.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('') +
    (items === '' ? '' : `<ul>${items}</ul>`) +
    `</main>`
  )
}

/** 構造化データ。ホームはサイトそのもの、ほかはパンくずを伝える。 */
function jsonLd(page: PageMeta, url: string, siteUrl: string, siteName: string): string {
  const data =
    page.breadcrumb === undefined
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteName,
          url,
          description: page.description,
          inLanguage: 'ja',
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [{ name: siteName, path: '' }, ...page.breadcrumb].map((crumb, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: crumb.name,
            item: `${siteUrl}${crumb.path}`,
          })),
        }
  // script の中身は HTML として解釈されないが、「</script」だけは閉じてしまうので逃がす
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return `<script type="application/ld+json">${json}</script>`
}

/** 1 ページ分の HTML。`template` はビルド済みの index.html (資産への参照が入っている)。 */
export function renderPage(
  template: string,
  page: PageMeta,
  {
    siteUrl,
    siteName,
    homeTitle = siteName,
  }: {
    siteUrl: string
    siteName: string
    /** 見出しを持たないページ (入口) の title。省略するとサイト名だけ。 */
    homeTitle?: string
  },
): string {
  const fullTitle = page.title === undefined ? homeTitle : `${page.title} | ${siteName}`
  const url = `${siteUrl}${page.path}`
  let html = replaceTitle(template, fullTitle)
  html = replaceMeta(html, 'name', 'description', page.description)
  html = replaceCanonical(html, url)
  html = replaceMeta(html, 'property', 'og:title', fullTitle)
  html = replaceMeta(html, 'property', 'og:description', page.description)
  html = replaceMeta(html, 'property', 'og:url', url)
  html = replaceMeta(html, 'name', 'twitter:title', fullTitle)
  html = replaceMeta(html, 'name', 'twitter:description', page.description)
  html = html.replace('</head>', `  ${jsonLd(page, url, siteUrl, siteName)}\n  </head>`)
  if (page.body) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${renderBody(page.body, siteUrl)}</div>`,
    )
  }
  return html
}

/**
 * 見つからなかったときの HTML。検索結果に載せず、canonical も消す
 * (残すと、打ち間違いの URL がホームの別名として扱われかねない)。
 * アプリは起動できるままにして、来た人がそのままサイトを使えるようにする。
 */
export function renderNotFound(template: string): string {
  const html = replaceTitle(template, '404').replace(
    '</title>',
    '</title>\n    <meta name="robots" content="noindex, follow" />',
  )
  return html.replace(/\s*<link\s+[^>]*rel="canonical"[^>]*>/, '')
}
