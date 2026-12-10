/**
 * Tier 表に並べるカードの組み立て。
 *
 * 表は 2 種類ある:
 * - `rank`: トリック 1 つにつきカード 1 枚。選んだ Lv の絵と効果を見せる。
 * - `all`: トリックの Lv ごとにカード 1 枚。同じトリックでも Lv で評価を分けられる。
 */
import { RANK_COUNT, rankLabel, type RequiredIntoxication } from '@/domain/Trick'
import type { TrickView } from './views'

export type TierMode = 'rank' | 'all'

export const TIER_MODES: readonly TierMode[] = ['rank', 'all']

export type TierCardInfo = {
  /** 表の中でカードを見分けるキー。`all` では「トリックのキー@Lv の番号」。 */
  readonly key: string
  /** 絵を引く ID。派生カードは Lv ごとに別の ID を持つ。 */
  readonly trickId: number
  /** Lv の番号 (0 始まり)。 */
  readonly rank: number
  /** Lv の表示 (1 / 2 / 3 / MAX)。 */
  readonly level: string
  readonly name: string
  /** この Lv での効果。 */
  readonly description: string
  /** この Lv での必要酔い度。派生カードにはない。 */
  readonly required: RequiredIntoxication | undefined
  readonly derived: boolean
}

/** トリックが持つ Lv の数。 */
function levelCount(view: TrickView): number {
  return view.family ? view.members.length : RANK_COUNT
}

function cardAt(view: TrickView, rank: number, key: string): TierCardInfo {
  const levels = levelCount(view)
  const member = view.family ? (view.members[rank] ?? view.trick) : view.trick
  return {
    key,
    trickId: member.id,
    rank,
    // 派生カードの Lv の数が 4 でなくても、最後が MAX になるよう引き伸ばす
    level: rankLabel(
      view.family ? Math.round((rank * (RANK_COUNT - 1)) / Math.max(levels - 1, 1)) : rank,
    ),
    name: view.name,
    description: view.descriptions[Math.min(rank, view.descriptions.length - 1)] ?? '',
    required: view.family ? undefined : view.trick.required[rank],
    derived: view.family !== undefined,
  }
}

/** `all` の表でのカードのキー。 */
export function levelKey(viewKey: string, rank: number): string {
  return `${viewKey}@${rank}`
}

/**
 * 表に並べるカード。`rank` の表では、選んだ Lv (`rank`) のカードを 1 枚ずつ。
 * `all` の表では、すべての Lv のカードを Lv の順に (`rank` は使わない)。
 */
export function tierCards(
  views: readonly TrickView[],
  mode: TierMode,
  rank: number,
): TierCardInfo[] {
  if (mode === 'rank') {
    return views.map((view) => cardAt(view, Math.min(rank, levelCount(view) - 1), view.key))
  }
  return views.flatMap((view) =>
    Array.from({ length: levelCount(view) }, (_, i) => cardAt(view, i, levelKey(view.key, i))),
  )
}
