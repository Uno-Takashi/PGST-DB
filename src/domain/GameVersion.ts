/**
 * データを取り出したときのゲームのバージョン。
 *
 * ゲームの更新で数値や文言が変わるので、取り出すたびに 1 つ足して残す。
 * サイト全体 (データ・文言・画像) を、選んだバージョンのものに切り替えられる。
 */
export type GameVersion = {
  /** dataset/<id>/ と public/game/<id>/ のフォルダ名。Steam のビルド ID を使う。 */
  readonly id: string
  /** 画面に出す名前。 */
  readonly label: string
  /** Steam のビルド ID (ゲームを更新するたびに変わる)。 */
  readonly buildId: string
  /** そのビルドが配信された日 (YYYY-MM-DD)。 */
  readonly updated: string
}

/** 配信日の新しい順に並べる (同じ日ならビルド ID の大きい順)。 */
export function sortVersions(versions: readonly GameVersion[]): GameVersion[] {
  return [...versions].sort(
    (a, b) => b.updated.localeCompare(a.updated) || Number(b.buildId) - Number(a.buildId),
  )
}

/** ID からバージョンを引く。知らない ID なら最新 (先頭) を返す。 */
export function pickVersion(
  versions: readonly GameVersion[],
  id: string | null | undefined,
): GameVersion {
  const found = versions.find((v) => v.id === id) ?? versions[0]
  if (!found) throw new Error('バージョンが 1 つもありません')
  return found
}
