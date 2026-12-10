import { motion, useReducedMotion } from 'motion/react'
import { useMemo } from 'react'

/** 背景の煙と、ゆっくり昇る泡。装飾なので読み上げからは外す。 */
export function BarAmbience() {
  const reduce = useReducedMotion()
  // 位置と速さは種を固定して決める (描き直しで泡が跳ばないように)
  const bubbles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1
        return {
          left: r(1) * 100,
          size: 4 + r(2) * 10,
          duration: 14 + r(3) * 16,
          delay: -r(4) * 30,
        }
      }),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-1/3 -left-1/4 size-[70vmax] animate-smoke rounded-full bg-[radial-gradient(circle,rgb(255_61_110/0.16),transparent_60%)]" />
      <div className="absolute -right-1/4 -bottom-1/3 size-[65vmax] animate-smoke rounded-full bg-[radial-gradient(circle,rgb(167_123_255/0.16),transparent_60%)] [animation-delay:-11s]" />
      <div className="absolute top-1/3 left-1/3 size-[40vmax] animate-smoke rounded-full bg-[radial-gradient(circle,rgb(242_193_78/0.07),transparent_60%)] [animation-delay:-5s]" />
      {reduce
        ? null
        : bubbles.map((b, i) => (
            <motion.span
              key={i}
              className="absolute bottom-[-20px] rounded-full border border-white/15 bg-white/5"
              style={{ left: `${b.left}%`, width: b.size, height: b.size }}
              animate={{ y: ['0vh', '-115vh'], x: [0, 14, -10, 6], opacity: [0, 0.8, 0.6, 0] }}
              transition={{
                duration: b.duration,
                delay: b.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.55))]" />
    </div>
  )
}
