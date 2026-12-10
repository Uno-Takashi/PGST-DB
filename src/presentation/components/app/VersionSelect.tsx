import { useId } from 'react'
import { LuHistory } from 'react-icons/lu'
import { useGameVersion } from '@/presentation/providers/GameVersionContext'
import { useI18n } from '@/presentation/providers/I18nContext'

/** ゲームのバージョンの切り替え。選ぶと、サイト全体がそのバージョンのデータになる。 */
export function VersionSelect({ className = '' }: { className?: string }) {
  const { version, versions, setVersion } = useGameVersion()
  const { t } = useI18n()
  const id = useId()
  return (
    <div
      className={`glass-card flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${className}`}
      title={t('nav.version.updated', { date: version.updated })}
    >
      <LuHistory aria-hidden className="text-gold" />
      <label htmlFor={id} className="sr-only">
        {t('nav.version')}
      </label>
      <select
        id={id}
        value={version.id}
        onChange={(event) => setVersion(event.target.value)}
        className="cursor-pointer bg-transparent font-semibold outline-none [&>option]:bg-bar-ink"
      >
        {versions.map((v) => (
          <option key={v.id} value={v.id}>
            {v.label}
          </option>
        ))}
      </select>
    </div>
  )
}
