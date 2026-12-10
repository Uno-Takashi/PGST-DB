import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LuX } from 'react-icons/lu'

/**
 * モーダル。ブラウザの `<dialog>` を `showModal()` で開く。
 *
 * フォーカスを中に閉じ込める・背面を操作できなくする・Escape で閉じる・閉じたら元の要素へ
 * フォーカスを戻す、はブラウザがやる。出入りの動きは CSS (`index.css` の `.modal`) に任せる。
 */
export function Modal({
  open,
  onClose,
  label,
  closeLabel,
  children,
}: {
  open: boolean
  onClose: () => void
  /** 読み上げ用のモーダルの名前。見出しと同じ文言を渡す。 */
  label: string
  closeLabel: string
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  // 閉じる動きの間も中身を出しておく (親は閉じた瞬間に中身を渡さなくなるので、最後のものを覚えておく)
  const [shown, setShown] = useState({ children, label })
  if (open && (shown.children !== children || shown.label !== label)) setShown({ children, label })

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    else if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      aria-label={shown.label}
      // 外側を押しても閉じる。対応していないブラウザ向けに、下の onClick でも同じことをする
      {...{ closedby: 'any' }}
      // Escape や外側を押して閉じたときも、親に伝えて状態を合わせる
      onClose={() => open && onClose()}
      onClick={(event) => {
        // 中身は内側の div が受けるので、dialog 自身に届くのは外側 (背面) を押したときだけ
        if (event.target === event.currentTarget) onClose()
      }}
      className="modal m-auto mb-0 max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-bar-ink p-0 text-[var(--text-strong)] shadow-2xl sm:mb-auto sm:rounded-3xl"
    >
      <div className="relative p-5 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="text-muted absolute top-4 right-4 z-10 rounded-full p-2 transition hover:rotate-90 hover:bg-white/10 hover:text-white"
        >
          <LuX aria-hidden />
        </button>
        {shown.children}
      </div>
    </dialog>
  )
}
