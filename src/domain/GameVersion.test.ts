import { describe, expect, it } from 'vitest'
import { pickVersion, sortVersions, type GameVersion } from './GameVersion'

const version = (id: string, updated: string): GameVersion => ({
  id,
  label: `Build ${id}`,
  buildId: id,
  updated,
})

describe('sortVersions', () => {
  it('配信日の新しい順。同じ日はビルド ID の大きい順', () => {
    const sorted = sortVersions([
      version('100', '2026-01-01'),
      version('300', '2026-03-01'),
      version('250', '2026-03-01'),
    ])
    expect(sorted.map((v) => v.id)).toEqual(['300', '250', '100'])
  })
})

describe('pickVersion', () => {
  const versions = [version('300', '2026-03-01'), version('100', '2026-01-01')]

  it('ID が合うものを返す', () => {
    expect(pickVersion(versions, '100').id).toBe('100')
  })

  it('知らない ID や指定なしなら最新', () => {
    expect(pickVersion(versions, 'x').id).toBe('300')
    expect(pickVersion(versions, null).id).toBe('300')
  })

  it('1 つもなければ止める', () => {
    expect(() => pickVersion([], null)).toThrow()
  })
})
