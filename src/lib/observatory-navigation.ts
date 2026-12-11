export interface DataMenuLink {
  label: string;
  href: string;
  description: string;
  badge?: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** Slack invite links carry a placement for the join-click event. */
  slack?: string;
}

/** An Observatory page: `key` is what a page passes as ObservatoryNav's `current`. */
export interface ObservatoryMenuLink extends DataMenuLink {
  key: string;
  /** Short label for the pill row, where the group label supplies the context. */
  pill?: string;
}

export interface ObservatoryMenuGroup {
  heading: string;
  links: ObservatoryMenuLink[];
}

export interface DataMenuGroup {
  heading: string;
  links: DataMenuLink[];
}

/**
 * The Observatory pages, in one place: the submenu in the site header (desktop
 * dropdown and mobile sub-list) and the pill row at the top of every
 * Observatory page (ObservatoryNav) both read this, so names and order cannot
 * drift apart. Activity comes first: it is what changes week to week. Keep
 * "directory" in the directory labels and keep descriptions to what each page shows: directory pages are
 * registrations and published metadata, Watch pages are public-log
 * observations.
 */
export const observatoryMenu: ObservatoryMenuGroup[] = [
  {
    heading: 'Activity',
    links: [
      {
        label: 'Ecosystem Watch',
        key: 'watch',
        href: '/observatory/watch/',
        description: 'Standards changes, API traffic and reliability from public sources',
      },
      {
        label: 'Who calls whom',
        key: 'flows',
        href: '/observatory/watch/flows/',
        description:
          'Which TPPs call which banks and insurers, by API calls in the public log over 30 days',
        badge: 'New',
      },
      {
        label: 'Weekly briefing',
        key: 'briefing',
        href: '/observatory/briefing/',
        description: 'The latest saved weekly Watch summary, with dates and evidence links',
      },
    ],
  },
  {
    heading: 'Directory',
    links: [
      {
        label: 'Production directory',
        key: 'production',
        pill: 'Production',
        href: '/observatory',
        description: 'Production registrations and published API metadata',
      },
      {
        label: 'Sandbox directory',
        key: 'sandbox',
        pill: 'Sandbox',
        href: '/observatory/sandbox',
        description: 'Registrations in the sandbox directory, where participants test',
      },
      {
        label: 'Compare API coverage',
        key: 'coverage',
        pill: 'Compare',
        href: '/observatory/coverage/',
        description: 'Compare registrations by environment, API family and version',
      },
    ],
  },
  {
    heading: 'Open data',
    links: [
      {
        label: 'Datasets',
        key: 'data',
        href: '/observatory/data',
        description: 'Registry snapshots, daily history and a derived changelog',
      },
      {
        label: 'Methodology',
        key: 'methodology',
        href: '/observatory/methodology',
        description: 'How the directory metrics are calculated, and their limits',
      },
    ],
  },
];
