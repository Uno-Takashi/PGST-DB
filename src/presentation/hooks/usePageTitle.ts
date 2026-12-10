import { useEffect } from 'react'

/** ブラウザのタブの見出し。ビルド時に書き出す HTML (build/pageMeta.ts) と同じ形にする。 */
export function usePageTitle(title: string | undefined, siteName: string) {
  useEffect(() => {
    document.title = title === undefined ? siteName : `${title} | ${siteName}`
  }, [title, siteName])
}
