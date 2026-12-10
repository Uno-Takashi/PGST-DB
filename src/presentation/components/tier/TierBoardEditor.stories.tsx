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

function card(key: string, name: string, level = '1', showLevel = false): TierCardData {
  return {
    key,
    name,
    src: null,
    level,
    showLevel,
    description: `${name} の効果の説明。Lv ${level} での内容がここに出る。`,
    required: level === 'MAX' ? '上限 − 1' : '3',
  }
}

const CARDS: TierCardData[] = [
  card('1', 'チェック'),
  card('4', '悪魔の祝福'),
  card('9', 'ピューキーキス'),
  card('demon-liver', '悪魔の肝臓'),
  card('long', 'とても長い名前のカード'),
]

/** Lv ごとに 1 枚ずつ並べる表のカード。 */
const LEVEL_CARDS: TierCardData[] = ['チェック', '悪魔の祝福'].flatMap((name, i) =>
  ['1', '2', '3', 'MAX'].map((level, rank) => card(`${i}@${rank}`, name, level, true)),
)

/** 状態を持たせて、実際に動かせるようにする。 */
function Playground({ initial, cards = CARDS }: { initial: TierBoard; cards?: TierCardData[] }) {
  const [board, setBoard] = useState(initial)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <TierBoardEditor
      board={board}
      cards={cards}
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
 * カードに重ねると効果の説明が出る。
 * Storybook では画像なしに固定しているので、ここでは名前の札で出る。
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

/** Lv ごとにカードを分けた表。絵の隅に Lv が出る。 */
export const EveryLevel: Story = {
  args: { initial: moveCard(defaultBoard(), '0@3', 'r0'), cards: LEVEL_CARDS },
}
