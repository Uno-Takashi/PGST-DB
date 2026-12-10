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

/** ゲームの名前。検索する人はこの名前と一緒に探すので、説明文に入れる。 */
export const GAME_NAME = 'PUKEY GODDESS SHOT TRICK'

/**
 * JavaScript を実行しない収集器に見せる、ページの中身の要約。
 * `<div id="root">` の中に置き、アプリが起動すると画面に置き換わる。
 */
export interface PageBody {
  readonly heading: string
  readonly paragraphs: readonly string[]
  /** 箇条書き。`path` があればそのページへのリンクにする (サイトの入口からの相対パス)。 */
  readonly items: readonly { readonly text: string; readonly path?: string }[]
}

export interface PageMeta {
  /** 公開 URL の、サイトの入口からの相対パス (先頭スラッシュなし)。ホームは ''。 */
  readonly path: string
  /** ページ固有の見出し。省略するとサイト名だけになる (ホーム)。 */
  readonly title?: string
  readonly description: string
  readonly body?: PageBody
  /** パンくず (ホームの次から、このページまで)。構造化データにする。 */
  readonly breadcrumb?: readonly { readonly name: string; readonly path: string }[]
}

/** トリックの詳細ページを作るのに要るところだけ。 */
export interface TrickSummary {
  /** URL に使うキー。トリックの ID か、派生カードの family。 */
  readonly key: string
  readonly name: string
  /** Lv1 の効果 (なければ一覧の説明)。 */
  readonly description: string
  /** Lv ごとの効果と必要酔い度。 */
  readonly levels: readonly {
    readonly level: string
    readonly effect: string
    readonly required?: string
  }[]
}

/** 一覧ページに並べる項目の名前 (と、あれば添える一言)。 */
export interface DatasetSummary {
  readonly drinks: readonly { readonly name: string; readonly alcohol: number }[]
  readonly famRules: readonly { readonly name: string; readonly description: string }[]
  readonly souls: readonly string[]
}

type RawRequired = number | string | null

interface RawTrick {
  id: number
  required?: RawRequired[]
  derived?: { family: string; level: number }
}

interface RawTerms {
  drinks: Record<string, string>
  tricks: Record<string, string>
  trickDesc: Record<string, string[]>
  fam_rules: Record<string, string>
  famRuleDesc: Record<string, string>
  souls: Record<string, string>
}

const LEVELS = ['1', '2', '3', 'MAX']

/** 「悪魔の肝臓 Lv. 1」の Lv を外す (画面の `stripLevelSuffix` と同じ規則)。 */
function stripLevel(name: string): string {
  return name.replace(/\s*Lv\.?\s*(\d+|MAX)\s*$/i, '').trim()
}

/** 必要酔い度を文字にする ("max-1" は「上限 − 1」)。 */
function formatRequired(value: RawRequired | undefined): string | undefined {
  if (value === null || value === undefined) return undefined
  if (typeof value === 'number') return String(value)
  const minus = /^max-(\d+)$/.exec(value)?.[1]
  return minus === undefined ? undefined : ja['tricks.maxMinus'].replace('{n}', minus)
}

function readYaml<T>(datasetDir: string, file: string): T {
  return parseYaml(fs.readFileSync(path.join(datasetDir, file), 'utf8')) as T
}

function readTerms(datasetDir: string): RawTerms {
  return JSON.parse(fs.readFileSync(path.join(datasetDir, 'terms', 'ja.json'), 'utf8')) as RawTerms
}

/** 最新のバージョンのデータのフォルダ (dataset/<ID>)。検索向けのページは最新のデータで作る。 */
export function latestDatasetDir(datasetDir: string): string {
  const versions = JSON.parse(fs.readFileSync(path.join(datasetDir, 'versions.json'), 'utf8')) as {
    id: string
    buildId: string
    updated: string
  }[]
  // 画面の `sortVersions` と同じ並べ方
  const latest = [...versions].sort(
    (a, b) => b.updated.localeCompare(a.updated) || Number(b.buildId) - Number(a.buildId),
  )[0]
  if (!latest) throw new Error('dataset/versions.json にバージョンがありません')
  return path.join(datasetDir, latest.id)
}

