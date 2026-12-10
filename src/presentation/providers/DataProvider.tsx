import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Catalog } from '@/domain/Catalog'
import {
  EMPTY_MANIFEST,
  imageUrl,
  loadImageManifest,
  type ImageManifest,
} from '@/infrastructure/images/gameImages'
import { DataContext, type Data } from './DataContext'

const BASE = import.meta.env.BASE_URL

export function DataProvider({
  catalog,
  images: fixedImages,
  children,
}: {
  catalog: Catalog
  /** Storybook で画像の有無を固定するとき。 */
  images?: ImageManifest
  children: ReactNode
}) {
  const [images, setImages] = useState<ImageManifest>(fixedImages ?? EMPTY_MANIFEST)
  useEffect(() => {
    if (fixedImages) return
    let cancelled = false
    void loadImageManifest(BASE).then((m) => !cancelled && setImages(m))
    return () => {
      cancelled = true
    }
  }, [fixedImages])

  const value = useMemo<Data>(
    () => ({
      catalog,
      images,
      image: (kind, id, rank) => imageUrl(images, BASE, kind, id, rank),
    }),
    [catalog, images],
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
