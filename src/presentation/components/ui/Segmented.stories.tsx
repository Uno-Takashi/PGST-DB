import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Segmented } from './Segmented'

const OPTIONS = [
  { value: 'all', label: 'すべて' },
  { value: 'starter', label: '最初から' },
  { value: 'unlock', label: '魂で解放' },
  { value: 'derived', label: '派生カード' },
]

function Playground() {
  const [value, setValue] = useState('all')
  return <Segmented label="種類" value={value} options={OPTIONS} onChange={setValue} />
}

/** 並んだ選択肢から 1 つを選ぶ。選んだものの背景が滑って移る。 */
const meta = {
  title: 'UI/Segmented',
  component: Playground,
} satisfies Meta<typeof Playground>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
