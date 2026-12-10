import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { findTrickView, trickViews } from '@/application/views'
import { AppFooter } from '@/presentation/components/app/AppFooter'
import { AppHeader } from '@/presentation/components/app/AppHeader'
import { BarAmbience } from '@/presentation/components/app/BarAmbience'
import { usePageTitle } from '@/presentation/hooks/usePageTitle'
import { DrinksPage } from '@/presentation/pages/DrinksPage'
import { FamRulesPage } from '@/presentation/pages/FamRulesPage'
import { GuidePage } from '@/presentation/pages/GuidePage'
import { HomePage } from '@/presentation/pages/HomePage'
import { NotFoundPage } from '@/presentation/pages/NotFoundPage'
import { SoulsPage } from '@/presentation/pages/SoulsPage'
import { TierPage } from '@/presentation/pages/TierPage'
import { TricksPage } from '@/presentation/pages/TricksPage'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import type { Route } from '@/presentation/routing/routes'
import { useRoute } from '@/presentation/routing/useRoute'

function CurrentPage({ route }: { route: Route }) {
  switch (route.page) {
    case 'home':
      return <HomePage />
    case 'drinks':
      return <DrinksPage />
    case 'tricks':
      return <TricksPage detailKey={route.trick} />
    case 'tier':
      return <TierPage />
    case 'famRules':
      return <FamRulesPage />
    case 'souls':
      return <SoulsPage />
    case 'guide':
      return <GuidePage />
    case 'notFound':
      return <NotFoundPage />
  }
}

/** いまのページの見出し (タブに出す)。ホームはサイト名だけにする。 */
function useRouteTitle(route: Route): string | undefined {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  return useMemo(() => {
    switch (route.page) {
      case 'home':
        return undefined
      case 'drinks':
        return t('drinks.title')
      case 'tricks': {
        const list = game('drunkenDeception', 'tricks.title')
        if (route.trick === undefined) return list
        const views = trickViews(catalog, terms, { query: '', filter: 'all' })
        const name = findTrickView(views, route.trick)?.name
        return name === undefined ? list : `${name} - ${list}`
      }
      case 'tier':
        return t('tier.title')
      case 'famRules':
        return game('femmeDeception', 'famRules.title')
      case 'souls':
        return game('souls', 'souls.title')
      case 'guide':
        return t('guide.title')
      case 'notFound':
        return t('notFound.title')
    }
  }, [route, t, game, terms, catalog])
}

/** 画面の外枠。ヘッダーと脚注でページを挟み、ページが変わるときは前のページが消えてから次が出る。 */
export function App() {
  const { t } = useI18n()
  const { route } = useRoute()
  usePageTitle(useRouteTitle(route), t('app.title'))

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-gold px-4 py-2 font-bold text-bar-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('nav.skip')}
      </a>
      <BarAmbience />
      <AppHeader page={route.page} />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={route.page}
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <CurrentPage route={route} />
          </motion.div>
        </AnimatePresence>
      </main>
      <AppFooter />
    </div>
  )
}
