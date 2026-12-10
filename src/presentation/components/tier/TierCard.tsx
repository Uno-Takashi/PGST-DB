import { motion } from 'motion/react'
import { useI18n } from '@/presentation/providers/I18nContext'
import { DRAG_TYPE, type TierCardData } from './tierCardData'

/**
 * Tier 表のカード 1 枚。ドラッグで運べ、押すと選べる (選んでから段を押すと動く)。
 * 段を移るときは、前の場所から次の場所へ飛んでいく (`layoutId`)。
 */
export function TierCard({
  card,
  selected,
  onSelect,
  onDropCard,
}: {
  card: TierCardData
  selected: boolean
  onSelect: (key: string) => void
  /** このカードの上に別のカードが落とされた (このカードの前に入れる)。 */
  onDropCard: (draggedKey: string, targetKey: string) => void
}) {
  const { t } = useI18n()
  return (
    <motion.div
      layout
      layoutId={`tier-card-${card.key}`}
      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
      whileHover={{ y: -4 }}
      className="relative shrink-0"
    >
      <button
        type="button"
        draggable
        aria-pressed={selected}
        aria-label={t('tier.card.select', { name: card.name })}
        title={card.name}
        onClick={(event) => {
          event.stopPropagation()
          onSelect(card.key)
        }}
        onDragStart={(event) => {
          event.dataTransfer.setData(DRAG_TYPE, card.key)
          event.dataTransfer.effectAllowed = 'move'
        }}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes(DRAG_TYPE)) event.preventDefault()
        }}
        onDrop={(event) => {
          const dragged = event.dataTransfer.getData(DRAG_TYPE)
          if (!dragged) return
          event.preventDefault()
          event.stopPropagation()
          onDropCard(dragged, card.key)
        }}
        className={`block w-12 cursor-grab rounded-lg transition-shadow active:cursor-grabbing sm:w-16 ${selected ? 'shadow-[0_0_0_3px_var(--color-gold),0_0_24px_rgb(242_193_78/0.7)]' : 'shadow-lg'}`}
      >
        {card.src ? (
          <img
            src={card.src}
            alt=""
            draggable={false}
            className="aspect-[267/480] w-full rounded-lg object-cover"
          />
        ) : (
          <span className="flex aspect-[267/480] w-full items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-bar-velvet to-sin/30 p-1 text-center text-[10px] leading-tight font-bold break-words">
            {card.name}
          </span>
        )}
      </button>
    </motion.div>
  )
}
