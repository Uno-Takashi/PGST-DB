import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { pickVersion } from '@/domain/GameVersion'
import { GAME_VERSIONS } from '@/infrastructure/dataset/versions'
import { readStorage, writeStorage } from '@/infrastructure/storage'
import { GameVersionContext, type GameVersionState } from './GameVersionContext'

const STORAGE_KEY = 'pgst-db.version'
const QUERY = 'v'

/** ?v= → 前回選んだバージョン → 最新 の順に決める。なくなったバージョンなら最新になる。 */
function initialVersion(): string {
  const fromQuery = new URLSearchParams(window.location.search).get(QUERY)
  return pickVersion(GAME_VERSIONS, fromQuery ?? readStorage(STORAGE_KEY)).id
}

/** サイト全体で見るゲームのバージョン。データ・文言・画像がこれに従う。 */
export function GameVersionProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState(initialVersion)

  const setVersion = useCallback((next: string) => {
    const version = pickVersion(GAME_VERSIONS, next)
    setId(version.id)
    writeStorage(STORAGE_KEY, version.id)
    // URL で指定して開いていたら、そちらも合わせる (読み込み直すと戻ってしまうので)
    const url = new URL(window.location.href)
    if (url.searchParams.has(QUERY)) {
      url.searchParams.set(QUERY, version.id)
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  const value = useMemo<GameVersionState>(
    () => ({ version: pickVersion(GAME_VERSIONS, id), versions: GAME_VERSIONS, setVersion }),
    [id, setVersion],
  )
  return <GameVersionContext.Provider value={value}>{children}</GameVersionContext.Provider>
}
