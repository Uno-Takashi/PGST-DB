import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import type { Catalog } from '@/domain/Catalog'
import type { GameTerms } from '@/domain/GameTerms'
import type { ImageManifest } from '@/infrastructure/images/gameImages'
import type { Locale } from '@/infrastructure/i18n/locales'
import { DataProvider } from './DataProvider'
import { GameVersionProvider } from './GameVersionProvider'
import { I18nProvider } from './I18nProvider'

/** 全 Provider を正しい順で重ねる。main.tsx と Storybook が共有する。 */
export function AppProviders({
  catalog,
  children,
  locale,
  terms,
  images,
}: {
  /** Storybook でカタログを固定するとき。渡さなければ、選んでいるバージョンの dataset を使う。 */
  catalog?: Catalog
  children: ReactNode
  locale?: Locale
  terms?: GameTerms
  images?: ImageManifest
}) {
  return (
    // OS の「視差効果を減らす」に従い、動きを抑える
    <MotionConfig reducedMotion="user">
      <GameVersionProvider>
        <I18nProvider locale={locale} terms={terms}>
          <DataProvider catalog={catalog} images={images}>
            {children}
          </DataProvider>
        </I18nProvider>
      </GameVersionProvider>
    </MotionConfig>
  )
}
