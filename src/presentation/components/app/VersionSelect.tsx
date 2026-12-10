import { LuHistory } from 'react-icons/lu'
import { Dropdown } from '@/presentation/components/ui/Dropdown'
import { useGameVersion } from '@/presentation/providers/GameVersionContext'
import { useI18n } from '@/presentation/providers/I18nContext'

/** ゲームのバージョンの切り替え。選ぶと、サイト全体がそのバージョンのデータになる。 */
export function VersionSelect({ className = '' }: { className?: string }) {
  const { version, versions, setVersion } = useGameVersion()
  const { t } = useI18n()
  return (
    <Dropdown
      label={t('nav.version')}
      icon={<LuHistory />}
      value={version.id}
      onChange={setVersion}
      options={versions.map((v) => ({ value: v.id, label: v.label }))}
      className={className}
    />
  )
}
