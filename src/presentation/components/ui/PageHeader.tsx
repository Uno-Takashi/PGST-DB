import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { SplitTitle } from './SplitTitle'

/** ページの見出し。見出しが 1 文字ずつ浮かび、説明が後から出る。 */
export function PageHeader({
  title,
  lead,
  icon,
  children,
}: {
  title: string
  lead: string
  icon?: ReactNode
  /** 見出しの下に置く操作 (検索・絞り込み)。 */
  children?: ReactNode
}) {
  return (
    <header className="mb-8 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {icon ? (
          <motion.span
            aria-hidden
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="text-gold flex size-11 items-center justify-center rounded-2xl bg-white/5 text-2xl"
          >
            {icon}
          </motion.span>
        ) : null}
        <SplitTitle
          text={title}
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        />
      </div>
      <motion.p
        className="text-muted max-w-2xl text-sm leading-relaxed sm:text-base"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        {lead}
      </motion.p>
      {children ? (
        <motion.div
          className="flex flex-wrap items-center gap-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          {children}
        </motion.div>
      ) : null}
    </header>
  )
}
