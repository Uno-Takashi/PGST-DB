import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'
import { LuMenu, LuX } from 'react-icons/lu'
import { useI18n } from '@/presentation/providers/I18nContext'
import type { Page } from '@/presentation/routing/routes'
import { LanguageSelect } from './LanguageSelect'
import { NavLink } from './NavLink'
import { VersionSelect } from './VersionSelect'
import { NAV_ITEMS } from './navItems'

/** 上の帯。下へ読み進めると縮み、ガラスの背景が付く。いまのページの下に光る印が滑って移る。 */
export function AppHeader({ page }: { page: Page | 'notFound' }) {
  const { t, game } = useI18n()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))
  const current = page === 'tricks' ? 'tricks' : page

  return (
    <motion.header
      className={`sticky top-0 z-40 transition-[background,border,backdrop-filter] duration-300 ${scrolled ? 'border-b border-white/10 bg-bar-night/85 backdrop-blur-xl' : 'border-b border-transparent'}`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center gap-4 px-4 transition-[padding] duration-300 ${scrolled ? 'py-2' : 'py-4'}`}
      >
        <NavLink
          to={{ page: 'home' }}
          className="group flex shrink-0 items-center gap-2 whitespace-nowrap"
          onNavigate={() => setOpen(false)}
        >
          <motion.img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            className="size-8"
            whileHover={{ rotate: [0, -14, 10, -6, 0] }}
            transition={{ duration: 0.6 }}
          />
          <span className="font-display text-lg font-bold tracking-wide">
            <span className="gilded">PGST</span> DB
          </span>
        </NavLink>

        <nav aria-label={t('nav.menu')} className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = current === item.page
              return (
                <li key={item.page}>
                  <NavLink
                    to={{ page: item.page }}
                    aria-current={active ? 'page' : undefined}
                    className={`relative block rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${active ? 'text-white' : 'text-muted hover:text-white'}`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-full bg-white/10 shadow-[inset_0_-2px_0_var(--color-hell)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <span className="relative">
                      {item.glossary ? game(item.glossary, item.label) : t(item.label)}
                    </span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2 lg:ml-0">
          <LanguageSelect />
          {/* 狭い画面では帯に収まらないので、開いたメニューの中に出す */}
          <VersionSelect className="hidden sm:flex" />
        </div>
        <button
          type="button"
          className="rounded-full p-2 hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-label={t('nav.menu')}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <LuX /> : <LuMenu />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            aria-label={t('nav.menu')}
            className="overflow-hidden border-t border-white/10 bg-bar-night/95 backdrop-blur-xl lg:hidden"
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
          >
            <div className="mx-auto flex max-w-6xl px-4 pt-4 sm:hidden">
              <VersionSelect />
            </div>
            <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-2 p-4">
              {NAV_ITEMS.map((item, i) => (
                <motion.li
                  key={item.page}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <NavLink
                    to={{ page: item.page }}
                    onNavigate={() => setOpen(false)}
                    aria-current={current === item.page ? 'page' : undefined}
                    className="glass-card flex items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold"
                  >
                    <item.icon aria-hidden className="text-gold" />
                    {item.glossary ? game(item.glossary, item.label) : t(item.label)}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </motion.header>
  )
}
