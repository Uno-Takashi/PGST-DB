/**
 * 手元に入っているゲームのバージョンを読み、dataset/versions.json に足す。
 *
 * バージョンは Steam のビルド ID で表す。ゲームを更新するたびに変わり、Steam が
 * `steamapps/appmanifest_<AppID>.acf` に書いている (配信を受け取った日時も同じファイルにある)。
 * ゲーム独自のバージョン番号は Oodle で圧縮された pak の中にあり、ここでは読めない
 * (pak の Config/DefaultGame.ini の ProjectVersion。読めたら versions.json の label に手で書く。帯に収まるよう短くする)。
 *
 *   pnpm game:version            # 読んで表示するだけ
 *   pnpm game:version --write    # dataset/versions.json に足す (もうあれば何もしない)
 *
 * Steam の場所は環境変数 PGST_STEAM で変えられる (既定は C:\Program Files (x86)\Steam)。
 * 足したあとは、そのビルドから取り出したデータを dataset/<ビルド ID>/ に置く。
 */
import fs from 'node:fs'
import path from 'node:path'

const APP_ID = '4150720'
const root = path.resolve(import.meta.dirname, '..')
const versionsPath = path.join(root, 'dataset', 'versions.json')
const steam = process.env.PGST_STEAM ?? String.raw`C:\Program Files (x86)\Steam`

/** Steam のライブラリのフォルダ (ゲームを別のドライブに入れていることがある)。 */
function libraries() {
  const found = [steam]
  const vdf = path.join(steam, 'steamapps', 'libraryfolders.vdf')
  if (fs.existsSync(vdf)) {
    for (const match of fs.readFileSync(vdf, 'utf8').matchAll(/"path"\s+"([^"]+)"/g))
      // vdf の中では \ が \\ と書かれている
      found.push(match[1].replaceAll('\\\\', '\\'))
  }
  return [...new Set(found)]
}

/** acf の `"key" "value"` を読む。 */
function field(text, key) {
  return new RegExp(`"${key}"\\s+"([^"]*)"`).exec(text)?.[1]
}

const manifest = libraries()
  .map((library) => path.join(library, 'steamapps', `appmanifest_${APP_ID}.acf`))
  .find((file) => fs.existsSync(file))
if (!manifest) {
  console.error(
    `appmanifest_${APP_ID}.acf が見つかりません。Steam の場所を PGST_STEAM で指定してください。`,
  )
  process.exit(1)
}

const text = fs.readFileSync(manifest, 'utf8')
const buildId = field(text, 'buildid')
const lastUpdated = Number(field(text, 'LastUpdated'))
if (!buildId || !/^\d+$/.test(buildId) || !Number.isFinite(lastUpdated) || lastUpdated <= 0) {
  console.error(`${manifest} からビルド ID を読めませんでした。`)
  process.exit(1)
}

const version = {
  id: buildId,
  label: `Build ${buildId}`,
  buildId,
  updated: new Date(lastUpdated * 1000).toISOString().slice(0, 10),
}
console.log(JSON.stringify(version, null, 2))

if (process.argv.includes('--write')) {
  const versions = JSON.parse(fs.readFileSync(versionsPath, 'utf8'))
  if (versions.some((v) => v.id === version.id)) {
    console.log(`dataset/versions.json にはもう ${version.id} があります。`)
  } else {
    fs.writeFileSync(versionsPath, `${JSON.stringify([version, ...versions], null, 2)}\n`)
    console.log(
      `dataset/versions.json に足しました。データを dataset/${version.id}/ に置いてください。`,
    )
  }
}
