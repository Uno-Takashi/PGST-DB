import { useCallback, useEffect, useState } from 'react'
import { decodeBoard, defaultBoard, encodeBoard, type TierBoard } from '@/application/tierList'
import { readStorage, writeStorage } from '@/infrastructure/storage'

const STORAGE_KEY = 'pgst-db.tier'
/** 共有リンクで表を運ぶクエリの名前。 */
export const SHARE_PARAM = 't'

type State = {
  readonly board: TierBoard
  /** 共有リンクから開いた表を、まだ動かしていないか。 */
  readonly shared: boolean
}

/** 共有リンクの表 → 前回保存した表 → 最初の表 の順に決める。 */
function initialState(keys: readonly string[]): State {
  const param = new URLSearchParams(window.location.search).get(SHARE_PARAM)
  const fromLink = param ? decodeBoard(param, keys) : null
  if (fromLink) return { board: fromLink, shared: true }
  const stored = readStorage(STORAGE_KEY)
  const saved = stored ? decodeBoard(stored, keys) : null
  return { board: saved ?? defaultBoard(), shared: false }
}

/**
 * Tier 表の状態。動かすたびにブラウザへ保存する。
 *
 * 共有リンクから開いた表は、動かすまで保存しない (リンクを開いただけで
 * 自分の表が上書きされないように)。
 */
export function useTierBoard(keys: readonly string[]) {
  const [state, setState] = useState<State>(() => initialState(keys))

  // 共有リンクのクエリは読んだら消す。残すと、ほかのページへ移ってもずっと付いて回る
  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has(SHARE_PARAM)) return
    url.searchParams.delete(SHARE_PARAM)
    window.history.replaceState(window.history.state, '', url)
  }, [])

  useEffect(() => {
    if (!state.shared) writeStorage(STORAGE_KEY, encodeBoard(state.board))
  }, [state])

  const update = useCallback((change: (board: TierBoard) => TierBoard) => {
    setState((previous) => {
      const board = change(previous.board)
      return board === previous.board ? previous : { board, shared: false }
    })
  }, [])

  return { board: state.board, shared: state.shared, update }
}
