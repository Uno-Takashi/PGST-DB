import { motion } from 'motion/react'

/**
 * 1 文字ずつ下から浮かび上がる見出し。
 * 読み上げは文字に分かれないよう、見出し全体に aria-label を付けて中の文字は隠す。
 */
export function SplitTitle({
  text,
  as: Tag = 'h1',
  className,
  delay = 0,
}: {
  text: string
  as?: 'h1' | 'h2'
  className?: string
  delay?: number
}) {
  // 結合文字や絵文字を壊さないよう、書記素単位で分ける
  const chars = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(
    (s) => s.segment,
  )
  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden className="inline-block">
        {chars.map((char, i) => (
          <motion.span
            key={`${i}-${char}`}
            className="inline-block whitespace-pre"
            initial={{ y: '0.6em', opacity: 0, rotateX: -70, filter: 'blur(6px)' }}
            animate={{ y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)' }}
            transition={{ delay: delay + i * 0.035, type: 'spring', stiffness: 260, damping: 22 }}
          >
            {char}
          </motion.span>
        ))}
      </span>
    </Tag>
  )
}
