/**
 * ゲームから取り出した文言 (1 言語分)。dataset/terms/<言語>.json の形。
 * キーはゲームの ID (お酒・トリック・ファムトリックは数値の文字列、魂は SoulID)。
 */
export type GameTerms = {
  readonly drinks: Readonly<Record<string, string>>
  readonly tricks: Readonly<Record<string, string>>
  /** トリックの効果の文。Lv1〜MAX の順 (派生カードは 1 つ)。 */
  readonly trickDesc: Readonly<Record<string, readonly string[]>>
  readonly fam_rules: Readonly<Record<string, string>>
  readonly famRuleDesc: Readonly<Record<string, string>>
  readonly souls: Readonly<Record<string, string>>
  /** ゲーム内の UI の言葉 (酩酊トリック、ファム・スール など)。 */
  readonly glossary: Readonly<Record<string, string>>
  /** 各言語の、その言語での名前。 */
  readonly languages: Readonly<Record<string, string>>
}

/** 派生カードの名前は「悪魔の肝臓 Lv. 1」のように Lv が付いている。束ねて見せるときは外す。 */
export function stripLevelSuffix(name: string): string {
  return name.replace(/\s*Lv\.?\s*(\d+|MAX)\s*$/i, '').trim()
}

/** 魂の名前の末尾の番号 (Ⅰ〜Ⅹ、言語によっては I〜X) を外す。系統の見出しに使う。 */
export function stripNumeralSuffix(name: string): string {
  return name.replace(/\s*[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\s*$|\s+[IVX]+\s*$/, '').trim()
}
