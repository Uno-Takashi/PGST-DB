import { motion } from 'motion/react'
import { LuKeyRound } from 'react-icons/lu'
import type { SoulView } from '@/application/views'
import type { SoulRank } from '@/domain/Soul'
import { useI18n } from '@/presentation/providers/I18nContext'

const RANK_STYLE: Record<SoulRank, string> = {
  unique: 'from-sin/30 to-hell/20 border-sin/40',
  special: 'from-gold/30 to-ember/20 border-gold/50',
  common: 'from-white/10 to-white/5 border-white/10',
}

/** 魂 1 つ。ふわふわと漂う光の玉と名前。 */
export function SoulChip({ soul, index }: { soul: SoulView; index: number }) {
  const { t } = useI18n()
  return (
    <div
      className={`flex h-full items-center gap-3 rounded-2xl border bg-gradient-to-br p-3 ${RANK_STYLE[soul.rank]}`}
    >
      <motion.span
        aria-hidden
        className="relative size-9 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff,rgb(167_123_255/0.9)_35%,rgb(255_61_110/0.2)_70%,transparent_72%)] shadow-[0_0_24px_rgb(167_123_255/0.6)]"
        animate={{ y: [0, -4, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 3 + (index % 5) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{soul.name}</p>
        <p className="text-muted text-[10px] font-semibold tracking-wide uppercase">
          {t(`souls.rank.${soul.rank}`)}
        </p>
        {soul.unlockName ? (
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-gold">
            <LuKeyRound aria-hidden />
            <span className="sr-only">{t('souls.unlocks')}:</span>
            {soul.unlockName}
          </p>
        ) : null}
      </div>
    </div>
  )
}
