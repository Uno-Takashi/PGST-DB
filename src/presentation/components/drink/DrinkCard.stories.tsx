import type { Meta, StoryObj } from '@storybook/react-vite'
import { DrinkCard } from './DrinkCard'

/** お酒 1 本のカード。度数の区分で色が変わり、ゲージが伸びる。 */
const meta = {
  title: 'Drink/DrinkCard',
  component: DrinkCard,
  args: { strongest: 9 },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DrinkCard>

export default meta
type Story = StoryObj<typeof meta>

export const Deadly: Story = {
  args: { drink: { id: 40, alcohol: 9, special: true, name: 'ヘルスピリタス', band: 'deadly' } },
}

export const Strong: Story = {
  args: { drink: { id: 20, alcohol: 5, special: false, name: 'ヘルテキーラ', band: 'strong' } },
}

/** 度数が負のお酒。ゲージは空になる。 */
export const Chaser: Story = {
  args: { drink: { id: 30, alcohol: -3, special: false, name: 'お水', band: 'chaser' } },
}

export const LongName: Story = {
  args: {
    drink: {
      id: 10,
      alcohol: 1,
      special: true,
      name: 'とても長い名前のお酒が来ても崩れないことを確かめる',
      band: 'light',
    },
  },
}
