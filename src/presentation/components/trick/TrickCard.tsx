import { LuLock, LuSparkles } from 'react-icons/lu'
import type { TrickView } from '@/application/views'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { NavLink } from '@/presentation/components/app/NavLink'
import { GameImage } from '@/presentation/components/ui/GameImage'
import { TiltCard } from '@/presentation/components/ui/TiltCard'
import { RequiredChips } from './RequiredChips'

/** 一覧のトリック 1 枚。押すと詳細を重ねて開く。 */
export function TrickCard({ view }: { view: TrickView }) {
  const { t, terms } = useI18n()
  const { image } = useData()
  const { trick } = view
  return (
    <TiltCard className="glass-card h-full rounded-3xl" glow="rgb(167 123 255 / 0.35)">
      <NavLink
        to={{ page: 'tricks', trick: view.key }}
        keepScroll
        aria-label={t('tricks.open', { name: view.name })}
        className="flex h-full flex-col gap-3 p-4"
      >
        <div className="flex gap-3">
          <GameImage
            src={image('tricks', trick.id)}
            alt=""
            className="aspect-[267/480] w-20 shrink-0"
            imgClassName="rounded-lg shadow-lg"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg leading-tight font-bold">{view.name}</h3>
            <p className="mt-1 flex flex-wrap gap-1 text-[10px] font-bold">
              {trick.unlock ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sin/15 px-2 py-0.5 text-sin">
                  <LuLock aria-hidden />
                  {terms.souls[trick.unlock.soul] ?? trick.unlock.soul}
                </span>
              ) : null}
              {view.family ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-ember/15 px-2 py-0.5 text-ember">
                  <LuSparkles aria-hidden />
                  {t('tricks.derived')}
                </span>
              ) : null}
            </p>
            <p className="text-muted mt-2 line-clamp-3 text-xs leading-relaxed">
              {view.descriptions[0]}
            </p>
          </div>
        </div>
        <div className="mt-auto">
          <RequiredChips trick={trick} />
        </div>
      </NavLink>
    </TiltCard>
  )
}
