import { AnimatePresence, motion } from 'motion/react'
import { lazy, Suspense, useMemo } from 'react'
import { findTrickView, trickViews } from '@/application/views'
import { AppFooter } from '@/presentation/components/app/AppFooter'
import { AppHeader } from '@/presentation/components/app/AppHeader'
import { BarAmbience } from '@/presentation/components/app/BarAmbience'
import { usePageTitle } from '@/presentation/hooks/usePageTitle'
import { HomePage } from '@/presentation/pages/HomePage'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { routePath, type Route } from '@/presentation/routing/routes'
import { useRoute } from '@/presentation/routing/useRoute'

// 入口以外のページは、開いたときに取りに行く (最初に送る量を減らす)
const DrinksPage = lazy(() =>
  import('@/presentation/pages/DrinksPage').then((m) => ({ default: m.DrinksPage })),
)
const TricksPage = lazy(() =>
  import('@/presentation/pages/TricksPage').then((m) => ({ default: m.TricksPage })),
)
const TierPage = lazy(() =>
  import('@/presentation/pages/TierPage').then((m) => ({ default: m.TierPage })),
)
const FamRulesPage = lazy(() =>
  import('@/presentation/pages/FamRulesPage').then((m) => ({ default: m.FamRulesPage })),
)
const SoulsPage = lazy(() =>
  import('@/presentation/pages/SoulsPage').then((m) => ({ default: m.SoulsPage })),
)
const GuidePage = lazy(() =>
  import('@/presentation/pages/GuidePage').then((m) => ({ default: m.GuidePage })),
)
const NotFoundPage = lazy(() =>
  import('@/presentation/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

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
    // 入口のページは、サイト名だけだと何のサイトか伝わらないので、ゲームの名前を添える
    meta.title,
    route.page === 'home' ? `${t('app.title')} - ${t('app.subtitle')}` : t('app.title'),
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
            {/* 取りに行っている間は何も出さない (一瞬なので、読み込み中の表示を挟むとかえってちらつく) */}
            <Suspense fallback={null}>
              <CurrentPage route={route} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <AppFooter />
    </div>
  )
}
