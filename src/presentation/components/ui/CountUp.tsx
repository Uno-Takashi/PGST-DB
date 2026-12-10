import { animate, useInView, useMotionValue, useTransform, motion } from 'motion/react'
import { useEffect, useRef } from 'react'

/** 画面に入ると 0 から数え上がる数字。 */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const value = useMotionValue(0)
  const rounded = useTransform(value, (v) => Math.round(v).toString())
  useEffect(() => {
    if (!inView) return
    const controls = animate(value, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [inView, to, value])
  return (
    <motion.span ref={ref} className={className} aria-label={String(to)}>
      {rounded}
    </motion.span>
  )
}
