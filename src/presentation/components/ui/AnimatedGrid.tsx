import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * 絞り込みや並べ替えで中身が変わる一覧。消えるものは縮んで消え、残るものは滑って詰まる。
 * 最初に出るときは順に浮かび上がる。
 */
export function AnimatedGrid<T>({
  items,
  getKey,
  children,
  className,
}: {
  items: readonly T[]
  getKey: (item: T) => string | number
  children: (item: T, index: number) => ReactNode
  className: string
}) {
  return (
    <ul className={className}>
      <AnimatePresence mode="popLayout" initial>
        {items.map((item, index) => (
          <motion.li
            key={getKey(item)}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 26,
              delay: Math.min(index, 12) * 0.03,
            }}
          >
            {children(item, index)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
