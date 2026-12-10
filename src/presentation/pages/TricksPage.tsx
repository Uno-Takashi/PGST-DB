import { useCallback, useMemo, useState } from 'react'
import { GiCardJoker } from 'react-icons/gi'
import { findTrickView, trickViews, type TrickFilter } from '@/application/views'
import { TrickCard } from '@/presentation/components/trick/TrickCard'
import { TrickDetail } from '@/presentation/components/trick/TrickDetail'
import { AnimatedGrid } from '@/presentation/components/ui/AnimatedGrid'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { Modal } from '@/presentation/components/ui/Modal'
import { PageHeader } from '@/presentation/components/ui/PageHeader'
import { SearchInput } from '@/presentation/components/ui/SearchInput'
import { Segmented } from '@/presentation/components/ui/Segmented'
import { useData } from '@/presentation/providers/DataContext'
import { useI18n } from '@/presentation/providers/I18nContext'
import { useRoute } from '@/presentation/routing/useRoute'

/** 酩酊トリックの一覧。`detailKey` があれば、その詳細を一覧の上に重ねて開く。 */
export function TricksPage({ detailKey }: { detailKey?: string }) {
  const { t, game, terms } = useI18n()
  const { catalog } = useData()
  const { navigate } = useRoute()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<TrickFilter>('all')

  const all = useMemo(
    () => trickViews(catalog, terms, { query: '', filter: 'all' }),
    [catalog, terms],
  )
  const views = useMemo(
    () => trickViews(catalog, terms, { query, filter }),
    [catalog, terms, query, filter],
  )
  const detail = detailKey === undefined ? undefined : findTrickView(all, detailKey)
  const close = useCallback(() => navigate({ page: 'tricks' }, { keepScroll: true }), [navigate])

  return (
    <>
      <PageHeader
        title={game('drunkenDeception', 'tricks.title')}
        lead={t('tricks.lead')}
        icon={<GiCardJoker />}
      >
        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            label={t('search.label')}
            placeholder={t('search.placeholder')}
          />
        </div>
        <Segmented<TrickFilter>
          label={t('tricks.filter.label')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('filter.all') },
            { value: 'starter', label: t('tricks.filter.starter') },
            { value: 'unlock', label: t('tricks.filter.unlock') },
            { value: 'derived', label: t('tricks.filter.derived') },
          ]}
        />
      </PageHeader>
      {views.length === 0 ? (
        <EmptyState message={t('search.empty')} />
      ) : (
        <AnimatedGrid
          items={views}
          getKey={(v) => v.key}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(view) => <TrickCard view={view} />}
        </AnimatedGrid>
      )}
      <Modal
        open={detail !== undefined}
        onClose={close}
        label={detail?.name ?? ''}
        closeLabel={t('detail.close')}
      >
        {detail ? <TrickDetail key={detail.key} view={detail} /> : null}
      </Modal>
    </>
  )
}
