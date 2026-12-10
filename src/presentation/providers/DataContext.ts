import { createContext, useContext } from 'react'
import type { Catalog } from '@/domain/Catalog'
import type { ImageKind, ImageManifest } from '@/infrastructure/images/gameImages'

export type Data = {
  readonly catalog: Catalog
  readonly images: ImageManifest
  /** 画像の URL。なければ null。 */
  readonly image: (kind: ImageKind, id: number | string, rank?: number) => string | null
}

export const DataContext = createContext<Data | null>(null)

export function useData(): Data {
  const value = useContext(DataContext)
  if (!value) throw new Error('DataProvider の内側で使ってください')
  return value
}
