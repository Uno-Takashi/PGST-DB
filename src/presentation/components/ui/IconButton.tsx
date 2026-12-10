import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** アイコンだけのボタン。名前は読み上げに出す (title のツールチップはキーボードやタッチで読めないので使わない)。 */
export function IconButton({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.85 }}
      className={`text-muted rounded-full p-1.5 transition-colors select-none hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent ${className ?? ''}`}
    >
      {children}
    </motion.button>
  )
}
