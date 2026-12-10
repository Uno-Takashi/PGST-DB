/**
 * トリックの Tier 表。利用者が自由に作り替える。
 *
 * - 段 (行) は名前と色を変えられ、足したり消したりできる (最初は S〜D の 5 段)。
 * - 段に並べたカードは、トリックの ID か派生カードの family をキーにする。
 * - どの段にもないカードは「未分類」に残る。
 *
 * URL で共有できるよう、文字列にして読み戻せる (`encodeBoard` / `decodeBoard`)。
 */

/** 段の色の候補。番号で持つ (URL を短くするため、色そのものは載せない)。 */
export const TIER_COLORS = [
  '#ff3d6e',
  '#ff8a3d',
  '#f2c14e',
  '#7ee8a6',
  '#5cc8f2',
  '#a77bff',
  '#f472b6',
  '#94a3b8',
] as const

export const MAX_ROWS = 10
export const MAX_LABEL = 12
export const MAX_TITLE = 40

export type TierRow = {
  readonly id: string
  readonly label: string
  /** TIER_COLORS の番号。 */
  readonly color: number
  readonly keys: readonly string[]
}

export type TierBoard = {
  readonly title: string
  readonly rows: readonly TierRow[]
}

export function defaultBoard(): TierBoard {
  return {
    title: '',
    rows: ['S', 'A', 'B', 'C', 'D'].map((label, i) => ({ id: `r${i}`, label, color: i, keys: [] })),
  }
}

/** カードがいまある段の id。なければ null (未分類)。 */
export function rowOf(board: TierBoard, key: string): string | null {
  return board.rows.find((r) => r.keys.includes(key))?.id ?? null
}

/**
 * カードを段へ動かす。`to` が null なら未分類へ戻す。
 * `index` を渡すとその位置に、渡さなければ段の最後に入れる。
 */
export function moveCard(
  board: TierBoard,
  key: string,
  to: string | null,
  index?: number,
): TierBoard {
  return {
    ...board,
    rows: board.rows.map((row) => {
      const keys = row.keys.filter((k) => k !== key)
      if (row.id === to) {
        const at = index === undefined ? keys.length : Math.max(0, Math.min(index, keys.length))
        keys.splice(at, 0, key)
      }
      return { ...row, keys }
    }),
  }
}

function nextId(board: TierBoard): string {
  let n = board.rows.length
  while (board.rows.some((r) => r.id === `r${n}`)) n++
  return `r${n}`
}

/** 最後に段を足す。上限に達していれば何もしない。 */
export function addRow(board: TierBoard, label: string): TierBoard {
  if (board.rows.length >= MAX_ROWS) return board
  const color = board.rows.length % TIER_COLORS.length
  return {
    ...board,
    rows: [...board.rows, { id: nextId(board), label: label.slice(0, MAX_LABEL), color, keys: [] }],
  }
}

/** 段を消す。並んでいたカードは未分類に戻る。最後の 1 段は消さない。 */
export function removeRow(board: TierBoard, id: string): TierBoard {
  if (board.rows.length <= 1) return board
  return { ...board, rows: board.rows.filter((r) => r.id !== id) }
}

export function updateRow(
  board: TierBoard,
  id: string,
  patch: { label?: string; color?: number },
): TierBoard {
  return {
    ...board,
    rows: board.rows.map((r) =>
      r.id !== id
        ? r
        : {
            ...r,
            ...(patch.label !== undefined ? { label: patch.label.slice(0, MAX_LABEL) } : {}),
            ...(patch.color !== undefined
              ? {
                  color:
                    ((patch.color % TIER_COLORS.length) + TIER_COLORS.length) % TIER_COLORS.length,
                }
              : {}),
          },
    ),
  }
}

/** 段を上下に動かす。`delta` は -1 か 1。 */
export function shiftRow(board: TierBoard, id: string, delta: -1 | 1): TierBoard {
  const i = board.rows.findIndex((r) => r.id === id)
  const j = i + delta
  if (i < 0 || j < 0 || j >= board.rows.length) return board
  const rows = [...board.rows]
  ;[rows[i], rows[j]] = [rows[j] as TierRow, rows[i] as TierRow]
  return { ...board, rows }
}

export function setTitle(board: TierBoard, title: string): TierBoard {
  return { ...board, title: title.slice(0, MAX_TITLE) }
}

/** すべてのカードを未分類に戻す (段の名前と色は残す)。 */
export function clearCards(board: TierBoard): TierBoard {
  return { ...board, rows: board.rows.map((r) => ({ ...r, keys: [] })) }
}

/** 未分類のカード (候補の順を保つ)。 */
export function unrankedKeys(board: TierBoard, allKeys: readonly string[]): string[] {
  const ranked = new Set(board.rows.flatMap((r) => r.keys))
  return allKeys.filter((k) => !ranked.has(k))
}

/* ---- 文字列にする (URL と保存用) ---------------------------------------- */

type Packed = { v: 1; t: string; r: [string, number, ...string[]][] }

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string): string {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

export function encodeBoard(board: TierBoard): string {
  const packed: Packed = {
    v: 1,
    t: board.title,
    r: board.rows.map((r) => [r.label, r.color, ...r.keys]),
  }
  return toBase64Url(JSON.stringify(packed))
}

/**
 * `encodeBoard` の逆。壊れた文字列なら null。
 * 知らないカードのキーと、2 つ目以降の重複は捨てる (古い URL や手で書き換えた URL に耐える)。
 */
export function decodeBoard(text: string, knownKeys: readonly string[]): TierBoard | null {
  let packed: unknown
  try {
    packed = JSON.parse(fromBase64Url(text))
  } catch {
    return null
  }
  if (typeof packed !== 'object' || packed === null) return null
  const { v, t, r } = packed as Partial<Packed>
  if (v !== 1 || !Array.isArray(r) || r.length === 0) return null
  const known = new Set(knownKeys)
  const seen = new Set<string>()
  const rows: TierRow[] = []
  for (const [i, row] of r.slice(0, MAX_ROWS).entries()) {
    if (!Array.isArray(row)) return null
    const [label, color, ...keys] = row
    if (typeof label !== 'string' || typeof color !== 'number') return null
    rows.push({
      id: `r${i}`,
      label: label.slice(0, MAX_LABEL),
      color: Number.isInteger(color) && color >= 0 && color < TIER_COLORS.length ? color : 0,
      keys: keys.filter(
        (k): k is string =>
          typeof k === 'string' && known.has(k) && !seen.has(k) && (seen.add(k), true),
      ),
    })
  }
  return { title: typeof t === 'string' ? t.slice(0, MAX_TITLE) : '', rows }
}
