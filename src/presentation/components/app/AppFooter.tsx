import { FaGithub } from 'react-icons/fa6'
import { useI18n } from '@/presentation/providers/I18nContext'

export function AppFooter() {
  const { t } = useI18n()
  return (
    <footer className="text-muted mx-auto mt-24 flex w-full max-w-6xl flex-col items-center gap-3 border-t border-white/10 px-4 py-8 text-xs">
      <p className="text-center">{t('footer.note')}</p>
      <a
        className="shrink-0 rounded-full p-2 text-2xl transition hover:bg-white/10 hover:text-white"
        href="https://github.com/Uno-Takashi/PGST-DB"
        aria-label={t('footer.source')}
        title={t('footer.source')}
      >
        <FaGithub aria-hidden />
      </a>
      {/* 作り手の名前。固有の表記なので訳さない */}
      <p className="tracking-wide">Powered by U-NOT</p>
    </footer>
  )
}
