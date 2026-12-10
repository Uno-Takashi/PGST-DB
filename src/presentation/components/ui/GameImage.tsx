import { motion } from 'motion/react'
import { useState } from 'react'
import { LuImageOff } from 'react-icons/lu'
import { useI18n } from '@/presentation/providers/I18nContext'

/**
 * ゲームから取り出した画像。読み込めたらふわっと出す。
 * 画像がない (取り出していない・読み込みに失敗した) ときは空の枠を出す。
 */
export function GameImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string | null
  /** 装飾なら空にする (隣に名前が書いてあるとき)。 */
  alt: string
  className?: string
  imgClassName?: string
}) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  if (src === null || failed) {
    return (
      <div
        className={`text-muted flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/10 text-[10px] ${className ?? ''}`}
      >
        <LuImageOff aria-hidden className="text-lg opacity-60" />
        <span>{t('image.missing')}</span>
      </div>
    )
  }
  return (
    <div className={`relative ${className ?? ''}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        initial={false}
        animate={loaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.4 }}
        className={`h-full w-full object-contain ${imgClassName ?? ''}`}
      />
    </div>
  )
}
