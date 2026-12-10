import { useId } from 'react'
import { LuLanguages } from 'react-icons/lu'
import { LOCALES, isLocale } from '@/infrastructure/i18n/locales'
import { useI18n } from '@/presentation/providers/I18nContext'

/** 表示言語の切り替え。言語の名前はゲームの文言 (その言語自身での名前) を使う。 */
export function LanguageSelect() {
  const { locale, setLocale, t, terms } = useI18n()
  const id = useId()
  return (
    <div className="glass-card flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs">
      <LuLanguages aria-hidden className="text-gold" />
      <label htmlFor={id} className="sr-only">
        {t('nav.language')}
      </label>
      <select
        id={id}
        value={locale}
        onChange={(event) => isLocale(event.target.value) && setLocale(event.target.value)}
        className="max-w-28 cursor-pointer truncate bg-transparent font-semibold outline-none sm:max-w-none [&>option]:bg-bar-ink"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {terms.languages[l] ?? l}
          </option>
        ))}
      </select>
    </div>
  )
}
