/**
 * 画面に並べるための組み立て。カタログとゲームの文言から、表示に要る形を作る。
 * React に依らない純粋な関数なので単体テストで確かめる。
 */
import type { Catalog } from '@/domain/Catalog'
import { alcoholBand, type AlcoholBand, type Drink } from '@/domain/Drink'
import { stripLevelSuffix, type GameTerms } from '@/domain/GameTerms'
import { compareSouls, isDeadlySin, type Soul } from '@/domain/Soul'
import { isDerived, isStarter, type Trick, type TrickFamily } from '@/domain/Trick'
import { matches } from './search'

export type DrinkSort = 'id' | 'alcoholDesc' | 'alcoholAsc' | 'name'

export type DrinkView = Drink & { readonly name: string; readonly band: AlcoholBand }

export function drinkViews(
  catalog: Catalog,
  terms: GameTerms,
  options: { query: string; sort: DrinkSort; special?: boolean },
): DrinkView[] {
  const views = catalog.drinks
    .map((d) => ({ ...d, name: terms.drinks[d.id] ?? `#${d.id}`, band: alcoholBand(d.alcohol) }))
    .filter((d) => options.special === undefined || d.special === options.special)
    .filter((d) => matches(options.query, [d.name]))
  const by: Record<DrinkSort, (a: DrinkView, b: DrinkView) => number> = {
    id: (a, b) => a.id - b.id,
    alcoholDesc: (a, b) => b.alcohol - a.alcohol || a.id - b.id,
    alcoholAsc: (a, b) => a.alcohol - b.alcohol || a.id - b.id,
    name: (a, b) => a.name.localeCompare(b.name),
  }
  return views.sort(by[options.sort])
}

export type TrickFilter = 'all' | 'starter' | 'unlock' | 'derived'

/**
 * 一覧に出すトリック。派生カード (Lv ごとに別 ID) は family ごとに 1 枚へ束ねる。
 * 束ねたカードの `members` に Lv1〜MAX の ID が入る。
 */
export type TrickView = {
  readonly key: string
  readonly trick: Trick
  readonly name: string
  readonly descriptions: readonly string[]
  readonly members: readonly Trick[]
  readonly family?: TrickFamily
}

export function trickViews(
  catalog: Catalog,
  terms: GameTerms,
  options: { query: string; filter: TrickFilter },
): TrickView[] {
  const views: TrickView[] = []
  const families = new Map<TrickFamily, Trick[]>()
  for (const trick of catalog.tricks) {
    if (trick.derived) {
      const list = families.get(trick.derived.family) ?? []
      list.push(trick)
      families.set(trick.derived.family, list)
      continue
    }
    views.push({
      key: String(trick.id),
      trick,
      name: terms.tricks[trick.id] ?? `#${trick.id}`,
      descriptions: terms.trickDesc[trick.id] ?? [],
      members: [trick],
    })
  }
  for (const [family, members] of families) {
    members.sort((a, b) => (a.derived?.level ?? 0) - (b.derived?.level ?? 0))
    const first = members[0]
    if (!first) continue
    views.push({
      key: family,
      trick: first,
      family,
      name: stripLevelSuffix(terms.tricks[first.id] ?? family),
      descriptions: members.map((m) => terms.trickDesc[m.id]?.[0] ?? ''),
      members,
    })
  }
  const keep: Record<TrickFilter, (v: TrickView) => boolean> = {
    all: () => true,
    starter: (v) => isStarter(v.trick),
    unlock: (v) => v.trick.unlock !== undefined,
    derived: (v) => isDerived(v.trick),
  }
  return views
    .filter(keep[options.filter])
    .filter((v) => matches(options.query, [v.name, ...v.descriptions]))
}

/** ID か family 名からトリックの表示を探す (詳細の URL 用)。 */
export function findTrickView(views: readonly TrickView[], key: string): TrickView | undefined {
  return views.find((v) => v.key === key || v.members.some((m) => String(m.id) === key))
}

export type FamRuleView = {
  readonly id: number
  readonly name: string
  readonly description: string
}

export function famRuleViews(catalog: Catalog, terms: GameTerms, query: string): FamRuleView[] {
  return catalog.famRules
    .map((f) => ({
      id: f.id,
      name: terms.fam_rules[f.id] ?? `#${f.id}`,
      description: terms.famRuleDesc[f.id] ?? '',
    }))
    .filter((f) => matches(query, [f.name, f.description]))
    .sort((a, b) => a.id - b.id)
}

export type SoulView = Soul & { readonly name: string; readonly unlockName?: string }

export type SoulGroup = {
  /** 系統 (例: greed)。 */
  readonly sin: string
  readonly deadly: boolean
  readonly souls: readonly SoulView[]
}

/** 魂を系統ごとにまとめる。七つの大罪が先。 */
export function soulGroups(catalog: Catalog, terms: GameTerms, query: string): SoulGroup[] {
  const groups = new Map<string, SoulView[]>()
  const sorted = [...catalog.souls].sort(compareSouls)
  for (const soul of sorted) {
    const view: SoulView = {
      ...soul,
      name: terms.souls[soul.id] ?? soul.id,
      ...(soul.unlocks !== undefined ? { unlockName: terms.tricks[soul.unlocks] } : {}),
    }
    if (!matches(query, [view.name, view.unlockName])) continue
    const list = groups.get(soul.sin) ?? []
    list.push(view)
    groups.set(soul.sin, list)
  }
  return [...groups.entries()]
    .map(([sin, souls]) => ({ sin, deadly: isDeadlySin(sin), souls }))
    .sort((a, b) => Number(b.deadly) - Number(a.deadly) || a.sin.localeCompare(b.sin))
}
