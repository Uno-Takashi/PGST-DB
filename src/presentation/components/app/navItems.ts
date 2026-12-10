import type { IconType } from 'react-icons'
import {
  GiBeerBottle,
  GiCardJoker,
  GiDevilMask,
  GiGhost,
  GiPodium,
  GiScrollUnfurled,
} from 'react-icons/gi'
import type { MessageKey } from '@/infrastructure/i18n/messages'
import type { Page } from '@/presentation/routing/routes'

/** ヘッダーとホームに並べるページ。glossary はゲームに訳がある言葉 (あればそちらを出す)。 */
export const NAV_ITEMS: readonly {
  page: Exclude<Page, 'home'>
  label: MessageKey
  glossary?: string
  icon: IconType
}[] = [
  { page: 'drinks', label: 'nav.drinks', icon: GiBeerBottle },
  { page: 'tricks', label: 'nav.tricks', glossary: 'drunkenDeception', icon: GiCardJoker },
  { page: 'tier', label: 'nav.tier', icon: GiPodium },
  { page: 'famRules', label: 'nav.famRules', glossary: 'femmeDeception', icon: GiDevilMask },
  { page: 'souls', label: 'nav.souls', glossary: 'souls', icon: GiGhost },
  { page: 'guide', label: 'nav.guide', icon: GiScrollUnfurled },
]
