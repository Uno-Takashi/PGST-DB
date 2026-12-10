import { motion } from 'motion/react'
import type { DrinkView } from '@/application/views'
import { alcoholRatio, type AlcoholBand } from '@/domain/Drink'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { GameImage } from '@/presentation/components/ui/GameImage'
import { Gauge } from '@/presentation/components/ui/Gauge'
import { TiltCard } from '@/presentation/components/ui/TiltCard'

/** 度数の区分ごとの色。 */
export const BAND_STYLE: Record<AlcoholBand, { text: string; glow: string; bar: string }> = {
  chaser: { text: 'text-chaser', glow: 'rgb(92 200 242 / 0.35)', bar: 'bg-chaser' },
  light: {
    text: 'text-absinthe',
    glow: 'rgb(126 232 166 / 0.3)',
    bar: 'bg-gradient-to-r from-absinthe to-gold',
  },
  strong: {
    text: 'text-ember',
    glow: 'rgb(255 138 61 / 0.35)',
    bar: 'bg-gradient-to-r from-gold to-ember',
  },
  deadly: {
    text: 'text-hell',
    glow: 'rgb(255 61 110 / 0.45)',
    bar: 'bg-gradient-to-r from-ember to-hell',
  },
}

/** お酒 1 本のカード。ボトルがゆれ、度数のゲージが伸びる。 */
export function DrinkCard({ drink, strongest }: { drink: DrinkView; strongest: number }) {
  const { t, game } = useI18n()
  const { image } = useData()
  const style = BAND_STYLE[drink.band]
  return (
    <TiltCard glow={style.glow} className="glass-card h-full rounded-3xl">
      <article className="flex h-full flex-col p-4 [transform:translateZ(20px)]">
        <div className="relative mx-auto mb-3 h-40 w-full">
          <div
            aria-hidden
            className={`absolute inset-x-6 bottom-0 h-6 rounded-[50%] blur-xl ${style.bar} opacity-40`}
          />
          <GameImage
            src={image('drinks', drink.id)}
            alt=""
            className="h-full w-full animate-bob"
            imgClassName="drop-shadow-[0_10px_18px_rgb(0_0_0/0.6)]"
          />
        </div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-tight font-bold">{drink.name}</h3>
          {drink.special ? (
            <span className="shrink-0 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-bold text-gold">
              {game('houseSpecial', 'drinks.special')}
            </span>
          ) : null}
        </div>
        <div className="mt-auto pt-3">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-muted text-xs">{t('drinks.alcohol')}</span>
            <motion.span
              className={`font-display text-3xl font-black tabular-nums ${style.text}`}
              initial={{ scale: 0.5, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 300, damping: 12 }}
            >
              {drink.alcohol > 0 ? `+${drink.alcohol}` : drink.alcohol}
            </motion.span>
          </div>
          <Gauge
            ratio={alcoholRatio(drink.alcohol, strongest)}
            barClassName={style.bar}
            label={`${t('drinks.alcohol')} ${drink.alcohol}`}
          />
          <p className={`mt-2 text-xs font-semibold ${style.text}`}>
            {t(`drinks.band.${drink.band}`)}
          </p>
        </div>
      </article>
    </TiltCard>
  )
}
