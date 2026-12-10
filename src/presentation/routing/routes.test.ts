import { describe, expect, it } from 'vitest'
import { parseRoute, routePath } from './routes'

describe('routes', () => {
  it.each([
    ['', { page: 'home' }],
    ['drinks', { page: 'drinks' }],
    ['fam-tricks', { page: 'famRules' }],
    ['tricks/4', { page: 'tricks', trick: '4' }],
    ['tier', { page: 'tier' }],
    ['drinks/10', { page: 'notFound' }],
    ['nope', { page: 'notFound' }],
  ])('%s', (path, route) => {
    expect(parseRoute(path)).toEqual(route)
  })

  it('パスに戻せる', () => {
    expect(routePath({ page: 'tricks', trick: 'demon-liver' })).toBe('tricks/demon-liver')
    expect(routePath({ page: 'famRules' })).toBe('fam-tricks')
  })
})
