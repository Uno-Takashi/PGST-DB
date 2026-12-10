/**
 * ゲームから取り出した画像を public/game/<バージョン>/ に置く。
 *
 * 画像は著作物なのでリポジトリには入れない (.gitignore)。手元に取り出した画像が
 * あるときだけ、このスクリプトで写して使う。画像がなくてもサイトは動き、
 * 絵の代わりに名前の札が出る。
 *
 * バージョンは dataset/versions.json の先頭にする。環境変数 PGST_GAME_VERSION で変えられる。
 *
 *   pnpm sync:game                 # 既定の場所 (隣の PGST_Stats) から写す
 *   pnpm sync:game <画像のフォルダ>  # 場所を指定する (環境変数 PGST_GAME_ASSETS でも可)
 *
 * 写し元のフォルダは次の形を想定する (PGST_Stats の tools/asset-extract が作る):
 *
 *   manifest.json            { drinks: {<id>: ...}, tricks: {...}, fam_rules: {...} }
 *   drinks/<id>.webp
 *   tricks/<id>.webp         Lv2〜MAX は <id>-lv<n>.webp
 *   fam_rules/<id>.webp
 */
import fs from 'node:fs'
import path from 'node:path'

const KINDS = ['drinks', 'tricks', 'fam_rules']
const root = path.resolve(import.meta.dirname, '..')
const source = path.resolve(
  process.argv[2] ??
    process.env.PGST_GAME_ASSETS ??
    path.join(root, '..', 'PGST_Stats', 'frontend', 'public', 'game'),
)
const versions = JSON.parse(fs.readFileSync(path.join(root, 'dataset', 'versions.json'), 'utf8'))
const version = process.env.PGST_GAME_VERSION ?? versions[0]?.id
// フォルダ名になるので、数字だけ (Steam のビルド ID) を通す
if (!version || !/^\d+$/.test(version)) {
  console.error('バージョンが決まりません。dataset/versions.json を確かめてください。')
  process.exit(1)
}
const target = path.join(root, 'public', 'game', version)

const manifestPath = path.join(source, 'manifest.json')
if (!fs.existsSync(manifestPath)) {
  console.error(`manifest.json が見つかりません: ${source}`)
  console.error('ゲームの画像を取り出したフォルダを引数で渡してください。')
  process.exit(1)
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
// manifest に載っていて、実際にファイルがあるものだけを写す (サイトは manifest を信じて画像を取りに行く)
const copied = {}
let count = 0
fs.rmSync(target, { recursive: true, force: true })
for (const kind of KINDS) {
  copied[kind] = {}
  fs.mkdirSync(path.join(target, kind), { recursive: true })
  for (const [id, name] of Object.entries(manifest[kind] ?? {})) {
    // ID はそのままファイル名になるので、想定した形のものだけを通す
    if (!/^[\w-]+$/.test(id)) continue
    const file = path.join(source, kind, `${id}.webp`)
    if (!fs.existsSync(file)) continue
    fs.copyFileSync(file, path.join(target, kind, `${id}.webp`))
    copied[kind][id] = name
    count++
  }
}
fs.writeFileSync(path.join(target, 'manifest.json'), `${JSON.stringify(copied, null, 2)}\n`)
console.log(`${count} 枚の画像を ${path.relative(root, target)} に置きました。`)
