import { AnimatePresence, motion } from 'motion/react'
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { LuCheck, LuChevronDown } from 'react-icons/lu'

interface Place {
  top: number
  left: number
  minWidth: number
  maxHeight: number
}

const GAP = 8
const EDGE = 12

/**
 * 小さな丸いボタンから開く選択肢の一覧。ブラウザ既定の select の代わり。
 * 一覧は body の直下に出すので、overflow で切られる入れ物 (開閉するメニューなど) の中でも使える。
 * キーボードでは ↑↓ / Home / End で動かし、Enter か Space で決め、Esc で閉じる。
 */
export function Dropdown<T extends string>({
  label,
  icon,
  value,
  options,
  onChange,
  className = '',
}: {
  /** 読み上げ用の名前。 */
  label: string
  icon?: ReactNode
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}) {
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [place, setPlace] = useState<Place | null>(null)
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )
  const current = options[selectedIndex]

  const measure = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const minWidth = Math.max(rect.width, 176)
    const left = Math.min(
      Math.max(EDGE, rect.right - minWidth),
      window.innerWidth - minWidth - EDGE,
    )
    const top = rect.bottom + GAP
    setPlace({ top, left, minWidth, maxHeight: Math.max(160, window.innerHeight - top - EDGE) })
  }, [])

  const close = useCallback((refocus: boolean) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }, [])

  const openList = () => {
    measure()
    setActive(selectedIndex)
    setOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
    close(true)
  }

  // 開いたら一覧にフォーカスを移し、選ばれている項目が見える位置まで送る
  useLayoutEffect(() => {
    if (!open) return
    listRef.current?.focus({ preventScroll: true })
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, selectedIndex])

  // 開いている間は、外を押したら閉じ、画面が動いたら位置を合わせ直す
  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!listRef.current?.contains(target) && !triggerRef.current?.contains(target)) close(false)
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, close, measure])

  const moveTo = (index: number) => {
    const next = (index + options.length) % options.length
    setActive(next)
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${next}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }

  const onListKey = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
        moveTo(active + 1)
        break
      case 'ArrowUp':
        moveTo(active - 1)
        break
      case 'Home':
        moveTo(0)
        break
      case 'End':
        moveTo(options.length - 1)
        break
      case 'Enter':
      case ' ':
        choose(active)
        break
      case 'Escape':
        close(true)
        break
      case 'Tab':
        close(false)
        return
      default:
        return
    }
    event.preventDefault()
  }

  const onTriggerKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openList()
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${current?.label ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onTriggerKey}
        className={`glass-card group flex min-w-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors select-none hover:border-gold/40 hover:text-white ${open ? 'border-gold/50 text-white' : ''} ${className}`}
      >
        {icon ? (
          <span aria-hidden className="shrink-0 text-gold">
            {icon}
          </span>
        ) : null}
        <span className="max-w-28 truncate sm:max-w-none">{current?.label}</span>
        <LuChevronDown
          aria-hidden
          className={`text-muted shrink-0 transition-transform duration-200 group-hover:text-gold ${open ? 'rotate-180 text-gold' : ''}`}
        />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && place ? (
            <motion.ul
              ref={listRef}
              id={`${id}-list`}
              role="listbox"
              tabIndex={-1}
              aria-label={label}
              aria-activedescendant={`${id}-opt-${active}`}
              onKeyDown={onListKey}
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{
                top: place.top,
                left: place.left,
                minWidth: place.minWidth,
                maxHeight: Math.min(place.maxHeight, 384),
                transformOrigin: 'top right',
              }}
              className="fixed z-50 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-bar-ink/95 p-1.5 text-sm shadow-[0_20px_50px_-12px_rgb(0_0_0/0.8),0_0_0_1px_rgb(242_193_78/0.08)] backdrop-blur-xl outline-none select-none"
            >
              {options.map((option, index) => {
                const selected = index === selectedIndex
                const focused = index === active
                return (
                  <li
                    key={option.value}
                    id={`${id}-opt-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={selected}
                    onPointerMove={() => setActive(index)}
                    onClick={() => choose(index)}
                    className={`relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 whitespace-nowrap transition-colors ${selected ? 'font-bold text-gold' : 'text-[var(--text-strong)]'} ${focused ? 'bg-white/10' : ''}`}
                  >
                    {selected ? (
                      <span
                        aria-hidden
                        className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-gradient-to-b from-gold to-ember"
                      />
                    ) : null}
                    <span className="flex-1">{option.label}</span>
                    <LuCheck
                      aria-hidden
                      className={`shrink-0 text-gold transition-opacity ${selected ? 'opacity-100' : 'opacity-0'}`}
                    />
                  </li>
                )
              })}
            </motion.ul>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
