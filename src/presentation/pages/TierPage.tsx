import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { GiPodium } from 'react-icons/gi'
import { LuDownload, LuEraser, LuLink, LuPlus, LuRotateCcw } from 'react-icons/lu'
import { tierCards, TIER_MODES, type TierMode } from '@/application/tierCards'
import {
  addRow,
  clearCards,
  defaultBoard,
  encodeBoard,
  MAX_ROWS,
  MAX_TITLE,
  moveCard,
  removeRow,
  setTitle,
  shiftRow,
  TIER_COLORS,
  updateRow,
} from '@/application/tierList'
import { trickViews } from '@/application/views'
import { formatRequired, RANK_COUNT, rankLabel } from '@/domain/Trick'
import { downloadBlob, renderTierImage } from '@/infrastructure/tierImage/draw'
import { TierBoardEditor } from '@/presentation/components/tier/TierBoardEditor'
import type { TierCardData } from '@/presentation/components/tier/tierCardData'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { Segmented } from '@/presentation/components/ui/Segmented'
import {
  initialTierMode,
  rememberTierMode,
  SHARE_PARAMS,
  useTierBoard,
} from '@/presentation/hooks/useTierBoard'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { hrefOf } from '@/presentation/routing/useRoute'

function ToolButton({
  onClick,
  disabled,
  primary,
  icon,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  primary?: boolean
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition select-none disabled:cursor-not-allowed disabled:opacity-40 ${primary ? 'bg-gradient-to-r from-hell to-ember text-white shadow-[0_6px_24px_rgb(255_61_110/0.4)] hover:shadow-[0_6px_32px_rgb(255_61_110/0.7)]' : 'glass-card hover:border-white/30'}`}
    >
      <span aria-hidden className="text-sm">
        {icon}
      </span>
      {children}
    </motion.button>
  )
}

/**
 * 酩酊トリックの Tier 表。利用者が自由に並べ、段を作り替え、画像やリンクにして持ち出せる。
 * 表は 2 種類あり (トリックごと / Lv ごと)、別々に保存する。
 */
export function TierPage() {
  const [mode, setMode] = useState<TierMode>(initialTierMode)
  // 種類ごとに並べるカードも保存先も違うので、切り替えたら中身を作り直す
  return (
    <TierWorkspace
      key={mode}
      mode={mode}
      onMode={(next) => {
        rememberTierMode(next)
        setMode(next)
      }}
    />
  )
}

/** Lv の絞り込みで「すべて」を表す値。 */
const ALL_LEVELS = -1

function TierWorkspace({ mode, onMode }: { mode: TierMode; onMode: (mode: TierMode) => void }) {
  const { t, terms } = useI18n()
  const { catalog, image } = useData()
  // トリックごとの表では見せる Lv、Lv ごとの表では未分類に出す Lv (最初はすべて)
  const [rank, setRank] = useState(mode === 'all' ? ALL_LEVELS : 0)
  const [selected, setSelected] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const views = useMemo(
    () => trickViews(catalog, terms, { query: '', filter: 'all' }),
    [catalog, terms],
  )
  const infos = useMemo(() => tierCards(views, mode, Math.max(rank, 0)), [views, mode, rank])
  // キーは Lv の選び方に依らない (トリックごとの表ではトリックのキーのまま)
  const keys = useMemo(() => tierCards(views, mode, 0).map((c) => c.key), [views, mode])
  const { board, shared, update } = useTierBoard(keys, mode)

  const cards = useMemo<TierCardData[]>(
    () =>
      infos.map((info) => ({
        key: info.key,
        name: info.name,
        // 派生カードは Lv ごとに別の ID の絵を持つ。ほかは同じ ID の Lv 違いの絵
        src: info.derived
          ? image('tricks', info.trickId)
          : (image('tricks', info.trickId, info.rank) ?? image('tricks', info.trickId)),
        level: info.level,
        showLevel: mode === 'all',
        description: info.description,
        required:
          info.required === undefined
            ? null
            : formatRequired(info.required, (n) => t('tricks.maxMinus', { n })),
      })),
    [infos, image, mode, t],
  )
  const levelOf = useMemo(() => new Map(infos.map((info) => [info.key, info.rank])), [infos])

  // お知らせは少し出して消す
  useEffect(() => {
    if (notice === null) return
    const timer = window.setTimeout(() => setNotice(null), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const move = useCallback(
    (key: string, to: string | null, index?: number) => {
      update((b) => moveCard(b, key, to, index))
      setSelected(null)
    },
    [update],
  )

  async function share() {
    const url = new URL(hrefOf({ page: 'tier' }), window.location.origin)
    url.searchParams.set(SHARE_PARAMS[mode], encodeBoard(board))
    try {
      await navigator.clipboard.writeText(url.toString())
      setNotice(t('tier.share.copied'))
    } catch {
      setNotice(t('tier.share.failed'))
    }
  }

  async function download() {
    setBusy(true)
    try {
      const byKey = new Map(cards.map((c) => [c.key, c]))
      const blob = await renderTierImage({
        title: board.title,
        credit: `${t('tier.credit')} · ${window.location.host}${hrefOf({ page: 'tier' })}`,
        rows: board.rows.map((row) => ({
          label: row.label,
          color: TIER_COLORS[row.color] ?? TIER_COLORS[0],
          cards: row.keys.flatMap((key) => {
            const card = byKey.get(key)
            return card
              ? [
                  {
                    name: card.name,
                    src: card.src,
                    ...(card.showLevel ? { badge: `Lv ${card.level}` } : {}),
                  },
                ]
              : []
          }),
        })),
      })
      downloadBlob(blob, mode === 'all' ? 'pgst-tier-levels.png' : 'pgst-tier.png')
    } catch {
      setNotice(t('tier.download.failed'))
    } finally {
      setBusy(false)
    }
  }

  const selectedCard = cards.find((c) => c.key === selected)
  const selectedName =
    selectedCard === undefined
      ? undefined
      : selectedCard.showLevel
        ? `${selectedCard.name} Lv ${selectedCard.level}`
        : selectedCard.name

  return (
    <>
      <PageHeader title={t('tier.title')} lead={t('tier.lead')} icon={<GiPodium />}>
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5">
          <Segmented
            label={t('tier.mode')}
            value={mode}
            onChange={onMode}
            options={TIER_MODES.map((value) => ({ value, label: t(`tier.mode.${value}`) }))}
          />
          <p className="text-muted text-xs">{t(`tier.mode.${mode}.desc`)}</p>
        </div>
        <ToolButton primary onClick={() => void download()} disabled={busy} icon={<LuDownload />}>
          {busy ? t('tier.download.busy') : t('tier.download')}
        </ToolButton>
        <ToolButton onClick={() => void share()} icon={<LuLink />}>
          {t('tier.share')}
        </ToolButton>
        <ToolButton
          onClick={() => update((b) => addRow(b, t('tier.row.new')))}
          disabled={board.rows.length >= MAX_ROWS}
          icon={<LuPlus />}
        >
          {t('tier.row.add')}
        </ToolButton>
        <ToolButton
          onClick={() => window.confirm(t('tier.clear.confirm')) && update(clearCards)}
          icon={<LuEraser />}
        >
          {t('tier.clear')}
        </ToolButton>
        <ToolButton
          onClick={() => window.confirm(t('tier.reset.confirm')) && update(() => defaultBoard())}
          icon={<LuRotateCcw />}
        >
          {t('tier.reset')}
        </ToolButton>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted text-xs font-semibold">
            {t(mode === 'all' ? 'tier.pool.level' : 'tier.level')}
          </span>
          <Segmented
            label={t(mode === 'all' ? 'tier.pool.level' : 'tier.level')}
            value={String(rank)}
            onChange={(value) => setRank(Number(value))}
            options={[
              ...(mode === 'all' ? [{ value: String(ALL_LEVELS), label: t('tier.pool.all') }] : []),
              ...Array.from({ length: RANK_COUNT }, (_, i) => ({
                value: String(i),
                label: `Lv ${rankLabel(i)}`,
              })),
            ]}
          />
        </div>
      </PageHeader>

      <input
        value={board.title}
        maxLength={MAX_TITLE}
        aria-label={t('tier.boardTitle')}
        placeholder={t('tier.boardTitle.placeholder')}
        onChange={(event) => update((b) => setTitle(b, event.target.value))}
        className="font-display mb-4 w-full rounded-2xl border border-transparent bg-transparent px-3 py-2 text-2xl font-bold caret-gold transition outline-none placeholder:text-white/25 hover:border-white/10 focus:border-gold/50 focus:bg-white/5"
      />

      <p className="text-muted mb-3 min-h-5 text-xs" aria-live="polite">
        {selectedName !== undefined
          ? t('tier.selected', { name: selectedName })
          : shared
            ? t('tier.shared')
            : t('tier.hint')}
      </p>

      <TierBoardEditor
        board={board}
        cards={cards}
        inPool={
          mode === 'all' && rank !== ALL_LEVELS
            ? (card) => levelOf.get(card.key) === rank
            : undefined
        }
        selected={selected}
        onSelect={setSelected}
        onMove={move}
        onRowLabel={(id, label) => update((b) => updateRow(b, id, { label }))}
        onRowColor={(id) =>
          update((b) => {
            const row = b.rows.find((r) => r.id === id)
            return row ? updateRow(b, id, { color: row.color + 1 }) : b
          })
        }
        onRowShift={(id, delta) => update((b) => shiftRow(b, id, delta))}
        onRowRemove={(id) => update((b) => removeRow(b, id))}
      />

      <p className="text-muted mt-4 text-xs">{t('tier.saved')}</p>

      <AnimatePresence>
        {notice !== null ? (
          <motion.p
            role="status"
            className="fixed bottom-6 left-1/2 z-50 rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-bar-night shadow-2xl"
            initial={{ opacity: 0, y: 30, x: '-50%', scale: 0.9 }}
            animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
            exit={{ opacity: 0, y: 30, x: '-50%', scale: 0.9 }}
          >
            {notice}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </>
  )
}