/**
 * dataset/<バージョン> からトリックの一覧を読む。派生カードは family ごとに 1 ページにまとめる
 * (画面の一覧と同じ束ね方)。名前は日本語の文言から引く。
 */
export function readTricks(datasetDir: string): TrickSummary[] {
  const tricks = readYaml<RawTrick[]>(datasetDir, 'tricks.yaml')
  const terms = readTerms(datasetDir)
  const sorted = [...tricks].sort(
    (x, y) => (x.derived?.level ?? 0) - (y.derived?.level ?? 0) || x.id - y.id,
  )
  const seen = new Set<string>()
  const result: TrickSummary[] = []
  for (const trick of sorted) {
    const key = trick.derived?.family ?? String(trick.id)
    if (seen.has(key)) continue
    seen.add(key)
    // 派生カードは Lv ごとに別の ID。ふつうのカードは 1 つの ID が Lv ごとの効果を持つ
    const levels = trick.derived
      ? sorted
          .filter((t) => t.derived?.family === key)
          .map((t, i) => ({
            level: LEVELS[i] ?? String(i + 1),
            effect: terms.trickDesc[t.id]?.[0] ?? '',
          }))
      : (terms.trickDesc[trick.id] ?? []).map((effect, i) => {
          const required = formatRequired(trick.required?.[i])
          return {
            level: LEVELS[i] ?? String(i + 1),
            effect,
            ...(required === undefined ? {} : { required }),
          }
        })
    result.push({
      key,
      name: stripLevel(terms.tricks[trick.id] ?? key),
      description: terms.trickDesc[trick.id]?.[0] ?? ja['tricks.lead'],
      levels: levels.filter((l) => l.effect !== ''),
    })
  }
  return result
}

/** dataset/<バージョン> から、一覧ページに並べる名前を読む。 */
export function readSummary(datasetDir: string): DatasetSummary {
  const terms = readTerms(datasetDir)
  const named = <T extends { id: number | string }>(rows: T[], names: Record<string, string>) =>
    rows.flatMap((row) => {
      const name = names[row.id]
      return name === undefined ? [] : [{ row, name }]
    })
  return {
    drinks: named(
      readYaml<{ id: number; alcohol: number }[]>(datasetDir, 'drinks.yaml'),
      terms.drinks,
    ).map(({ row, name }) => ({ name, alcohol: row.alcohol })),
    famRules: named(readYaml<{ id: number }[]>(datasetDir, 'fam-rules.yaml'), terms.fam_rules).map(
      ({ row, name }) => ({ name, description: terms.famRuleDesc[row.id] ?? '' }),
    ),
    souls: named(readYaml<{ id: string }[]>(datasetDir, 'souls.yaml'), terms.souls).map(
      ({ name }) => name,
    ),
  }
}

