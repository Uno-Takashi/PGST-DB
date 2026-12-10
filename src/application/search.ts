/**
 * 名前・効果の文での絞り込み。どの言語でも同じに動くよう、大文字と小文字、
 * 全角と半角、カタカナとひらがなの違いを無視する。
 */

/** 比べるための形にそろえる。 */
export function normalize(text: string): string {
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      // カタカナ → ひらがな (ァ〜ヶ)
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/** 空白で区切った語がすべて含まれていれば一致。 */
export function matches(query: string, fields: readonly (string | undefined)[]): boolean {
  const words = normalize(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const haystack = normalize(fields.filter(Boolean).join(' '))
  return words.every((w) => haystack.includes(w))
}
