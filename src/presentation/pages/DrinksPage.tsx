import { useMemo, useState } from 'react'
import { GiBeerBottle } from 'react-icons/gi'
import { drinkViews, type DrinkSort } from '@/application/views'
import { DrinkCard } from '@/presentation/components/drink/DrinkCard'
import { AnimatedGrid } from '@/presentation/components/ui/AnimatedGrid'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { SearchInput } from '@/presentation/components/ui/SearchInput'
import { Segmented } from '@/presentation/components/ui/Segmented'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'

type Kind = 'all' | 'normal' | 'special'

export function DrinksPage() {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<Kind>('all')
  const [sort, setSort] = useState<DrinkSort>('alcoholDesc')

  const drinks = useMemo(
    () =>
      drinkViews(catalog, terms, {
        query,
        sort,
        ...(kind === 'all' ? {} : { special: kind === 'special' }),
      }),
    [catalog, terms, query, sort, kind],
  )
  const strongest = Math.max(0, ...catalog.drinks.map((d) => d.alcohol))

  return (
    <>
      <PageHeader title={t('drinks.title')} lead={t('drinks.lead')} icon={<GiBeerBottle />}>
        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            label={t('search.label')}
            placeholder={t('search.placeholder')}
          />
        </div>
        <Segmented<Kind>
          label={t('drinks.filter.label')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: t('filter.all') },
            { value: 'normal', label: t('drinks.normal') },
            { value: 'special', label: game('houseSpecial', 'drinks.special') },
          ]}
        />
        <Segmented<DrinkSort>
          label={t('sort.label')}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'alcoholDesc', label: t('sort.alcoholDesc') },
            { value: 'alcoholAsc', label: t('sort.alcoholAsc') },
            { value: 'name', label: t('sort.name') },
            { value: 'id', label: t('sort.id') },
          ]}
        />
      </PageHeader>
      {drinks.length === 0 ? (
        <EmptyState message={t('search.empty')} />
      ) : (
        <AnimatedGrid
          items={drinks}
          getKey={(d) => d.id}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          {(drink) => <DrinkCard drink={drink} strongest={strongest} />}
        </AnimatedGrid>
      )}
    </>
  )
}
