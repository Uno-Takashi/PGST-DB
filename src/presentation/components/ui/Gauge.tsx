import { motion } from 'motion/react'

/** 画面に入ると伸びるゲージ。`ratio` は 0〜1。 */
export function Gauge({
  ratio,
  className,
  barClassName = 'bg-gradient-to-r from-gold via-ember to-hell',
  label,
}: {
  ratio: number
  className?: string
  barClassName?: string
  /** 読み上げ用。値を文で渡す。 */
  label: string
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      className={`h-2 overflow-hidden rounded-full bg-white/8 ${className ?? ''}`}
    >
      <motion.div
        className={`h-full rounded-full ${barClassName}`}
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(ratio, 0) * 100}%` }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 60, damping: 16, delay: 0.1 }}
      />
    </div>
  )
}
