import { useMemo, useState } from 'react'
import { GiGhost } from 'react-icons/gi'
import { soulGroups, type SoulView } from '@/application/views'
import { stripNumeralSuffix } from '@/domain/GameTerms'
import { SoulChip } from '@/presentation/components/soul/SoulChip'
import { AnimatedGrid } from '@/presentation/components/ui/AnimatedGrid'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { SearchInput } from '@/presentation/components/ui/SearchInput'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'

const GRID = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-4'

function SoulGrid({ souls }: { souls: readonly SoulView[] }) {
  return (
    <AnimatedGrid items={souls} getKey={(s) => s.id} className={GRID}>
      {(soul, index) => <SoulChip soul={soul} index={index} />}
    </AnimatedGrid>
  )
}

/** 魂の一覧。七つの大罪は系統ごとに、それ以外はまとめて並べる。 */
export function SoulsPage() {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => soulGroups(catalog, terms, query), [catalog, terms, query])
  const sins = groups.filter((g) => g.deadly)
  const others = groups.filter((g) => !g.deadly).flatMap((g) => g.souls)

  return (
    <>
      <PageHeader title={game('souls', 'souls.title')} lead={t('souls.lead')} icon={<GiGhost />}>
        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            label={t('search.label')}
            placeholder={t('search.placeholder')}
          />
        </div>
      </PageHeader>
      {groups.length === 0 ? <EmptyState message={t('search.empty')} /> : null}
      {sins.length > 0 ? (
        <section className="mb-12">
          <h2 className="font-display gilded mb-5 inline-block text-2xl font-bold">
            {t('souls.group.sins')}
          </h2>
          <div className="space-y-6">
            {sins.map((group) => (
              <section key={group.sin}>
                <h3 className="mb-2 flex items-baseline gap-2 text-sm font-bold">
                  {stripNumeralSuffix(group.souls[0]?.name ?? group.sin)}
                  <span className="text-muted text-xs font-normal">
                    {t('souls.count', { n: group.souls.length })}
                  </span>
                </h3>
                <SoulGrid souls={group.souls} />
              </section>
            ))}
          </div>
        </section>
      ) : null}
      {others.length > 0 ? (
        <section>
          <h2 className="font-display gilded mb-5 inline-block text-2xl font-bold">
            {t('souls.group.virtues')}
          </h2>
          <SoulGrid souls={others} />
        </section>
      ) : null}
    </>
  )
}
