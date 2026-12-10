import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  // ヘッダーが public/favicon.svg を参照するので、Storybook からも配信する。
  staticDirs: ['../public'],
  // vite.config.ts の、サイトのページごとの HTML と sitemap を書き出すプラグインは外す。
  // 付けたままだと、Storybook の出力先にサイトのページが混ざり、index.html も書き換わる。
  viteFinal: (config) => ({
    ...config,
    plugins: (config.plugins ?? []).filter(
      (plugin) =>
        !(
          plugin &&
          'name' in plugin &&
          (plugin.name === 'prerender-pages' || plugin.name === 'seo-files')
        ),
    ),
  }),
}

export default config
