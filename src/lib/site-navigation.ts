import { SLACK_JOIN_PLACEMENTS, SLACK_JOIN_URL } from './newsletter';
import { observatoryMenu, type DataMenuGroup } from './observatory-navigation';

export interface SiteNavItem {
  label: string;
  href: string;
  /** Used for element ids: `${id}-menu` and `${id}-menu-mobile`. */
  id: string;
  /** Path prefixes, besides `href`, that mark this item as the current section. */
  sections?: string[];
  menu?: DataMenuGroup[];
}

/** Learn submenu: the guides that were only reachable through the Learn index. */
export const learnMenu: DataMenuGroup[] = [
  {
    heading: 'Start here',
    icon: 'flag',
    links: [
      {
        label: 'Getting started',
        icon: 'compass',
        href: '/learn/getting-started',
        description: 'What UAE Open Finance is and who does what',
      },
      {
        label: 'TPP guide',
        icon: 'code',
        href: '/learn/tpp-guide',
        description: 'For fintechs and other third-party providers',
      },
      {
        label: 'Bank guide',
        icon: 'vault',
        href: '/learn/bank-guide',
        description: 'For banks and insurers that hold the accounts',
      },
    ],
  },
  {
    heading: 'Reference',
    icon: 'book',
    links: [
      {
        label: 'API guide',
        icon: 'braces',
        href: '/learn/api-guide',
        description: 'The API families and how they fit together',
      },
      {
        label: 'V2.2 deadline',
        icon: 'calendar',
        href: '/learn/uae-open-finance-v2-2-deadline',
        description: 'The 31 Dec 2026 Tier-1 deadline explained',
      },
      {
        label: 'Readiness check',
        icon: 'checklist',
        href: '/learn/readiness',
        description: 'Work out where your team stands',
      },
      {
        label: 'Glossary',
        icon: 'book-open',
        href: '/learn/glossary',
        description: 'The terms, in plain English',
      },
      {
        label: 'FAQ',
        icon: 'question',
        href: '/learn/faq',
        description: 'Common questions, answered',
      },
    ],
  },
  {
    heading: 'Wider view',
    icon: 'expand',
    links: [
      {
        label: 'Global perspective',
        icon: 'globe',
        href: '/global',
        description: 'UK, EU and GCC frameworks beside the UAE',
      },
      {
        label: 'Back office',
        icon: 'briefcase',
        href: '/learn/back-office',
        description: 'What running Open Finance takes after go-live',
      },
    ],
  },
];

export const communityMenu: DataMenuGroup[] = [
  {
    heading: 'Take part',
    icon: 'people',
    links: [
      {
        label: 'Join Slack',
        icon: 'chat',
        href: SLACK_JOIN_URL,
        description: 'Where practitioners talk day to day',
        external: true,
        slack: SLACK_JOIN_PLACEMENTS.nav,
      },
      {
        label: 'Contribute',
        icon: 'plus',
        href: '/commons/contribute',
        description: 'Share a tool, template or write-up',
      },
    ],
  },
  {
    heading: 'Shared work',
    icon: 'box',
    links: [
      {
        label: 'Commons',
        icon: 'grid',
        href: '/commons',
        description: 'Tools, references and write-ups from the community',
      },
      {
        label: 'About',
        icon: 'info',
        href: '/about',
        description: 'Who runs this, how it is governed and what it is not',
      },
    ],
  },
];

/**
 * The header's primary links. Five, so they fit at a readable size; everything
 * else sits in a submenu, the Subscribe button, the icon links or the footer.
 */
export const siteNavigation: SiteNavItem[] = [
  { label: 'Observatory', href: '/observatory', id: 'observatory', menu: observatoryMenu },
  { label: 'Learn', href: '/learn', id: 'learn', sections: ['/global'], menu: learnMenu },
  { label: 'Data Sandbox', href: '/data-sandbox', id: 'data-sandbox' },
  { label: 'News', href: '/updates', id: 'news', sections: ['/news'] },
  {
    label: 'Community',
    href: '/community',
    id: 'community',
    sections: ['/commons', '/about'],
    menu: communityMenu,
  },
];

/** The item whose section contains `path`; the longest matching prefix wins. */
export function activeNavHref(
  path: string,
  items: SiteNavItem[] = siteNavigation
): string | undefined {
  const inSection = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
  return items
    .flatMap((item) => [item.href, ...(item.sections ?? [])].map((prefix) => ({ item, prefix })))
    .filter(({ prefix }) => inSection(prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]?.item.href;
}
