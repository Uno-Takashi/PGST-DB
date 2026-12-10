import type { MouseEvent, ReactNode } from 'react'
import type { Route } from '@/presentation/routing/routes'
import { hrefOf, useRoute } from '@/presentation/routing/useRoute'

/** サイトの中の移動。ふつうのリンクとして書き、クリックだけ History API で移る (新しいタブで開くのは妨げない)。 */
export function NavLink({
  to,
  children,
  className,
  onNavigate,
  ...rest
}: {
  to: Route
  children: ReactNode
  className?: string
  onNavigate?: () => void
  'aria-current'?: 'page'
  'aria-label'?: string
}) {
  const { navigate } = useRoute()
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to)
    onNavigate?.()
  }
  return (
    <a href={hrefOf(to)} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  )
}
