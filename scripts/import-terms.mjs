/**
 * PGST_Stats の asset-extract が作った用語集 (game-terms.json) を、
 * dataset/<バージョン>/terms/<言語>.json に分けて置く。
 *
 * game-terms.json は { <言語>: { drinks, tricks, trickDesc, fam_rules, famRuleDesc, souls, glossary, languages } }
 * の形で、言語ごとの中身がそのままこのサイトの terms になる。
 *
 *   pnpm import:terms                       # 隣の PGST_Stats から、一覧の先頭のバージョンへ
 *   pnpm import:terms <game-terms.json>     # 場所を指定する
 *
 * バージョンは dataset/versions.json の先頭にする。環境変数 PGST_GAME_VERSION で変えられる。
 * 置いたあとは `pnpm run test:dataset` で、形と抜けを確かめる。
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const source = path.resolve(
  process.argv[2] ??
    path.join(root, '..', 'PGST_Stats', 'frontend', 'src', 'i18n', 'game-terms.json'),
)
const versions = JSON.parse(fs.readFileSync(path.join(root, 'dataset', 'versions.json'), 'utf8'))
const version = process.env.PGST_GAME_VERSION ?? versions[0]?.id
// フォルダ名になるので、数字だけ (Steam のビルド ID) を通す
if (!version || !/^\d+$/.test(version)) {
  console.error('バージョンが決まりません。dataset/versions.json を確かめてください。')
  process.exit(1)
}
if (!fs.existsSync(source)) {
  console.error(`用語集が見つかりません: ${source}`)
  process.exit(1)
}

/**
 * キーを文字の順に並べて JSON にする。JSON.stringify は数字のキーを先に数の順で出すので、
 * 取り込み直すたびに並びが変わって差分が読めなくなる。元の用語集と同じ並びに揃える。
 */
function stringify(value, indent = '') {
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    const inner = value.map((item) => `${indent}  ${stringify(item, `${indent}  `)}`)
    return `[\n${inner.join(',\n')}\n${indent}]`
  }
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    if (keys.length === 0) return '{}'
    const inner = keys.map(
      (key) => `${indent}  ${JSON.stringify(key)}: ${stringify(value[key], `${indent}  `)}`,
    )
    return `{\n${inner.join(',\n')}\n${indent}}`
  }
  return JSON.stringify(value)
}

const terms = JSON.parse(fs.readFileSync(source, 'utf8'))
const target = path.join(root, 'dataset', version, 'terms')
fs.mkdirSync(target, { recursive: true })
let count = 0
for (const [locale, value] of Object.entries(terms)) {
  // 言語コードはそのままファイル名になるので、想定した形のものだけを通す
  if (!/^[a-z]{2}(-[a-z0-9]+)?$/.test(locale)) continue
  fs.writeFileSync(path.join(target, `${locale}.json`), `${stringify(value)}\n`)
  count++
}
console.log(`${count} 言語の用語を ${path.relative(root, target)} に置きました。`)
