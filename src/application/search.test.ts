import { describe, expect, it } from 'vitest'
import { matches, normalize } from './search'

describe('search', () => {
  it('カタカナとひらがな、全角と半角、大文字と小文字をそろえる', () => {
    expect(normalize('ヘルモット')).toBe(normalize('へるもっと'))
    expect(normalize('ＬＶ　２')).toBe('lv 2')
  })

  it('空白で区切った語はすべて含まれている必要がある', () => {
    expect(matches('悪魔 2倍', ['悪魔の祝福', '選んだグラスひとつの度数が2倍になる'])).toBe(true)
    expect(matches('悪魔 3杯', ['悪魔の祝福', '選んだグラスひとつの度数が2倍になる'])).toBe(false)
  })

  it('空の検索語はすべてに一致する', () => {
    expect(matches('  ', ['x'])).toBe(true)
  })
})
