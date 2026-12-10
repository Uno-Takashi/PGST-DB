import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { GiCandleFlame, GiGlassShot, GiScrollUnfurled, GiStairs } from 'react-icons/gi'
import type { MessageKey } from '@/infrastructure/i18n/messages'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { Reveal, RevealItem } from '@/presentation/components/ui/Reveal'
import { useI18n } from '@/presentation/providers/I18nContext'

const MATCH: readonly MessageKey[] = [
  'guide.match.1',
  'guide.match.2',
  'guide.match.3',
  'guide.match.4',
  'guide.match.5',
]
const PROGRESS: readonly MessageKey[] = [
  'guide.progress.1',
  'guide.progress.2',
  'guide.progress.3',
  'guide.progress.4',
]

function Section({
  icon,
  title,
  children,
  wide,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
  /** 2 列の幅いっぱいに広げる。 */
  wide?: boolean
}) {
  return (
    <RevealItem className={`glass-card rounded-3xl p-6 ${wide ? 'lg:col-span-2' : ''}`}>
      <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold">
        <span aria-hidden className="text-gold text-2xl">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </RevealItem>
  )
}

/** 番号つきの手順。番号の玉が順に弾んで出る。 */
function Steps({ keys }: { keys: readonly MessageKey[] }) {
  const { t } = useI18n()
  return (
    <ol className="space-y-3">
      {keys.map((key, i) => (
        <li key={key} className="flex gap-3 text-sm leading-relaxed">
          <motion.span
            aria-hidden
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-hell to-ember text-xs font-black text-white"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 400, damping: 14, delay: 0.1 + i * 0.08 }}
          >
            {i + 1}
          </motion.span>
          <span>{t(key)}</span>
        </li>
      ))}
    </ol>
  )
}

export function GuidePage() {
  const { t } = useI18n()

  return (
    <>
      <PageHeader title={t('guide.title')} lead={t('guide.lead')} icon={<GiScrollUnfurled />} />
      <Reveal className="grid gap-4 lg:grid-cols-2">
        <Section icon={<GiGlassShot />} title={t('guide.match.title')}>
          <Steps keys={MATCH} />
        </Section>
        <Section icon={<GiStairs />} title={t('guide.progress.title')}>
          <Steps keys={PROGRESS} />
        </Section>
        <Section icon={<GiCandleFlame />} title={t('guide.source.title')} wide>
          <ul className="text-muted list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>{t('guide.source.1')}</li>
            <li>{t('guide.source.2')}</li>
          </ul>
        </Section>
      </Reveal>
    </>
  )
}
