/** Tier 表を canvas に描いて PNG にする。配置は `layout.ts` が決める。 */
import { IMAGE, layoutTierImage, type Box, type TierImageInput } from './layout'

const FONT =
  "system-ui, -apple-system, 'Segoe UI', 'Hiragino Sans', 'Yu Gothic UI', 'Noto Sans JP', 'Noto Sans CJK JP', 'Malgun Gothic', 'Microsoft JhengHei', sans-serif"
const COLORS = {
  background: '#0c0610',
  row: '#1b0f22',
  rowBorder: 'rgba(255,255,255,0.10)',
  text: '#f8ecf3',
  muted: '#bba6b8',
  labelText: '#160c1b',
  tile: '#2a1736',
  gold: '#f2c14e',
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    // 1 枚読めなくても全体は作る (その札は名前で描く)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function roundRect(ctx: CanvasRenderingContext2D, box: Box, radius: number) {
  ctx.beginPath()
  ctx.roundRect(box.x, box.y, box.w, box.h, radius)
}

/** 幅に収まるまで文字を小さくする。 */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  min: number,
  weight = 800,
) {
  let current = size
  for (; current > min; current -= 2) {
    ctx.font = `${weight} ${current}px ${FONT}`
    if (ctx.measureText(text).width <= maxWidth) break
  }
  ctx.font = `${weight} ${current}px ${FONT}`
}

/** 幅に収まるところで切り、切ったら … を付ける。 */
function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const chars = [...text]
  while (chars.length > 1 && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars.pop()
  return `${chars.join('')}…`
}

/** 幅で折り返す。単語の切れ目がない言語もあるので、文字単位で詰める。 */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const lines: string[] = []
  let line = ''
  for (const char of text) {
    if (line !== '' && ctx.measureText(line + char).width > maxWidth) {
      lines.push(line)
      line = char.trim() === '' ? '' : char
    } else line += char
  }
  if (line !== '') lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  kept[maxLines - 1] = ellipsize(ctx, `${kept[maxLines - 1]}…`, maxWidth)
  return kept
}

export async function renderTierImage(input: TierImageInput): Promise<Blob> {
  const layout = layoutTierImage(input)
  // 高精細の画面でもぼやけないよう 2 倍で描く
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = layout.width * scale
  canvas.height = layout.height * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas を使えません')
  ctx.scale(scale, scale)

  const images = await Promise.all(
    input.rows.map((row) =>
      Promise.all(row.cards.map((card) => (card.src === null ? null : loadImage(card.src)))),
    ),
  )

  // 背景: 夜の色に、店の灯りを 2 つ
  ctx.fillStyle = COLORS.background
  ctx.fillRect(0, 0, layout.width, layout.height)
  for (const [x, y, color] of [
    [0, 0, 'rgba(255,61,110,0.22)'],
    [layout.width, layout.height, 'rgba(167,123,255,0.20)'],
  ] as const) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, layout.width * 0.7)
    glow.addColorStop(0, color)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, layout.width, layout.height)
  }

  ctx.textBaseline = 'middle'
  if (layout.title) {
    ctx.textAlign = 'left'
    fitFont(ctx, input.title, layout.width - IMAGE.padding * 2, 40, 20)
    const gradient = ctx.createLinearGradient(0, 0, layout.width * 0.6, 0)
    gradient.addColorStop(0, '#fff3d0')
    gradient.addColorStop(0.5, '#f2c14e')
    gradient.addColorStop(1, '#ff8a3d')
    ctx.fillStyle = gradient
    ctx.fillText(input.title, layout.title.x, layout.title.y)
  }

  for (const [r, row] of layout.rows.entries()) {
    const source = input.rows[r]
    if (!source) continue

    ctx.save()
    roundRect(ctx, row.box, 18)
    ctx.clip()
    ctx.fillStyle = COLORS.row
    ctx.fillRect(row.box.x, row.box.y, row.box.w, row.box.h)
    ctx.fillStyle = source.color
    ctx.fillRect(row.label.x, row.label.y, row.label.w, row.label.h)
    ctx.restore()
    ctx.strokeStyle = COLORS.rowBorder
    ctx.lineWidth = 1
    roundRect(ctx, row.box, 18)
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.fillStyle = COLORS.labelText
    const labelWidth = row.label.w - 16
    const centerX = row.label.x + row.label.w / 2
    const centerY = row.label.y + row.label.h / 2
    fitFont(ctx, source.label, labelWidth, 56, 24, 900)
    if (ctx.measureText(source.label).width <= labelWidth) {
      ctx.fillText(source.label, centerX, centerY)
    } else {
      // 1 行に収まらない長い名前は、小さい字で折り返す
      ctx.font = `900 20px ${FONT}`
      const lines = wrap(ctx, source.label, labelWidth, 4)
      const top = centerY - ((lines.length - 1) * 26) / 2
      for (const [i, line] of lines.entries()) ctx.fillText(line, centerX, top + i * 26)
    }

    for (const [c, box] of row.cards.entries()) {
      const card = source.cards[c]
      if (!card) continue
      const image = images[r]?.[c] ?? null
      ctx.save()
      roundRect(ctx, box, 10)
      ctx.clip()
      if (image) {
        ctx.drawImage(image, box.x, box.y, box.w, box.h)
      } else {
        ctx.fillStyle = COLORS.tile
        ctx.fillRect(box.x, box.y, box.w, box.h)
        ctx.fillStyle = COLORS.text
        ctx.font = `700 14px ${FONT}`
        const lines = wrap(ctx, card.name, box.w - 12, 5)
        const top = box.y + box.h / 2 - ((lines.length - 1) * 18) / 2
        for (const [i, line] of lines.entries()) ctx.fillText(line, box.x + box.w / 2, top + i * 18)
      }
      ctx.restore()
      if (card.badge) {
        ctx.font = `800 12px ${FONT}`
        const badge = {
          x: box.x + 4,
          y: box.y + 4,
          w: ctx.measureText(card.badge).width + 10,
          h: 18,
        }
        ctx.fillStyle = 'rgba(0,0,0,0.82)'
        roundRect(ctx, badge, 6)
        ctx.fill()
        ctx.fillStyle = COLORS.gold
        ctx.fillText(card.badge, badge.x + badge.w / 2, badge.y + badge.h / 2 + 1)
      }
      if (image) {
        ctx.fillStyle = COLORS.muted
        ctx.font = `600 12px ${FONT}`
        ctx.fillText(
          ellipsize(ctx, card.name, box.w + IMAGE.gap - 4),
          box.x + box.w / 2,
          box.y + box.h + IMAGE.captionHeight / 2 + 2,
        )
      }
    }
  }

  ctx.textAlign = 'right'
  ctx.fillStyle = COLORS.muted
  ctx.font = `600 14px ${FONT}`
  ctx.fillText(input.credit, layout.credit.x, layout.credit.y)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG にできませんでした'))),
      'image/png',
    )
  })
}

/** ブラウザにファイルとして保存させる。 */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  // すぐ破棄すると保存が始まらないブラウザがあるので、少し待つ
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
