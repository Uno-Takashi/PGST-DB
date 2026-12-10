import { formatRequired, rankLabel, type Trick } from '@/domain/Trick'
import { useI18n } from '@/presentation/providers/I18nContext'

/** Lv ごとの必要酔い度を小さく並べる。`active` の Lv を強調する。 */
export function RequiredChips({ trick, active }: { trick: Trick; active?: number }) {
  const { t, game } = useI18n()
  if (trick.required.length === 0) return null
  return (
    <dl
      className="grid grid-cols-4 gap-1 text-center"
      aria-label={game('requiredIntoxication', 'tricks.required')}
    >
      {trick.required.map((value, rank) => (
        <div
          key={rank}
          className={`rounded-lg px-1 py-1 transition-colors ${rank === active ? 'bg-hell/25 ring-1 ring-hell/60' : 'bg-white/5'}`}
        >
          <dt className="text-muted text-[9px] font-bold">Lv{rankLabel(rank)}</dt>
          <dd className="text-sm font-black tabular-nums">
            {formatRequired(value, (n) => t('tricks.maxMinus', { n }))}
          </dd>
        </div>
      ))}
    </dl>
  )
}
