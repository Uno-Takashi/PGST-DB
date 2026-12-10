import type { Preview } from '@storybook/react-vite'
// Tailwind CSS + HeroUI のスタイルを Storybook 全体に適用する
import '../src/index.css'
import { fixtureCatalog, fixtureTerms } from '../src/fixtures/catalog'
import { EMPTY_MANIFEST } from '../src/infrastructure/images/gameImages'
import { AppProviders } from '../src/presentation/providers/AppProviders'

const preview: Preview = {
  parameters: {
    layout: 'centered',
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
      },
    },
    // 違反はテストの画面に出すだけで、止めない
    a11y: { test: 'todo' },
  },
  decorators: [
    // アプリ本体と同じ文脈で描く。カタログと文言は dataset ではなく作り物を使うので、
    // ストーリーの意図がデータの中身に縛られず、崩れやすい形 (長い文、画像なし) も置ける。
    // ゲームの画像はリポジトリにないので、画像なしの見た目に固定する。
    (Story) => (
      <AppProviders
        catalog={fixtureCatalog}
        locale="ja"
        terms={fixtureTerms}
        images={EMPTY_MANIFEST}
      >
        <div className="w-full max-w-3xl p-6">
          <Story />
        </div>
      </AppProviders>
    ),
  ],
}

export default preview
