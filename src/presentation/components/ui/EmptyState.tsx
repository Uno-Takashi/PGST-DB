import { motion } from 'motion/react'
import { GiGlassShot } from 'react-icons/gi'

/** 絞り込みの結果が空のとき。空のグラスがゆれる。 */
export function EmptyState({ message }: { message: string }) {
  return (
    <motion.div
      role="status"
      className="text-muted flex flex-col items-center gap-3 py-16 text-sm"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <motion.span
        aria-hidden
        className="text-5xl opacity-50"
        animate={{ rotate: [-8, 8, -8] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <GiGlassShot />
      </motion.span>
      {message}
    </motion.div>
  )
}
