/**
 * サイトのページの形。画面 (`useRoute`) とビルド時の書き出し (build/) の両方が使うので、
 * **このファイルは何も import しない。**
 *
 *   <base>                ホーム
 *   <base>drinks          お酒
 *   <base>tricks          酩酊トリック
 *   <base>tricks/<key>    酩酊トリックの詳細 (一覧の上に重ねて開く)
 *   <base>tier            酩酊トリックの Tier 表
 *   <base>fam-tricks      ファムトリック
 *   <base>souls           魂
 *   <base>guide           遊び方
 */
export const PAGES = ['home', 'drinks', 'tricks', 'famRules', 'souls', 'tier', 'guide'] as const
export type Page = (typeof PAGES)[number]

export const PAGE_PATHS: Record<Page, string> = {
  home: '',
  drinks: 'drinks',
  tricks: 'tricks',
  tier: 'tier',
  famRules: 'fam-tricks',
  souls: 'souls',
  guide: 'guide',
}

export type Route =
  | { readonly page: Page; readonly trick?: undefined }
  | { readonly page: 'tricks'; readonly trick: string }
  | { readonly page: 'notFound'; readonly trick?: undefined }

/** base を取り除いたパス (先頭・末尾のスラッシュなし) を現在地に直す。 */
export function parseRoute(path: string): Route {
  const [head = '', tail, ...rest] = path.split('/')
  const page = PAGES.find((p) => PAGE_PATHS[p] === head)
  if (page === undefined || rest.length > 0) return { page: 'notFound' }
  if (tail !== undefined && tail !== '') {
    return page === 'tricks' ? { page: 'tricks', trick: tail } : { page: 'notFound' }
  }
  return { page }
}

export function routePath(route: Route): string {
  if (route.page === 'notFound') return ''
  if (route.trick !== undefined) return `${PAGE_PATHS.tricks}/${route.trick}`
  return PAGE_PATHS[route.page]
}
