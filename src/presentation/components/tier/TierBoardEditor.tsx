import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useEffect, useId, useState } from 'react'
import { LuArrowDown, LuArrowUp, LuPalette, LuTrash2 } from 'react-icons/lu'
import { MAX_LABEL, rowOf, TIER_COLORS, unrankedKeys, type TierBoard } from '@/application/tierList'
import { IconButton } from '@/presentation/components/ui/IconButton'
import { useI18n } from '@/presentation/providers/I18nContext'
import { TierCard } from './TierCard'
import type { TierCardData } from './tierCardData'
import { TierTooltip } from './TierTooltip'
import { TierZone } from './TierZone'

/**
 * Tier 表の編集画面。状態は持たず、起きた操作を親へ伝えるだけ。
 *
 * カードの動かし方は 2 通り: ドラッグして落とす / 押して選んでから置きたい段を押す。
 * 後者はタッチ操作とキーボードのため (HTML のドラッグはタッチでは動かない)。
 *
 * カードに重ねると (またはフォーカスすると) 効果の説明が出る。
 */
export function TierBoardEditor({
  board,
  cards,
  inPool,
  selected,
  onSelect,
  onMove,
  onRowLabel,
  onRowColor,
  onRowShift,
  onRowRemove,
}: {
  board: TierBoard
  /** すべてのカード。未分類はこの順に並ぶ。 */
  cards: readonly TierCardData[]
  /** 未分類の置き場に出すカードを絞る (段に置いたカードには効かない)。 */
  inPool?: (card: TierCardData) => boolean
  selected: string | null
  onSelect: (key: string | null) => void
  /** カードを段へ動かす。`to` が null なら未分類へ。`index` はその段の中での位置。 */
  onMove: (key: string, to: string | null, index?: number) => void
  onRowLabel: (id: string, label: string) => void
  onRowColor: (id: string) => void
  onRowShift: (id: string, delta: -1 | 1) => void
  onRowRemove: (id: string) => void
}) {
  const { t } = useI18n()
  const byKey = new Map(cards.map((card) => [card.key, card]))
  const pool = unrankedKeys(
    board,
    cards.filter((card) => inPool?.(card) ?? true).map((c) => c.key),
  )
  const tooltipId = useId()
  const [tip, setTip] = useState<{ key: string; anchor: DOMRect } | null>(null)
  const tipCard = tip ? byKey.get(tip.key) : undefined

  // 重ねたままスクロールするとカードが説明の下から動いてしまうので、動いたら閉じる
  useEffect(() => {
    if (tip === null) return
    const close = () => setTip(null)
    window.addEventListener('scroll', close, { capture: true, passive: true })
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, { capture: true })
      window.removeEventListener('resize', close)
    }
  }, [tip])

  function hover(key: string, element: HTMLElement | null) {
    if (element) setTip({ key, anchor: element.getBoundingClientRect() })
    // 別のカードへ移った後に届いた「外れた」で、次の説明を消さない
    else setTip((current) => (current?.key === key ? null : current))
  }
  /** カードを動かす。動いたカードの説明は、元の場所に残るので閉じる。 */
  function move(key: string, to: string | null, index?: number) {
    setTip(null)
    onMove(key, to, index)
  }
  const selectedRow = selected === null ? null : rowOf(board, selected)

  /** 落とされたカードを、的のカードの前に入れる。 */
  function dropOnCard(dragged: string, target: string) {
    if (dragged === target || !byKey.has(dragged)) return
    const to = rowOf(board, target)
    if (to === null) return move(dragged, null)
    const keys = board.rows.find((r) => r.id === to)?.keys.filter((k) => k !== dragged) ?? []
    move(dragged, to, keys.indexOf(target))
  }
  function dropOnZone(dragged: string, to: string | null) {
    if (byKey.has(dragged)) move(dragged, to)
  }
  function renderCards(keys: readonly string[]) {
    return keys.map((key) => {
      const card = byKey.get(key)
      return card ? (
        <TierCard
          key={key}
          card={card}
          selected={selected === key}
          describedBy={tip?.key === key ? tooltipId : undefined}
          onHover={hover}
          onSelect={(k) => onSelect(selected === k ? null : k)}
          onDropCard={dropOnCard}
        />
      ) : null
    })
  }

  return (
    <LayoutGroup>
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {board.rows.map((row, index) => {
            const color = TIER_COLORS[row.color] ?? TIER_COLORS[0]
            return (
              <motion.li
                key={row.id}
                layout
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                className="flex items-stretch overflow-hidden rounded-2xl border border-white/10 bg-black/30"
              >
                <motion.div
                  className="flex w-16 shrink-0 items-center justify-center p-1.5 sm:w-24"
                  initial={false}
                  animate={{ backgroundColor: color }}
                >
                  <input
                    value={row.label}
                    maxLength={MAX_LABEL}
                    aria-label={t('tier.row.label')}
                    onChange={(event) => onRowLabel(row.id, event.target.value)}
                    className="font-display w-full rounded-lg bg-transparent text-center text-xl font-black text-bar-night outline-none focus:bg-white/40 sm:text-2xl"
                  />
                </motion.div>
                <TierZone
                  label={row.label}
                  empty={row.keys.length === 0 ? t('tier.dropHere') : null}
                  canReceive={selected !== null && selectedRow !== row.id}
                  receiveLabel={t('tier.row.moveHere', { label: row.label })}
                  onReceiveSelected={() => selected !== null && move(selected, row.id)}
                  onDropCard={(dragged) => dropOnZone(dragged, row.id)}
                >
                  {renderCards(row.keys)}
                </TierZone>
                <div className="flex shrink-0 flex-col items-center justify-center border-l border-white/10 px-0.5 sm:grid sm:grid-cols-2 sm:content-center sm:px-1">
                  <IconButton
                    label={t('tier.row.color', { label: row.label })}
                    onClick={() => onRowColor(row.id)}
                  >
                    <LuPalette />
                  </IconButton>
                  <IconButton
                    label={t('tier.row.remove', { label: row.label })}
                    onClick={() => onRowRemove(row.id)}
                    disabled={board.rows.length <= 1}
                  >
                    <LuTrash2 />
                  </IconButton>
                  <IconButton
                    label={t('tier.row.up', { label: row.label })}
                    onClick={() => onRowShift(row.id, -1)}
                    disabled={index === 0}
                  >
                    <LuArrowUp />
                  </IconButton>
                  <IconButton
                    label={t('tier.row.down', { label: row.label })}
                    onClick={() => onRowShift(row.id, 1)}
                    disabled={index === board.rows.length - 1}
                  >
                    <LuArrowDown />
                  </IconButton>
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {/* 未分類の置き場は下に張り付ける。段が増えても、カードを取りに戻らずに済む */}
      <section className="sticky bottom-3 z-30 mt-6 rounded-2xl border border-white/15 bg-bar-ink/90 shadow-[0_-8px_40px_rgb(0_0_0/0.6)] backdrop-blur-xl">
        <h2 className="text-muted border-b border-white/10 px-4 py-2 text-xs font-bold tracking-wide uppercase">
          {t('tier.unranked')}
        </h2>
        <TierZone
          label={t('tier.unranked')}
          empty={null}
          canReceive={selected !== null && selectedRow !== null}
          receiveLabel={t('tier.row.moveHere', { label: t('tier.unranked') })}
          onReceiveSelected={() => selected !== null && move(selected, null)}
          onDropCard={(dragged) => dropOnZone(dragged, null)}
          scroll
        >
          {renderCards(pool)}
        </TierZone>
      </section>

      {tip && tipCard ? <TierTooltip id={tooltipId} card={tipCard} anchor={tip.anchor} /> : null}
    </LayoutGroup>
  )
}
