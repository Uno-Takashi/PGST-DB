/**
 * サイトが持つページの一覧と、ページごとの検索向けの情報。
 *
 * **ビルド時にだけ使う。** 配信するバンドルには入らない。
 * `sitemap.xml` と、ページごとの HTML (vite.config.ts の `prerenderPages`) の両方が
 * ここを見る。URL の形 (`routes.ts`) と文言 (`ja.ts`) は画面と同じものを読む。
 */
import fs from 'node:fs'
import path from 'node:path'
import { parse as parseYaml } from 'yaml'
import { ja } from '../src/infrastructure/i18n/messages/ja.ts'
import { PAGE_PATHS, PAGES, type Page } from '../src/presentation/routing/routes.ts'

export interface PageMeta {
  /** 公開 URL の、サイトの入口からの相対パス (先頭スラッシュなし)。ホームは ''。 */
  readonly path: string
  /** ページ固有の見出し。省略するとサイト名だけになる (ホーム)。 */
  readonly title?: string
  readonly description: string
}

/** トリックの詳細ページを作るのに要るところだけ。 */
export interface TrickSummary {
  /** URL に使うキー。トリックの ID か、派生カードの family。 */
  readonly key: string
  readonly name: string
  readonly description: string
}

interface RawTrick {
  id: number
  derived?: { family: string; level: number }
}

interface RawTerms {
  tricks: Record<string, string>
  trickDesc: Record<string, string[]>
}

/** 「悪魔の肝臓 Lv. 1」の Lv を外す (画面の `stripLevelSuffix` と同じ規則)。 */
function stripLevel(name: string): string {
  return name.replace(/\s*Lv\.?\s*(\d+|MAX)\s*$/i, '').trim()
}

/**
 * dataset からトリックの一覧を読む。派生カードは family ごとに 1 ページにまとめる
 * (画面の一覧と同じ束ね方)。名前は日本語の文言から引く。
 */
export function readTricks(datasetDir: string): TrickSummary[] {
  const tricks = parseYaml(
    fs.readFileSync(path.join(datasetDir, 'tricks.yaml'), 'utf8'),
  ) as RawTrick[]
  const terms = JSON.parse(
    fs.readFileSync(path.join(datasetDir, 'terms', 'ja.json'), 'utf8'),
  ) as RawTerms
  const seen = new Set<string>()
  const result: TrickSummary[] = []
  for (const trick of [...tricks].sort(
    (a, b) => (a.derived?.level ?? 0) - (b.derived?.level ?? 0) || a.id - b.id,
  )) {
    const key = trick.derived?.family ?? String(trick.id)
    if (seen.has(key)) continue
    seen.add(key)
    result.push({
      key,
      name: stripLevel(terms.tricks[trick.id] ?? key),
      description: terms.trickDesc[trick.id]?.[0] ?? ja['tricks.lead'],
    })
  }
  return result
}

const PAGE_TEXT: Record<Exclude<Page, 'home'>, { title: string; description: string }> = {
  drinks: { title: ja['drinks.title'], description: ja['drinks.lead'] },
  tricks: { title: ja['tricks.title'], description: ja['tricks.lead'] },
  tier: { title: ja['tier.title'], description: ja['tier.lead'] },
  famRules: { title: ja['famRules.title'], description: ja['famRules.lead'] },
  souls: { title: ja['souls.title'], description: ja['souls.lead'] },
  guide: { title: ja['guide.title'], description: ja['guide.lead'] },
}

/** サイトの全ページ。sitemap の並び順でもある。 */
export function sitePages(tricks: readonly TrickSummary[]): PageMeta[] {
  return PAGES.flatMap((page): PageMeta[] => {
    if (page === 'home') return [{ path: '', description: ja['app.description'] }]
    const self = { path: PAGE_PATHS[page], ...PAGE_TEXT[page] }
    if (page !== 'tricks') return [self]
    return [
      self,
      ...tricks.map((trick) => ({
        path: `${PAGE_PATHS.tricks}/${trick.key}`,
        title: `${trick.name} - ${ja['tricks.title']}`,
        description: trick.description,
      })),
    ]
  })
}
