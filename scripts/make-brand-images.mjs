/**
 * SNS のカードの画像とアイコンを作る (public/og.png、icon-*.png、apple-touch-icon.png)。
 *
 * scripts/brand/ の HTML を、手元の Chrome か Edge で画面なしに開いて撮る。
 * できた PNG はリポジトリに入れるので、見た目を変えたときだけ実行すればよい。
 *
 *   pnpm make:brand
 *
 * ブラウザの場所は環境変数 BROWSER で変えられる。
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const candidates = [
  process.env.BROWSER,
  String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`,
  String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]
const browser = candidates.find((file) => file && fs.existsSync(file))
if (!browser) {
  console.error('Chrome か Edge が見つかりません。環境変数 BROWSER で場所を指定してください。')
  process.exit(1)
}

const shots = [
  { page: 'og.html', file: 'og.png', width: 1200, height: 630, scale: 1 },
  // ブラウザの窓は小さくしきれないので、小さいアイコンは 512 の窓を縮めて撮る
  { page: 'icon.html', file: 'icon-512.png', width: 512, height: 512, scale: 1 },
  { page: 'icon.html', file: 'icon-192.png', width: 512, height: 512, scale: 192 / 512 },
  { page: 'icon.html', file: 'apple-touch-icon.png', width: 512, height: 512, scale: 180 / 512 },
]
for (const shot of shots) {
  const target = path.join(root, 'public', shot.file)
  execFileSync(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--force-device-scale-factor=${shot.scale}`,
      `--window-size=${shot.width},${shot.height}`,
      `--screenshot=${target}`,
      pathToFileURL(path.join(root, 'scripts', 'brand', shot.page)).href,
    ],
    { stdio: 'ignore' },
  )
  console.log(
    `${shot.file} (${Math.round(shot.width * shot.scale)}×${Math.round(shot.height * shot.scale)})`,
  )
}
