import { motion } from 'motion/react'
import { GiBrokenBottle } from 'react-icons/gi'
import { NavLink } from '@/presentation/components/app/NavLink'
import { useI18n } from '@/presentation/providers/I18nContext'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <motion.span
        aria-hidden
        className="text-hell text-7xl"
        initial={{ rotate: -40, y: -60, opacity: 0 }}
        animate={{ rotate: [-40, 12, -6, 0], y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      >
        <GiBrokenBottle />
      </motion.span>
      <h1 className="font-display text-3xl font-bold">{t('notFound.title')}</h1>
      <NavLink
        to={{ page: 'home' }}
        className="rounded-full bg-gradient-to-r from-hell to-ember px-6 py-3 font-bold text-white"
      >
        {t('notFound.back')}
      </NavLink>
    </div>
  )
}
