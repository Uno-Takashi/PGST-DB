import type { Meta, StoryObj } from '@storybook/react-vite'
import { trickViews } from '@/application/views'
import { fixtureCatalog, fixtureTerms } from '@/fixtures/catalog'
import { TrickCard } from './TrickCard'

const views = trickViews(fixtureCatalog, fixtureTerms, { query: '', filter: 'all' })
const view = (key: string) => {
  const found = views.find((v) => v.key === key)
  if (!found) throw new Error(`fixture に ${key} がありません`)
  return found
}

/** 一覧のトリック 1 枚。必要酔い度を Lv ごとに並べる。 */
const meta = {
  title: 'Trick/TrickCard',
  component: TrickCard,
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TrickCard>

export default meta
type Story = StoryObj<typeof meta>

/** 最初から使えるカード。 */
export const Starter: Story = { args: { view: view('1') } }

/** 魂で解放するカード。 */
export const Unlock: Story = { args: { view: view('4') } }

/** 必要酔い度が「上限 − n」や不明のもの、効果の文が長いもの。 */
export const MaxMinusAndLongText: Story = { args: { view: view('9') } }

/** 試合中に生まれる派生カード。必要酔い度を持たない。 */
export const Derived: Story = { args: { view: view('demon-liver') } }
