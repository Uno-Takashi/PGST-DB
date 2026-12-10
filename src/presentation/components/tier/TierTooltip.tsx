import { motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { useI18n } from '@/presentation/providers/I18nContext'
import type { TierCardData } from './tierCardData'

const WIDTH = 272
const MARGIN = 8

/**
 * カードに重ねたときに出す、効果の説明。
 *
 * 段は角を丸めるために、未分類の置き場は横に送るために、はみ出しを切っている。
 * その中に置くと切れてしまうので、body の直下に出して画面の座標で位置を決める。
 */
export function TierTooltip({
  id,
  card,
  anchor,
}: {
  id: string
  card: TierCardData
  /** 重ねているカードの、画面の中での位置。 */
  anchor: DOMRect
}) {
  const { t, game } = useI18n()
  const width = Math.min(WIDTH, window.innerWidth - MARGIN * 2)
  const left = Math.max(
    MARGIN,
    Math.min(anchor.left + anchor.width / 2 - width / 2, window.innerWidth - width - MARGIN),
  )
  // 上に十分な空きがあれば上に、なければ下に出す
  const above = anchor.top > window.innerHeight - anchor.bottom
  const vertical = above
    ? { bottom: window.innerHeight - anchor.top + MARGIN }
    : { top: anchor.bottom + MARGIN }

  return createPortal(
    <motion.div
      id={id}
      role="tooltip"
      initial={{ opacity: 0, y: above ? 6 : -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      style={{ left, width, ...vertical }}
      className="pointer-events-none fixed z-[60] rounded-xl border border-white/15 bg-bar-ink/95 p-3 text-left shadow-2xl backdrop-blur-xl"
    >
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold">
        {card.name}
        <span className="text-xs font-black text-gold">Lv {card.level}</span>
      </p>
      {card.required !== null ? (
        <p className="text-muted mt-1 text-[11px]">
          {game('requiredIntoxication', 'tricks.required')}:{' '}
          <span className="font-bold text-white tabular-nums">{card.required}</span>
        </p>
      ) : null}
      <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line">
        {card.description || t('tier.card.noEffect')}
      </p>
    </motion.div>,
    document.body,
  )
}
