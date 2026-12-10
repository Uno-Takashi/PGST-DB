import { describe, expect, it } from 'vitest'
import { EMPTY_MANIFEST, imageRoot, imageUrl, type ImageManifest } from './gameImages'

const manifest: ImageManifest = {
  ...EMPTY_MANIFEST,
  tricks: new Set(['1', '1-lv2', '101']),
}

describe('imageUrl', () => {
  it('Lv1 は ID そのまま、Lv2 以降は -lv<n>', () => {
    const root = imageRoot('/db/', '123')
    expect(imageUrl(manifest, root, 'tricks', 1)).toBe('/db/game/123/tricks/1.webp')
    expect(imageUrl(manifest, root, 'tricks', 1, 1)).toBe('/db/game/123/tricks/1-lv2.webp')
  })

  it('manifest にない画像は null', () => {
    expect(imageUrl(manifest, '/', 'tricks', 1, 3)).toBeNull()
    expect(imageUrl(manifest, '/', 'drinks', 10)).toBeNull()
  })
})
