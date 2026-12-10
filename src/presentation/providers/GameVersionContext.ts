import { createContext, useContext } from 'react'
import type { GameVersion } from '@/domain/GameVersion'

export type GameVersionState = {
  /** いま見ているバージョン。 */
  readonly version: GameVersion
  /** 選べるバージョン (新しい順)。 */
  readonly versions: readonly GameVersion[]
  readonly setVersion: (id: string) => void
}

export const GameVersionContext = createContext<GameVersionState | null>(null)

export function useGameVersion(): GameVersionState {
  const value = useContext(GameVersionContext)
  if (!value) throw new Error('GameVersionProvider の内側で使ってください')
  return value
}
