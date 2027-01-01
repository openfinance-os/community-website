import { SLACK_JOIN_PLACEMENTS, SLACK_JOIN_URL } from './newsletter';
import { observatoryMenu, type DataMenuGroup } from './observatory-navigation';
import type { NavIconName } from './nav-icons';

export interface SiteNavItem {
  label: string;
  /** Section landing page. A menu-only item (Tools) has none: its label opens the menu. */
  href?: string;
  /** Shown beside the label in the phone menu. */
  icon: NavIconName;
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
        description: 'Licence, certification and steps to go live',
      },
      {
        label: 'Bank guide',
        icon: 'vault',
        href: '/learn/bank-guide',
        description: 'For banks and insurers that hold the accounts',
      },
      {
        label: 'Arcade',
        icon: 'gamepad',
        href: 'https://arcade.openfinance-os.org/?src=learn',
        description: 'A quick game with four new Open Finance questions every day',
        external: true,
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
        label: 'Consent management',
        icon: 'sliders',
        href: '/learn/consent-management',
        description: 'How customers allow, check and stop access',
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
        label: 'Open finance platform',
        icon: 'building',
        href: '/learn/open-finance-platform',
        description: 'What a platform does and who runs the UAE one',
      },
      {
        label: 'Open banking vs open finance',
        icon: 'grid',
        href: '/learn/open-banking-vs-open-finance',
        description: 'What the UAE covers that open banking does not',
      },
      {
        label: 'Global perspective',
        icon: 'globe',
        href: '/global',
        description: 'UK, EU and GCC frameworks beside the UAE',
      },
      {
        label: 'Agentic access',
        icon: 'exchange',
        href: '/learn/agentic',
        description: 'What changes when an AI agent uses a bank account',
      },
    ],
  },
];

/** Tools submenu: the hands-on products, grouped so the bar keeps five items. */
export const toolsMenu: DataMenuGroup[] = [
  {
    heading: 'Try it',
    icon: 'wrench',
    links: [
      {
        label: 'Data Sandbox',
        icon: 'database',
        href: '/data-sandbox',
        description: 'Sample accounts, transactions and insurance payloads for fictional customers',
      },
      {
        label: 'MCP server',
        icon: 'braces',
        href: '/data-sandbox/mcp',
        description: 'Test bank data for Claude, ChatGPT and other AI agents',
      },
      {
        label: 'Back Office',
        icon: 'briefcase',
        href: '/back-office',
        description: 'Consents, disputes, reconciliation and reporting after go-live',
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
 * The header's primary links. Five, in reading order: what is happening
 * (Observatory, News), what you can use (Tools), what you can read (Learn) and
 * who is involved (Community). Everything else sits in a submenu, the Subscribe
 * button, the icon links or the footer.
 */
export const siteNavigation: SiteNavItem[] = [
  {
    label: 'Observatory',
    href: '/observatory',
    id: 'observatory',
    icon: 'pulse',
    menu: observatoryMenu,
  },
  { label: 'News', href: '/updates', id: 'news', icon: 'newspaper', sections: ['/news'] },
  {
    label: 'Tools',
    id: 'tools',
    icon: 'wrench',
    sections: ['/data-sandbox', '/back-office'],
    menu: toolsMenu,
  },
  {
    label: 'Learn',
    href: '/learn',
    id: 'learn',
    icon: 'book-open',
    sections: ['/global'],
    menu: learnMenu,
  },
  {
    label: 'Community',
    href: '/community',
    id: 'community',
    icon: 'people',
    sections: ['/commons', '/about'],
    menu: communityMenu,
  },
];

/** The id of the item whose section contains `path`; the longest matching prefix wins. */
export function activeNavId(
  path: string,
  items: SiteNavItem[] = siteNavigation
): string | undefined {
  const inSection = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
  return items
    .flatMap((item) =>
      [item.href, ...(item.sections ?? [])]
        .filter((prefix): prefix is string => Boolean(prefix))
        .map((prefix) => ({ item, prefix }))
    )
    .filter(({ prefix }) => inSection(prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]?.item.id;
}
