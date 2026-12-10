import { useCallback, useSyncExternalStore } from 'react'
import { parseRoute, routePath, type Route } from './routes'

const BASE = import.meta.env.BASE_URL

/** base を除いた、スラッシュの付かないパス。 */
function currentPath(): string {
  const path = window.location.pathname
  const rest = path.startsWith(BASE) ? path.slice(BASE.length) : path.replace(/^\//, '')
  return rest
    .replace(/\/+$/, '')
    .replace(/\.html$/, '')
    .replace(/^index$/, '')
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

export function hrefOf(route: Route): string {
  return `${BASE}${routePath(route)}`
}

/** 現在地と、ページを移る操作。History API だけで動く (サーバーの設定が要らない)。 */
export function useRoute() {
  const path = useSyncExternalStore(subscribe, currentPath, () => '')
  const navigate = useCallback(
    (route: Route, options?: { replace?: boolean; keepScroll?: boolean }) => {
      const url = hrefOf(route) + window.location.search
      if (options?.replace) window.history.replaceState(null, '', url)
      else window.history.pushState(null, '', url)
      window.dispatchEvent(new PopStateEvent('popstate'))
      if (!options?.keepScroll) window.scrollTo({ top: 0 })
    },
    [],
  )
  return { route: parseRoute(path), navigate }
}
