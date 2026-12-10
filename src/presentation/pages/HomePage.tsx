import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { motion, useScroll, useTransform } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { LuArrowRight } from 'react-icons/lu'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { NavLink } from '@/presentation/components/app/NavLink'
import { NAV_ITEMS } from '@/presentation/components/app/navItems'
import { ShotGlasses } from '@/presentation/components/home/ShotGlasses'
import { CountUp } from '@/presentation/components/ui/CountUp'
import { Reveal, RevealItem } from '@/presentation/components/ui/Reveal'
import { TiltCard } from '@/presentation/components/ui/TiltCard'
import type { MessageKey } from '@/infrastructure/i18n/messages'

const SECTION_DESC: Record<(typeof NAV_ITEMS)[number]['page'], MessageKey> = {
  drinks: 'home.drinks.desc',
  tricks: 'home.tricks.desc',
  tier: 'tier.desc',
  famRules: 'home.famRules.desc',
  souls: 'home.souls.desc',
  guide: 'home.guide.desc',
}

export function HomePage() {
  const { t, game, terms } = useI18n()
  const { catalog, image } = useData()
  const hero = useRef<HTMLElement>(null)

  // 見出しの文字は GSAP で、下から順に落ちてきて跳ねる
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-word', {
          yPercent: 120,
          rotate: () => gsap.utils.random(-12, 12),
          opacity: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: 'back.out(1.8)',
        })
        gsap.from('.hero-fade', { y: 20, opacity: 0, stagger: 0.12, delay: 0.5, duration: 0.7 })
      })
      return () => mm.revert()
    },
    { scope: hero },
  )

  // 奥のボトルは読み進めるとゆっくり昇る (視差)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const yFar = useTransform(scrollYProgress, [0, 1], [0, -160])
  const yNear = useTransform(scrollYProgress, [0, 1], [0, -320])
  // 飾りのボトルは、開くたびに違うお酒にする。絵の一覧は後から届くので、
  // 先に乱数だけ決めておき、絵のあるお酒が分かってから当てはめる
  const [seeds] = useState(() => [Math.random(), Math.random()] as const)
  const [farBottle, nearBottle] = useMemo(() => {
    const sources = catalog.drinks.flatMap((d) => image('drinks', d.id) ?? [])
    if (sources.length === 0) return [null, null]
    const far = Math.floor(seeds[0] * sources.length)
    // 2 本目は 1 本目を除いた中から選ぶ (同じお酒を並べない)
    const rest = sources.filter((_, i) => i !== far)
    return [sources[far] ?? null, rest[Math.floor(seeds[1] * rest.length)] ?? null]
  }, [catalog, image, seeds])
  const strongest = catalog.drinks.toSorted((a, b) => b.alcohol - a.alcohol)[0]
  const tricks = catalog.tricks.filter((tr) => !tr.derived).length

  // 件数は、それぞれの入口の札に添える (数えるものがない Tier 表と遊び方には出さない)
  const counts: Partial<
    Record<(typeof NAV_ITEMS)[number]['page'], { n: number; unit: MessageKey }>
  > = {
    drinks: { n: catalog.drinks.length, unit: 'home.count.drinks' },
    tricks: { n: tricks, unit: 'home.count.tricks' },
    famRules: { n: catalog.famRules.length, unit: 'home.count.famRules' },
    souls: { n: catalog.souls.length, unit: 'home.count.souls' },
  }

  return (
    <>
      <section ref={hero} className="relative isolate overflow-hidden pt-10 pb-16 sm:pt-16">
        <motion.div
          aria-hidden
          style={{ y: yFar }}
          className="absolute top-8 right-2 -z-10 hidden w-24 opacity-40 blur-[1px] md:block"
        >
          {farBottle ? (
            <img src={farBottle} alt="" decoding="async" className="animate-bob" />
          ) : null}
        </motion.div>
        <motion.div
          aria-hidden
          style={{ y: yNear }}
          className="absolute right-28 bottom-0 -z-10 hidden w-28 opacity-60 md:block"
        >
          {nearBottle ? (
            <img
              src={nearBottle}
              alt=""
              decoding="async"
              className="animate-bob [animation-delay:-2s]"
            />
          ) : null}
        </motion.div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="hero-fade text-gold mb-4 text-sm font-bold tracking-[0.3em] uppercase">
              {t('home.kicker')}
            </p>
            <h1
              className="font-display text-5xl leading-[0.95] font-black tracking-tight sm:text-7xl"
              aria-label="PUKEY GODDESS SHOT TRICK DB"
            >
              {['PUKEY', 'GODDESS', 'SHOT TRICK'].map((word) => (
                <span key={word} aria-hidden className="block overflow-hidden pb-1">
                  <span className="hero-word inline-block">{word}</span>
                </span>
              ))}
              <span aria-hidden className="block overflow-hidden">
                <span className="hero-word gilded inline-block">DATABASE</span>
              </span>
            </h1>
            <p className="hero-fade text-muted mt-6 max-w-xl leading-relaxed">{t('home.lead')}</p>
            <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
              <NavLink
                to={{ page: 'tricks' }}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-hell to-ember px-6 py-3 font-bold text-white shadow-[0_10px_40px_rgb(255_61_110/0.45)] transition hover:shadow-[0_10px_60px_rgb(255_61_110/0.7)]"
              >
                {t('home.explore')}
                <LuArrowRight
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                />
              </NavLink>
              {strongest ? (
                <span className="text-muted text-sm">
                  {t('home.strongest')}:{' '}
                  <strong className="text-hell">
                    {terms.drinks[strongest.id]} (+{strongest.alcohol})
                  </strong>
                </span>
              ) : null}
            </div>
          </div>
          <div className="hero-fade flex justify-center">
            <ShotGlasses />
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display mb-6 text-2xl font-bold">{t('home.sections')}</h2>
        <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const count = counts[item.page]
            return (
              <RevealItem key={item.page}>
                <TiltCard className="glass-card h-full rounded-3xl">
                  <NavLink
                    to={{ page: item.page }}
                    className="group flex h-full flex-col gap-3 p-6"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <item.icon
                        aria-hidden
                        className="text-gold text-4xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
                      />
                      {count ? (
                        <span className="flex items-baseline gap-1">
                          <CountUp
                            to={count.n}
                            className="font-display gilded text-4xl leading-none font-black tabular-nums"
                          />
                          <span className="text-muted text-xs">{t(count.unit)}</span>
                        </span>
                      ) : null}
                    </span>
                    <h3 className="font-display text-xl font-bold">
                      {item.glossary ? game(item.glossary, item.label) : t(item.label)}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {t(SECTION_DESC[item.page])}
                    </p>
                    <LuArrowRight
                      aria-hidden
                      className="text-hell mt-auto transition-transform group-hover:translate-x-2"
                    />
                  </NavLink>
                </TiltCard>
              </RevealItem>
            )
          })}
        </Reveal>
      </section>
    </>
  )
}
