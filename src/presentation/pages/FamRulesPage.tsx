import { useMemo, useState } from 'react'
import { GiDevilMask } from 'react-icons/gi'
import { famRuleViews } from '@/application/views'
import { FamRuleCard } from '@/presentation/components/famRule/FamRuleCard'
import { AnimatedGrid } from '@/presentation/components/ui/AnimatedGrid'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { SearchInput } from '@/presentation/components/ui/SearchInput'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'

export function FamRulesPage() {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  const [query, setQuery] = useState('')
  const rules = useMemo(() => famRuleViews(catalog, terms, query), [catalog, terms, query])

  return (
    <>
      <PageHeader
        title={game('femmeDeception', 'famRules.title')}
        lead={t('famRules.lead')}
        icon={<GiDevilMask />}
      >
        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            label={t('search.label')}
            placeholder={t('search.placeholder')}
          />
        </div>
      </PageHeader>
      {rules.length === 0 ? (
        <EmptyState message={t('search.empty')} />
      ) : (
        <AnimatedGrid
          items={rules}
          getKey={(r) => r.id}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(rule, index) => <FamRuleCard rule={rule} index={index} />}
        </AnimatedGrid>
      )}
    </>
  )
}
