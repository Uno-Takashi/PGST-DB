import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

/** お酒の水面の高さ (SVG の座標)。空のときはグラスの底より下、満ちたときは口の少し下。 */
const EMPTY = 158
const FULL = 70

/**
 * 3 つのショットグラスにお酒が注がれ、真ん中の 1 つが光って飲み干される (GSAP のタイムライン)。装飾。
 *
 * お酒の形そのものは動かさず、見える範囲 (切り抜き) の上の端を上下させる。
 * 形を縦に縮めると、中身が丸ごと下へ抜けていくように見えてしまうため。
 */
export function ShotGlasses() {
  const root = useRef<SVGSVGElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
        tl.set('.level', { attr: { y: EMPTY } })
          .from('.glass', { y: 40, opacity: 0, stagger: 0.15, duration: 0.6, ease: 'back.out(2)' })
          .to(
            '.level',
            { attr: { y: FULL }, stagger: 0.25, duration: 0.9, ease: 'power2.out' },
            '-=0.2',
          )
          .to('.glass-1', { y: -14, duration: 0.35, ease: 'power2.out' }, '+=0.3')
          .to('.glow-1', { opacity: 1, duration: 0.3 }, '<')
          .to('.glass-1', {
            rotate: -18,
            transformOrigin: '50% 100%',
            duration: 0.4,
            ease: 'power1.inOut',
          })
          // 飲むにつれて水面が下がっていく
          .to('.level-1', { attr: { y: EMPTY }, duration: 1.1, ease: 'power1.inOut' }, '<0.1')
          .to('.glass-1', { rotate: 0, y: 0, duration: 0.4 })
          .to('.glow-1', { opacity: 0, duration: 0.4 }, '<')
          .to('.glass', { opacity: 0, y: -10, stagger: 0.08, duration: 0.4 }, '+=0.6')
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const glasses = [
    { x: 20, color: '#7ee8a6' },
    { x: 120, color: '#ff3d6e' },
    { x: 220, color: '#f2c14e' },
  ]
  return (
    <svg ref={root} viewBox="0 0 320 170" className="w-full max-w-md" aria-hidden>
      <defs>
        {glasses.map((g, i) => (
          <linearGradient key={i} id={`liq-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={g.color} stopOpacity="0.95" />
            <stop offset="1" stopColor={g.color} stopOpacity="0.55" />
          </linearGradient>
        ))}
        {glasses.map((g, i) => (
          <radialGradient key={i} id={`glow-${i}`}>
            <stop offset="0" stopColor={g.color} stopOpacity="0.55" />
            <stop offset="0.5" stopColor={g.color} stopOpacity="0.18" />
            <stop offset="1" stopColor={g.color} stopOpacity="0" />
          </radialGradient>
        ))}
        {glasses.map((g, i) => (
          <clipPath key={i} id={`level-${i}`}>
            <rect className={`level level-${i}`} x={g.x} y={FULL} width="80" height="100" />
          </clipPath>
        ))}
      </defs>
      <ellipse cx="160" cy="160" rx="150" ry="6" fill="rgb(0 0 0 / 0.5)" />
      {/* 光はグラスの後ろに置く。グラスの中に入れると、傾けたときに光の形まで一緒に傾いてしまう */}
      {glasses.map((g, i) => (
        <ellipse
          key={i}
          className={`glow-${i}`}
          cx={g.x + 40}
          cy="95"
          rx="70"
          ry="80"
          fill={`url(#glow-${i})`}
          opacity="0"
        />
      ))}
      {glasses.map((g, i) => (
        <g key={i} className={`glass glass-${i}`}>
          <path
            d={`M${g.x + 12} 70 H${g.x + 68} L${g.x + 62} 148 Q${g.x + 40} 154 ${g.x + 18} 148 Z`}
            fill={`url(#liq-${i})`}
            clipPath={`url(#level-${i})`}
          />
          <path
            d={`M${g.x + 6} 30 H${g.x + 74} L${g.x + 64} 150 Q${g.x + 40} 158 ${g.x + 16} 150 Z`}
            fill="rgb(255 255 255 / 0.06)"
            stroke="rgb(255 255 255 / 0.55)"
            strokeWidth="2.5"
          />
          <path
            d={`M${g.x + 14} 40 L${g.x + 20} 135`}
            stroke="rgb(255 255 255 / 0.35)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  )
}
