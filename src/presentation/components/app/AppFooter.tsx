import { useI18n } from '@/presentation/providers/I18nContext'

export function AppFooter() {
  const { t } = useI18n()
  return (
    <footer className="text-muted mx-auto mt-24 max-w-6xl border-t border-white/10 px-4 py-8 text-xs">
      <p>{t('footer.note')}</p>
      <p className="mt-2">
        <a
          className="underline decoration-white/20 underline-offset-4 hover:text-white"
          href="https://github.com/Uno-Takashi/PGST-DB"
        >
          {t('footer.source')}
        </a>
      </p>
    </footer>
  )
}
