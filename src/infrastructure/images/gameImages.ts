/**
 * ゲームから取り出した画像。著作物なのでリポジトリには入れず、
 * `pnpm sync:game` で public/game/<バージョン>/ に置く。ないときは空の枠を出す。
 *
 * そのフォルダの manifest.json にある ID の画像だけを使う (ない ID の画像を取りに行って 404 を出さない)。
 */
export type ImageKind = 'drinks' | 'tricks' | 'fam_rules'

export type ImageManifest = Readonly<Record<ImageKind, ReadonlySet<string>>>

export const EMPTY_MANIFEST: ImageManifest = {
  drinks: new Set(),
  tricks: new Set(),
  fam_rules: new Set(),
}

/** バージョンごとの画像の置き場 (末尾スラッシュ付き)。 */
export function imageRoot(base: string, version: string): string {
  return `${base}game/${version}/`
}

export async function loadImageManifest(root: string): Promise<ImageManifest> {
  try {
    const response = await fetch(`${root}manifest.json`)
    if (!response.ok) return EMPTY_MANIFEST
    const json = (await response.json()) as Partial<Record<ImageKind, Record<string, string>>>
    return {
      drinks: new Set(Object.keys(json.drinks ?? {})),
      tricks: new Set(Object.keys(json.tricks ?? {})),
      fam_rules: new Set(Object.keys(json.fam_rules ?? {})),
    }
  } catch {
    return EMPTY_MANIFEST
  }
}

/**
 * 画像の URL。なければ null。`root` は `imageRoot` で作る。
 * トリックは Lv1 が `<id>`、Lv2〜MAX が `<id>-lv<n>` (n = 2〜4)。
 */
export function imageUrl(
  manifest: ImageManifest,
  root: string,
  kind: ImageKind,
  id: number | string,
  rank = 0,
): string | null {
  const key = kind === 'tricks' && rank > 0 ? `${id}-lv${rank + 1}` : String(id)
  return manifest[kind].has(key) ? `${root}${kind}/${key}.webp` : null
}
