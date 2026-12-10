import { motion } from 'motion/react'
import { useI18n } from '@/presentation/providers/I18nContext'
import { DRAG_TYPE, type TierCardData } from './tierCardData'

/**
 * Tier 表のカード 1 枚。絵の下に名前を出す。ドラッグで運べ、押すと選べる
 * (選んでから段を押すと動く)。段を移るときは、前の場所から次の場所へ飛んでいく (`layoutId`)。
 *
 * 効果の説明は親が 1 つだけ出すので、重なったこと・外れたことを `onHover` で伝える。
 */
export function TierCard({
  card,
  selected,
  describedBy,
  onSelect,
  onDropCard,
  onHover,
}: {
  card: TierCardData
  selected: boolean
  /** 効果の説明が出ているとき、その要素の id。 */
  describedBy: string | undefined
  onSelect: (key: string) => void
  /** このカードの上に別のカードが落とされた (このカードの前に入れる)。 */
  onDropCard: (draggedKey: string, targetKey: string) => void
  /** マウスが重なった / フォーカスが来た (`element`)、外れた (null)。 */
  onHover: (key: string, element: HTMLElement | null) => void
}) {
  const { t } = useI18n()
  const label = card.showLevel ? `${card.name} Lv ${card.level}` : card.name
  return (
    <motion.div
      layout
      layoutId={`tier-card-${card.key}`}
      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
      whileHover={{ y: -4 }}
      className="relative shrink-0 select-none [-webkit-touch-callout:none]"
    >
      <button
        type="button"
        draggable
        aria-pressed={selected}
        aria-label={t('tier.card.select', { name: label })}
        aria-describedby={describedBy}
        onClick={(event) => {
          event.stopPropagation()
          onSelect(card.key)
        }}
        onMouseEnter={(event) => onHover(card.key, event.currentTarget)}
        onMouseLeave={() => onHover(card.key, null)}
        onFocus={(event) => onHover(card.key, event.currentTarget)}
        onBlur={() => onHover(card.key, null)}
        onDragStart={(event) => {
          onHover(card.key, null)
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
        className={`block w-14 cursor-grab rounded-lg transition-shadow active:cursor-grabbing sm:w-[4.5rem] ${selected ? 'shadow-[0_0_0_3px_var(--color-gold),0_0_24px_rgb(242_193_78/0.7)]' : ''}`}
      >
        <span className="relative block">
          {card.src ? (
            <img
              src={card.src}
              alt=""
              width={267}
              height={480}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="aspect-[267/480] w-full rounded-lg object-cover shadow-lg"
            />
          ) : (
            // 絵がないときは頭文字の札。名前は下に出る
            <span className="font-display flex aspect-[267/480] w-full items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-bar-velvet to-sin/30 text-2xl font-black text-white/50">
              {[...card.name][0]}
            </span>
          )}
          {card.showLevel ? (
            <span className="absolute top-0.5 left-0.5 rounded-md bg-black/80 px-1 py-px text-[9px] leading-tight font-black text-gold sm:text-[10px]">
              Lv {card.level}
            </span>
          ) : null}
        </span>
        <span className="mt-1 line-clamp-2 block h-[2.4em] text-center text-[9px] leading-[1.2] font-semibold break-words sm:text-[10px]">
          {card.name}
        </span>
      </button>
    </motion.div>
  )
}
