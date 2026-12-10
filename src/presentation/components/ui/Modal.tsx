import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { LuX } from 'react-icons/lu'
import { useOverlay } from '@/presentation/hooks/useOverlay'

/**
 * モーダルの外枠。背面・本体・出入りの動き・Escape・背面のスクロール止めを持つ。
 * 開いたら本体へフォーカスを移し、閉じたら元の要素へ戻す。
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
  useOverlay(open, onClose)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    panel.current?.focus()
    return () => previous?.focus()
  }, [open])

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-md sm:items-center sm:p-6"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: 60, opacity: 0, scale: 0.96, rotateX: 12 }}
            animate={{ y: 0, opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ y: 60, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-bar-ink p-5 shadow-2xl outline-none [transform-perspective:1200px] sm:rounded-3xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="text-muted absolute top-4 right-4 z-10 rounded-full p-2 transition hover:rotate-90 hover:bg-white/10 hover:text-white"
            >
              <LuX />
            </button>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
