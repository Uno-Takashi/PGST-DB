import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Catalog } from '@/domain/Catalog'
import { loadCatalog } from '@/infrastructure/dataset/loadCatalog'
import {
  EMPTY_MANIFEST,
  imageRoot,
  imageUrl,
  loadImageManifest,
  type ImageManifest,
} from '@/infrastructure/images/gameImages'
import { DataContext, type Data } from './DataContext'
import { useGameVersion } from './GameVersionContext'

const BASE = import.meta.env.BASE_URL

/** 選んでいるバージョンのカタログと画像を配る。 */
export function DataProvider({
  catalog: fixedCatalog,
  images: fixedImages,
  children,
}: {
  /** Storybook でカタログを固定するとき。 */
  catalog?: Catalog
  /** Storybook で画像の有無を固定するとき。 */
  images?: ImageManifest
  children: ReactNode
}) {
  const { version } = useGameVersion()
  const root = imageRoot(BASE, version.id)
  // 読み込んだ一覧は、どの置き場のものかと一緒に持つ (切り替えた直後に前のバージョンの絵を出さない)
  const [loaded, setLoaded] = useState<{ root: string; images: ImageManifest } | null>(null)
  useEffect(() => {
    if (fixedImages) return
    let cancelled = false
    void loadImageManifest(root).then((images) => !cancelled && setLoaded({ root, images }))
    return () => {
      cancelled = true
    }
  }, [fixedImages, root])

  const images = fixedImages ?? (loaded?.root === root ? loaded.images : EMPTY_MANIFEST)
  const catalog = fixedCatalog ?? loadCatalog(version.id)

  const value = useMemo<Data>(
    () => ({
      catalog,
      images,
      image: (kind, id, rank) => imageUrl(images, root, kind, id, rank),
    }),
    [catalog, images, root],
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
