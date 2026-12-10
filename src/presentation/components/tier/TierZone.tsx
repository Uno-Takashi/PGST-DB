import { useState, type DragEvent, type ReactNode } from 'react'
import { LuPlus } from 'react-icons/lu'
import { DRAG_TYPE } from './tierCardData'

/**
 * カードを受け取る場所 (段と未分類)。ドラッグで落とすか、カードを選んでから押すと受け取る。
 * 選んでいる間は「ここに置く」ボタンを出す (キーボードと読み上げでも動かせるように)。
 */
export function TierZone({
  label,
  empty,
  canReceive,
  receiveLabel,
  onReceiveSelected,
  onDropCard,
  children,
  scroll,
}: {
  /** 読み上げ用の場所の名前。 */
  label: string
  /** カードがないときに出す文言。 */
  empty: string | null
  /** 選んでいるカードがあり、ここへ動かせるか。 */
  canReceive: boolean
  receiveLabel: string
  onReceiveSelected: () => void
  onDropCard: (draggedKey: string) => void
  children: ReactNode
  /** 折り返さず、横に送って見る (下に張り付く未分類の置き場が高くなりすぎないように)。 */
  scroll?: boolean
}) {
  const [over, setOver] = useState(false)

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(DRAG_TYPE)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setOver(true)
  }
  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    // 中の子へ移っただけなら、まだこの場所の上にいる
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setOver(false)
  }
  function onDrop(event: DragEvent<HTMLDivElement>) {
    setOver(false)
    const dragged = event.dataTransfer.getData(DRAG_TYPE)
    if (!dragged) return
    event.preventDefault()
    onDropCard(dragged)
  }

  return (
    <div
      role="group"
      aria-label={label}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={canReceive ? onReceiveSelected : undefined}
      className={`flex min-h-[9rem] flex-1 items-start gap-2 p-2 transition-colors sm:min-h-[11rem] ${scroll ? 'overflow-x-auto' : 'flex-wrap content-start'} ${over ? 'bg-gold/15' : ''} ${canReceive ? 'cursor-pointer hover:bg-white/5' : ''}`}
    >
      {children}
      {empty !== null && !canReceive ? (
        <span className="text-muted self-center px-2 text-xs opacity-70">{empty}</span>
      ) : null}
      {canReceive ? (
        <button
          type="button"
          aria-label={receiveLabel}
          title={receiveLabel}
          onClick={(event) => {
            event.stopPropagation()
            onReceiveSelected()
          }}
          className="flex aspect-[267/480] w-14 shrink-0 animate-pulse items-center justify-center rounded-lg border-2 border-dashed border-gold/60 text-xl text-gold sm:w-[4.5rem]"
        >
          <LuPlus aria-hidden />
        </button>
      ) : null}
    </div>
  )
}
