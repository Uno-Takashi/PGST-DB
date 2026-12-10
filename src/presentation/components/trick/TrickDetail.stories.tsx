import type { Meta, StoryObj } from '@storybook/react-vite'
import { trickViews } from '@/application/views'
import { fixtureCatalog, fixtureTerms } from '@/fixtures/catalog'
import { TrickDetail } from './TrickDetail'

const views = trickViews(fixtureCatalog, fixtureTerms, { query: '', filter: 'all' })
const view = (key: string) => {
  const found = views.find((v) => v.key === key)
  if (!found) throw new Error(`fixture に ${key} がありません`)
  return found
}

/** トリックの詳細。Lv を切り替えると絵が裏返り、効果の文と必要酔い度の強調が変わる。 */
const meta = {
  title: 'Trick/TrickDetail',
  component: TrickDetail,
} satisfies Meta<typeof TrickDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Unlock: Story = { args: { view: view('4') } }

/** オーバーキルでの勝利も要るもの。 */
export const UnlockWithOverkill: Story = { args: { view: view('9') } }

/** 派生カード。Lv ごとに別のカードを切り替える。 */
export const Derived: Story = { args: { view: view('demon-liver') } }
