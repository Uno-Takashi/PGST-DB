import { useCallback, useEffect, useState } from 'react'
import { TIER_MODES, type TierMode } from '@/application/tierCards'
import { decodeBoard, defaultBoard, encodeBoard, type TierBoard } from '@/application/tierList'
import { readStorage, writeStorage } from '@/infrastructure/storage'

/** 表の種類ごとに、別々に保存する (並べるカードが違うので混ぜられない)。 */
const STORAGE_KEYS: Record<TierMode, string> = {
  rank: 'pgst-db.tier',
  all: 'pgst-db.tier.all',
}
const MODE_KEY = 'pgst-db.tier.mode'
/** 共有リンクで表を運ぶクエリの名前。表の種類ごとに違う。 */
export const SHARE_PARAMS: Record<TierMode, string> = { rank: 't', all: 'ta' }

/** 最初に開く表の種類。共有リンクがあればその種類、なければ前回開いていた種類。 */
export function initialTierMode(): TierMode {
  const query = new URLSearchParams(window.location.search)
  const fromLink = TIER_MODES.find((mode) => query.has(SHARE_PARAMS[mode]))
  if (fromLink) return fromLink
  const stored = readStorage(MODE_KEY)
  return TIER_MODES.find((mode) => mode === stored) ?? 'rank'
}

export function rememberTierMode(mode: TierMode): void {
  writeStorage(MODE_KEY, mode)
}

type State = {
  readonly board: TierBoard
  /** 共有リンクから開いた表を、まだ動かしていないか。 */
  readonly shared: boolean
}

/** 共有リンクの表 → 前回保存した表 → 最初の表 の順に決める。 */
function initialState(keys: readonly string[], mode: TierMode): State {
  const param = new URLSearchParams(window.location.search).get(SHARE_PARAMS[mode])
  const fromLink = param ? decodeBoard(param, keys) : null
  if (fromLink) return { board: fromLink, shared: true }
  const stored = readStorage(STORAGE_KEYS[mode])
  const saved = stored ? decodeBoard(stored, keys) : null
  return { board: saved ?? defaultBoard(), shared: false }
}

/**
 * Tier 表の状態。動かすたびにブラウザへ保存する。
 *
 * 共有リンクから開いた表は、動かすまで保存しない (リンクを開いただけで
 * 自分の表が上書きされないように)。
 *
 * `mode` を途中で変えても読み直さない。種類を切り替えるときは、使う側で作り直す (`key`)。
 */
export function useTierBoard(keys: readonly string[], mode: TierMode) {
  const [state, setState] = useState<State>(() => initialState(keys, mode))

  // 共有リンクのクエリは読んだら消す。残すと、ほかのページへ移ってもずっと付いて回る
  useEffect(() => {
    const url = new URL(window.location.href)
    const params = Object.values(SHARE_PARAMS).filter((name) => url.searchParams.has(name))
    if (params.length === 0) return
    for (const name of params) url.searchParams.delete(name)
    window.history.replaceState(window.history.state, '', url)
  }, [])

  useEffect(() => {
    if (!state.shared) writeStorage(STORAGE_KEYS[mode], encodeBoard(state.board))
  }, [state, mode])

  const update = useCallback((change: (board: TierBoard) => TierBoard) => {
    setState((previous) => {
      const board = change(previous.board)
      return board === previous.board ? previous : { board, shared: false }
    })
  }, [])

  return { board: state.board, shared: state.shared, update }
}
