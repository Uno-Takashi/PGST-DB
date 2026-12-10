import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import {
  defaultBoard,
  moveCard,
  removeRow,
  shiftRow,
  updateRow,
  type TierBoard,
} from '@/application/tierList'
import { TierBoardEditor } from './TierBoardEditor'
import type { TierCardData } from './tierCardData'

const CARDS: TierCardData[] = [
  { key: '1', name: 'チェック', src: null },
  { key: '4', name: '悪魔の祝福', src: null },
  { key: '9', name: 'ピューキーキス', src: null },
  { key: 'demon-liver', name: '悪魔の肝臓', src: null },
  { key: 'long', name: 'とても長い名前のカード', src: null },
]

/** 状態を持たせて、実際に動かせるようにする。 */
function Playground({ initial }: { initial: TierBoard }) {
  const [board, setBoard] = useState(initial)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <TierBoardEditor
      board={board}
      cards={CARDS}
      selected={selected}
      onSelect={setSelected}
      onMove={(key, to, index) => {
        setBoard((b) => moveCard(b, key, to, index))
        setSelected(null)
      }}
      onRowLabel={(id, label) => setBoard((b) => updateRow(b, id, { label }))}
      onRowColor={(id) =>
        setBoard((b) => {
          const row = b.rows.find((r) => r.id === id)
          return row ? updateRow(b, id, { color: row.color + 1 }) : b
        })
      }
      onRowShift={(id, delta) => setBoard((b) => shiftRow(b, id, delta))}
      onRowRemove={(id) => setBoard((b) => removeRow(b, id))}
    />
  )
}

/**
 * Tier 表の編集画面。カードはドラッグするか、押して選んでから置きたい段を押して動かす。
 * ゲームの画像はリポジトリにないので、ここでは名前の札で出る。
 */
const meta = {
  title: 'Tier/TierBoardEditor',
  component: Playground,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Playground>

export default meta
type Story = StoryObj<typeof meta>

/** 何も並べていない最初の状態。 */
export const Empty: Story = { args: { initial: defaultBoard() } }

/** いくつか並べ、段の名前を変えた状態。 */
export const Ranked: Story = {
  args: {
    initial: updateRow(
      moveCard(moveCard(moveCard(defaultBoard(), '4', 'r0'), '1', 'r0'), '9', 'r2'),
      'r4',
      { label: '使わない' },
    ),
  },
}
