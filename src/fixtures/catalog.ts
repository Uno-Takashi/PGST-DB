/**
 * Storybook と単体テスト用の作り物のカタログ。dataset は読まない。
 * 実在の ID と名前を少しだけ使い、崩れやすい形 (長い名前、画像なし) を意図して置ける。
 */
import type { Catalog } from '@/domain/Catalog'
import type { GameTerms } from '@/domain/GameTerms'

export const fixtureCatalog: Catalog = {
  drinks: [
    { id: 10, alcohol: 1, special: false },
    { id: 20, alcohol: 5, special: false },
    { id: 30, alcohol: -3, special: false },
    { id: 40, alcohol: 9, special: true },
  ],
  tricks: [
    { id: 1, special: false, required: [1, 13, 25, 37] },
    {
      id: 4,
      special: true,
      required: [10, 22, 34, 46],
      unlock: { soul: 'SOULS_UNIQUE_GREED01', overkill: false },
    },
    {
      id: 9,
      special: true,
      required: [{ maxMinus: 4 }, { maxMinus: 3 }, { maxMinus: 2 }, null],
      unlock: { soul: 'SOULS_UNIQUE_LUST01', overkill: true },
    },
    { id: 101, special: true, required: [], derived: { family: 'demon-liver', level: 1 } },
    { id: 102, special: true, required: [], derived: { family: 'demon-liver', level: 2 } },
  ],
  famRules: [{ id: 1 }, { id: 14 }],
  souls: [
    { id: 'SOULS_UNIQUE_CHARITY01', rank: 'unique', sin: 'charity', tier: 1 },
    { id: 'SOULS_UNIQUE_GREED01', rank: 'unique', sin: 'greed', tier: 1, unlocks: 4 },
    { id: 'SOULS_UNIQUE_LUST01', rank: 'unique', sin: 'lust', tier: 1, unlocks: 9 },
    { id: 'SOULS_COMMON_GREED05', rank: 'common', sin: 'greed', tier: 5 },
  ],
}

export const fixtureTerms: GameTerms = {
  drinks: { 10: 'ヘルモット', 20: 'ヘルテキーラ', 30: 'お水', 40: 'ヘルスピリタス' },
  tricks: {
    1: 'チェック',
    4: '悪魔の祝福',
    9: 'ピューキーキス',
    101: '悪魔の肝臓 Lv. 1',
    102: '悪魔の肝臓 Lv. 2',
  },
  trickDesc: {
    1: ['火をつけて、グラスひとつの中身を確認する', 'Lv2 の効果', 'Lv3 の効果', 'MAX の効果'],
    4: ['選んだグラスひとつの度数が2倍になる', '3倍', '4倍', '5倍'],
    9: [
      'とても長い効果の文が入ったときにカードの高さがどう伸びるかを確かめるための、作り物の文章です。',
      'b',
      'c',
      'd',
    ],
    101: ['酔い度上昇値を -1する'],
    102: ['酔い度上昇値を -2する'],
  },
  fam_rules: { 1: 'ダブル', 14: '終杯宣告' },
  famRuleDesc: { 1: 'コインと度数が2倍になる。', 14: 'オーバーキルでしか勝てない。' },
  souls: {
    SOULS_UNIQUE_CHARITY01: '慈愛ある魂',
    SOULS_UNIQUE_GREED01: '強欲の魂Ⅰ',
    SOULS_UNIQUE_LUST01: '色欲の魂Ⅰ',
    SOULS_COMMON_GREED05: '強欲の魂Ⅴ',
  },
  glossary: {
    drunkenDeception: '酩酊トリック',
    femmeDeception: 'ファムトリック',
    souls: '魂',
    femme: 'ファム・スール',
    houseSpecial: '特殊酒',
    requiredIntoxication: '必要酔い度',
  },
  languages: { ja: '日本語', en: 'English' },
}
