import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { LuFlame, LuLock } from 'react-icons/lu'
import type { TrickView } from '@/application/views'
import { RANK_COUNT, rankLabel } from '@/domain/Trick'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { Segmented } from '@/presentation/components/ui/Segmented'
import { GameImage } from '@/presentation/components/ui/GameImage'
import { RequiredChips } from './RequiredChips'

/**
 * トリックの詳細。Lv を切り替えるとカードが裏返って次の Lv の絵になる。
 * 派生カード (Lv ごとに別 ID) は、束ねたカードの Lv を同じ操作で切り替える。
 */
export function TrickDetail({ view }: { view: TrickView }) {
  const { t, terms } = useI18n()
  const { image } = useData()
  const levels = view.family ? view.members.length : RANK_COUNT
  const [rank, setRank] = useState(0)
  const [direction, setDirection] = useState(1)
  const member = view.family ? (view.members[rank] ?? view.trick) : view.trick
  const src = view.family ? image('tricks', member.id) : image('tricks', view.trick.id, rank)
  const description =
    view.descriptions[view.family ? rank : Math.min(rank, view.descriptions.length - 1)]

  function select(next: number) {
    setDirection(next >= rank ? 1 : -1)
    setRank(next)
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[220px_1fr]">
      <div className="mx-auto w-48 [perspective:1000px] sm:w-full">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={rank}
            custom={direction}
            initial={{ rotateY: direction * 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: direction * -90, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative"
          >
            <GameImage
              src={src}
              alt={`${view.name} Lv${rankLabel(rank)}`}
              className="aspect-[267/480] w-full"
              imgClassName="rounded-xl shadow-[0_20px_50px_rgb(255_61_110/0.25)]"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="min-w-0">
        <p className="text-muted text-xs">
          {t('detail.id')} {member.id}
        </p>
        <h2 className="font-display mt-1 pr-10 text-3xl font-bold">{view.name}</h2>

        <div className="mt-4">
          <Segmented
            label={t('tricks.level')}
            value={String(rank)}
            onChange={(v) => select(Number(v))}
            options={Array.from({ length: levels }, (_, i) => ({
              value: String(i),
              label: `Lv ${view.family ? rankLabel(Math.round((i * (RANK_COUNT - 1)) / Math.max(levels - 1, 1))) : rankLabel(i)}`,
            }))}
          />
        </div>

        <section className="mt-5">
          <h3 className="text-muted mb-1.5 flex items-center gap-1 text-xs font-bold tracking-wide uppercase">
            <LuFlame aria-hidden className="text-hell" />
            {t('tricks.effect')}
          </h3>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={rank}
              initial={{ opacity: 0, x: direction * 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -16 }}
              transition={{ duration: 0.2 }}
              className="leading-relaxed"
              aria-live="polite"
            >
              {description}
            </motion.p>
          </AnimatePresence>
        </section>

        {view.trick.required.length > 0 ? (
          <section className="mt-5">
            <h3 className="text-muted mb-1.5 text-xs font-bold tracking-wide uppercase">
              {terms.glossary.requiredIntoxication ?? t('tricks.required')}
            </h3>
            <RequiredChips trick={view.trick} active={rank} />
          </section>
        ) : null}

        <section className="mt-5">
          <h3 className="text-muted mb-1.5 text-xs font-bold tracking-wide uppercase">
            {t('tricks.unlock')}
          </h3>
          {view.family ? (
            <p>{t('tricks.derived')}</p>
          ) : view.trick.unlock ? (
            <ul className="space-y-1">
              <li className="inline-flex items-center gap-2 rounded-full bg-sin/15 px-3 py-1 text-sm font-semibold text-sin">
                <LuLock aria-hidden />
                {terms.souls[view.trick.unlock.soul] ?? view.trick.unlock.soul}
              </li>
              {view.trick.unlock.overkill ? (
                <li className="text-sm">+ {t('tricks.unlock.overkill')}</li>
              ) : null}
            </ul>
          ) : (
            <p>{t('tricks.unlock.starter')}</p>
          )}
        </section>
      </div>
    </div>
  )
}
