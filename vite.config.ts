/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { parse as parseYaml } from 'yaml'
import {
  latestDatasetDir,
  readSummary,
  readTricks,
  sitePages,
  type PageMeta,
} from './build/pageMeta.ts'
import { renderNotFound, renderPage } from './build/renderPage.ts'
import { ja } from './src/infrastructure/i18n/messages/ja.ts'

const dirname = import.meta.dirname

/** サイト名。title の後ろに付く。画面と揃えるため ja の文言から取る。 */
const SITE_NAME = ja['app.title']

/**
 * dataset の YAML を、ビルド時に解釈して値として取り込む。
 * ブラウザに YAML の解釈器 (約 100 kB) を送らずに済み、開いてからの解釈の時間もなくなる。
 */
function datasetYaml(): Plugin {
  return {
    name: 'dataset-yaml',
    transform(code, id) {
      if (!id.endsWith('.yaml')) return null
      try {
        return { code: `export default ${JSON.stringify(parseYaml(code))}`, map: null }
      } catch (cause) {
        throw new Error(`${id} の YAML を解釈できませんでした: ${String(cause)}`, { cause })
      }
    },
  }
}

/** sitemap.xml と robots.txt をビルド時に作る。ページの一覧は build/pageMeta.ts が持つ。 */
function seoFiles(siteUrl: string, pages: readonly PageMeta[]): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const urls = pages.map((page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`,
      })
    },
  }
}

/**
 * ページごとの HTML を書き出す。なぜ要るかは build/renderPage.ts の冒頭を参照。
 *
 * 1 ページにつき 2 か所へ書くのは、ホスティングによって拡張子なしの URL の解決の仕方が
 * 違うため (`drinks.html` を見るものと `drinks/index.html` を見るもの)。
 * どちらも canonical は 1 つの URL を指す。
 */
function prerenderPages(siteUrl: string, pages: readonly PageMeta[], homeTitle: string): Plugin {
  let outDir = 'dist'
  return {
    name: 'prerender-pages',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const root = path.resolve(dirname, outDir)
      const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
      for (const page of pages) {
        const html = renderPage(template, page, { siteUrl, siteName: SITE_NAME, homeTitle })
        if (page.path === '') {
          fs.writeFileSync(path.join(root, 'index.html'), html)
          continue
        }
        fs.mkdirSync(path.join(root, page.path), { recursive: true })
        fs.writeFileSync(path.join(root, `${page.path}.html`), html)
        fs.writeFileSync(path.join(root, page.path, 'index.html'), html)
      }
      // 実在しない URL 向け。404 のまま返るので、索引には載せない
      fs.writeFileSync(path.join(root, '404.html'), renderNotFound(template))
    },
  }
}

/** .env の値を読む。欠けていたら止める (canonical や sitemap に undefined を入れないため)。 */
function requireEnv(env: Record<string, string>, key: 'VITE_SITE_URL' | 'VITE_BASE_PATH'): string {
  const value = env[key]
  if (value === undefined || value === '') throw new Error(`.env に ${key} がありません`)
  return value
}

export default defineConfig(({ mode }) => {
  // 配信先に依存する値は .env に置く。設定ファイルからは import.meta.env を参照できないので loadEnv で読む。
  const env = loadEnv(mode, dirname, 'VITE_')
  const siteUrl = requireEnv(env, 'VITE_SITE_URL')
  // 入口のページは、サイト名だけだと何のサイトか伝わらないので、ゲームの名前を添える
  const homeTitle = `${SITE_NAME} - ${ja['app.subtitle']}`
  const datasetDir = latestDatasetDir(path.resolve(dirname, 'dataset'))
  const pages = sitePages(readTricks(datasetDir), readSummary(datasetDir))

  return {
    base: requireEnv(env, 'VITE_BASE_PATH'),
    server: {
      // devcontainer のポート転送 (127.0.0.1) から届くよう、すべてのアドレスで待ち受ける
      host: true,
      // Docker の中のブラウザ (playwright) から開いて確かめるとき用
      allowedHosts: ['host.docker.internal'],
    },
    plugins: [
      react(),
      tailwindcss(),
      datasetYaml(),
      prerenderPages(siteUrl, pages, homeTitle),
      seoFiles(siteUrl, pages),
    ],
    build: {
      rolldownOptions: {
        output: {
          // ライブラリは種類ごとに別のファイルにする。アプリを直してもライブラリの
          // ファイル名 (中身のハッシュ) は変わらないので、再訪のときにキャッシュが効く
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              {
                name: 'motion',
                test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/,
              },
              { name: 'gsap', test: /node_modules[\\/](gsap|@gsap)[\\/]/ },
              { name: 'icons', test: /node_modules[\\/]react-icons[\\/]/ },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(dirname, './src'),
      },
    },
    test: {
      projects: [
        // dataset/ の検証。Vite 経由なので loadCatalog の import.meta.glob がそのまま動く
        {
          extends: true,
          test: {
            name: 'dataset',
            environment: 'node',
            include: ['src/**/*.node.test.ts'],
          },
        },
        // ドメイン層・ユースケース・ビルド用の処理の単体テスト (React にも dataset にも依らない)
        {
          extends: true,
          test: {
            name: 'unit',
            environment: 'node',
            include: ['src/**/*.test.ts', 'build/**/*.test.ts'],
            exclude: ['src/**/*.node.test.ts'],
          },
        },
      ],
    },
  }
})
