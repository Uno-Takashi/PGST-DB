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
import { routePath, type Route } from '@/presentation/routing/routes'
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

/** いまのページの見出し (タブに出す) と説明文。ホームの見出しはサイト名だけにする。 */
function useRouteMeta(route: Route): { title: string | undefined; description: string } {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  return useMemo(() => {
    switch (route.page) {
      case 'home':
        return { title: undefined, description: t('app.description') }
      case 'drinks':
        return { title: t('drinks.title'), description: t('drinks.lead') }
      case 'tricks': {
        const list = game('drunkenDeception', 'tricks.title')
        if (route.trick === undefined) return { title: list, description: t('tricks.lead') }
        const views = trickViews(catalog, terms, { query: '', filter: 'all' })
        const view = findTrickView(views, route.trick)
        return view === undefined
          ? { title: list, description: t('tricks.lead') }
          : {
              title: `${view.name} - ${list}`,
              description: view.descriptions[0] || t('tricks.lead'),
            }
      }
      case 'tier':
        return { title: t('tier.title'), description: t('tier.lead') }
      case 'famRules':
        return { title: game('femmeDeception', 'famRules.title'), description: t('famRules.lead') }
      case 'souls':
        return { title: game('souls', 'souls.title'), description: t('souls.lead') }
      case 'guide':
        return { title: t('guide.title'), description: t('guide.lead') }
      case 'notFound':
        return { title: t('notFound.title'), description: t('app.description') }
    }
  }, [route, t, game, terms, catalog])
}

/** 画面の外枠。ヘッダーと脚注でページを挟み、ページが変わるときは前のページが消えてから次が出る。 */
export function App() {
  const { t } = useI18n()
  const { route } = useRoute()
  const meta = useRouteMeta(route)
  usePageTitle(
    meta.title,
    t('app.title'),
    route.page === 'notFound'
      ? undefined
      : {
          description: meta.description,
          url: `${import.meta.env.VITE_SITE_URL}${routePath(route)}`,
        },
  )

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
