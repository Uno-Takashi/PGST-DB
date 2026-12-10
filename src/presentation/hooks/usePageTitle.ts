import { useEffect } from 'react'

function setContent(selector: string, value: string) {
  document.head.querySelector(selector)?.setAttribute('content', value)
}

/**
 * ブラウザのタブの見出しと、head の説明文・URL。ビルド時に書き出す HTML (build/pageMeta.ts) と
 * 同じ形にする。ページを移っても head が最初に開いたページのままにならないように、
 * 移るたびに書き換える (JavaScript を実行する検索エンジンは、書き換えた後を読む)。
 */
export function usePageTitle(
  title: string | undefined,
  siteName: string,
  /** 説明文と、そのページの正規の URL。見つからないページでは渡さない。 */
  meta?: { readonly description: string; readonly url: string },
) {
  const description = meta?.description
  const url = meta?.url
  useEffect(() => {
    const fullTitle = title === undefined ? siteName : `${title} | ${siteName}`
    document.title = fullTitle
    setContent('meta[property="og:title"]', fullTitle)
    setContent('meta[name="twitter:title"]', fullTitle)
    if (description !== undefined) {
      setContent('meta[name="description"]', description)
      setContent('meta[property="og:description"]', description)
      setContent('meta[name="twitter:description"]', description)
    }
    if (url !== undefined) {
      document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
      setContent('meta[property="og:url"]', url)
    }
  }, [title, siteName, description, url])
}