/** 検索結果に出る説明文は長いと切られるので、収まる長さにする。 */
function clip(text: string, max = 160): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`
}

/** 名前を「、」でつないだ一文。 */
function listing(label: string, names: readonly string[]): string {
  return `${label} ${names.length} 種: ${names.join('、')}。`
}

const PAGE_TEXT: Record<Exclude<Page, 'home'>, { title: string; description: string }> = {
  drinks: { title: ja['drinks.title'], description: ja['drinks.lead'] },
  tricks: { title: ja['tricks.title'], description: ja['tricks.lead'] },
  tier: { title: ja['tier.title'], description: ja['tier.lead'] },
  famRules: { title: ja['famRules.title'], description: ja['famRules.lead'] },
  souls: { title: ja['souls.title'], description: ja['souls.lead'] },
  guide: { title: ja['guide.title'], description: ja['guide.lead'] },
}

function trickPage(trick: TrickSummary): PageMeta {
  const required = trick.levels
    .filter((l) => l.required !== undefined)
    .map((l) => `Lv${l.level} ${l.required}`)
    .join(' / ')
  const kind = ja['tricks.title']
  return {
    path: `${PAGE_PATHS.tricks}/${trick.key}`,
    title: `${trick.name} - ${kind}`,
    description: clip(
      `${GAME_NAME} の${kind}「${trick.name}」の効果: ${trick.description}` +
        (required === '' ? '' : ` ${ja['tricks.required']}: ${required}。`),
    ),
    body: {
      heading: `${trick.name} (${GAME_NAME} の${kind})`,
      paragraphs: required === '' ? [] : [`${ja['tricks.required']}: ${required}`],
      items: trick.levels.map((l) => ({ text: `Lv ${l.level}: ${l.effect}` })),
    },
    breadcrumb: [
      { name: kind, path: PAGE_PATHS.tricks },
      { name: trick.name, path: `${PAGE_PATHS.tricks}/${trick.key}` },
    ],
  }
}

/** 一覧ページの、収集器向けの中身。 */
function listBody(
  page: Exclude<Page, 'home'>,
  tricks: readonly TrickSummary[],
  summary: DatasetSummary,
): { extra: string; items: PageBody['items'] } {
  switch (page) {
    case 'drinks':
      return {
        extra: listing(
          ja['drinks.title'],
          summary.drinks.map((d) => d.name),
        ),
        items: summary.drinks.map((d) => ({
          text: `${d.name} (${ja['drinks.alcohol']} ${d.alcohol})`,
        })),
      }
    case 'tricks':
    case 'tier':
      return {
        extra: listing(
          ja['tricks.title'],
          tricks.map((t) => t.name),
        ),
        items: tricks.map((t) => ({
          text: page === 'tricks' ? `${t.name}: ${t.description}` : t.name,
          path: `${PAGE_PATHS.tricks}/${t.key}`,
        })),
      }
    case 'famRules':
      return {
        extra: listing(
          ja['famRules.title'],
          summary.famRules.map((f) => f.name),
        ),
        items: summary.famRules.map((f) => ({
          text: f.description === '' ? f.name : `${f.name}: ${f.description}`,
        })),
      }
    case 'souls':
      return {
        extra: listing(ja['souls.title'], summary.souls),
        items: summary.souls.map((name) => ({ text: name })),
      }
    case 'guide':
      return { extra: '', items: [] }
  }
}

/** サイトの全ページ。sitemap の並び順でもある。 */
export function sitePages(tricks: readonly TrickSummary[], summary: DatasetSummary): PageMeta[] {
  return PAGES.flatMap((page): PageMeta[] => {
    if (page === 'home') {
      return [
        {
          path: '',
          description: ja['app.description'],
          body: {
            heading: `${ja['app.title']} - ${ja['app.subtitle']}`,
            paragraphs: [ja['app.description']],
            items: PAGES.filter((p) => p !== 'home').map((p) => ({
              text: PAGE_TEXT[p].title,
              path: PAGE_PATHS[p],
            })),
          },
        },
      ]
    }
    const text = PAGE_TEXT[page]
    const { extra, items } = listBody(page, tricks, summary)
    const self: PageMeta = {
      path: PAGE_PATHS[page],
      title: text.title,
      description: clip(
        `${GAME_NAME} の${text.title}。${text.description}${extra === '' ? '' : ` ${extra}`}`,
      ),
      body: {
        heading: `${text.title} (${GAME_NAME})`,
        paragraphs: [text.description],
        items,
      },
      breadcrumb: [{ name: text.title, path: PAGE_PATHS[page] }],
    }
    return page === 'tricks' ? [self, ...tricks.map(trickPage)] : [self]
  })
}
