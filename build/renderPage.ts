/**
 * ページごとの HTML を作る。
 *
 * **なぜ要るか。** 静的ホスティングは実体の無いパスに 404 を返す。ビルド時にページごとの
 * 実体を書き出すと 200 で返るようになり、JavaScript を実行しない収集器 (SNS のカードなど)
 * にもそのページの title / description が届く。
 *
 * 中身 (`<div id="root">`) は空のまま。描画は今までどおりブラウザに任せる。
 */
import type { PageMeta } from './pageMeta.ts'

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

/** 1 ページ分の HTML。`template` はビルド済みの index.html (資産への参照が入っている)。 */
export function renderPage(
  template: string,
  page: PageMeta,
  { siteUrl, siteName }: { siteUrl: string; siteName: string },
): string {
  const fullTitle = page.title === undefined ? siteName : `${page.title} | ${siteName}`
  const url = `${siteUrl}${page.path}`
  let html = replaceTitle(template, fullTitle)
  html = replaceMeta(html, 'name', 'description', page.description)
  html = replaceCanonical(html, url)
  html = replaceMeta(html, 'property', 'og:title', fullTitle)
  html = replaceMeta(html, 'property', 'og:description', page.description)
  html = replaceMeta(html, 'property', 'og:url', url)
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
