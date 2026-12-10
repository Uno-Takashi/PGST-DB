/** データを持っているゲームのバージョンの一覧 (dataset/versions.json)。新しい順。 */
import raw from '../../../dataset/versions.json'
import { pickVersion, sortVersions, type GameVersion } from '@/domain/GameVersion'

export const GAME_VERSIONS: readonly GameVersion[] = sortVersions(raw)

export const LATEST_VERSION: GameVersion = pickVersion(GAME_VERSIONS, null)
