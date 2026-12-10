import type { Meta, StoryObj } from '@storybook/react-vite'
import { FamRuleCard } from './FamRuleCard'

/** ファムトリック 1 つ。画像がないときは番号を大きく出す。 */
const meta = {
  title: 'FamRule/FamRuleCard',
  component: FamRuleCard,
  args: { index: 0 },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FamRuleCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { rule: { id: 1, name: 'ダブル', description: 'コインと度数が2倍になる。' } },
}

export const LongText: Story = {
  args: {
    index: 13,
    rule: {
      id: 14,
      name: '終杯宣告',
      description:
        '説明がとても長いときに、カードの高さがどう伸びるかを確かめるための作り物の文章です。オーバーキルでしか勝てない。',
    },
  },
}
