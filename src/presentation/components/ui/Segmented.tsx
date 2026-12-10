import { motion } from 'motion/react'
import { useId } from 'react'

/** 並んだ選択肢から 1 つを選ぶ。選んだものの背景が滑って移る。 */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  /** 読み上げ用のまとまりの名前。 */
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const layoutId = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="glass-card inline-flex flex-wrap gap-1 rounded-full p-1 select-none"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${selected ? 'text-bar-night' : 'text-muted hover:text-white'}`}
          >
            {selected ? (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-gold to-ember"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
