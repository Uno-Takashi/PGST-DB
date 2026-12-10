import { LuLanguages } from 'react-icons/lu'
import { LOCALES } from '@/infrastructure/i18n/locales'
import { Dropdown } from '@/presentation/components/ui/Dropdown'
import { useI18n } from '@/presentation/providers/I18nContext'

/** 表示言語の切り替え。言語の名前はゲームの文言 (その言語自身での名前) を使う。 */
export function LanguageSelect() {
  const { locale, setLocale, t, terms } = useI18n()
  return (
    <Dropdown
      label={t('nav.language')}
      icon={<LuLanguages />}
      value={locale}
      onChange={setLocale}
      options={LOCALES.map((l) => ({ value: l, label: terms.languages[l] ?? l }))}
    />
  )
}
