import { useState } from 'react'
import { LuImageOff } from 'react-icons/lu'
import { useI18n } from '@/presentation/providers/I18nContext'

/**
 * ゲームから取り出した画像。ふわっと出す。
 *
 * 出し方は CSS のアニメーションに任せる。読み込みの完了 (onLoad) を待って出す作りでは、
 * 読み終えているのに見えないままの画像が出ることがあった。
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
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className={`animate-fade-in h-full w-full object-contain ${imgClassName ?? ''}`}
      />
    </div>
  )
}
