/** Pill row shown at the top of every Observatory page (ObservatoryNav). */
export const observatoryNavigation = [
  { key: 'production', label: 'Production', href: '/observatory' },
  { key: 'watch', label: 'Full Watch', href: '/observatory/watch/' },
  { key: 'flows', label: 'Who calls whom', href: '/observatory/watch/flows/' },
  { key: 'briefing', label: 'Latest briefing', href: '/observatory/briefing/' },
  { key: 'sandbox', label: 'Sandbox directory', href: '/observatory/sandbox' },
  { key: 'coverage', label: 'Coverage & comparison', href: '/observatory/coverage/' },
  { key: 'data', label: 'Datasets', href: '/observatory/data' },
  { key: 'methodology', label: 'Methodology', href: '/observatory/methodology' },
];

export interface DataMenuLink {
  label: string;
  href: string;
  description: string;
  badge?: string;
}

export interface DataMenuGroup {
  heading: string;
  links: DataMenuLink[];
}

/**
 * The Observatory submenu in the site header (desktop dropdown and mobile
 * sub-list). Keep descriptions to what each page shows: directory pages are
 * registrations and published metadata, Watch pages are public-log
 * observations.
 */
export const observatoryMenu: DataMenuGroup[] = [
  {
    heading: 'Activity',
    links: [
      {
        label: 'Ecosystem Watch',
        href: '/observatory/watch/',
        description: 'Standards changes, API traffic and reliability from public sources',
      },
      {
        label: 'Who calls whom',
        href: '/observatory/watch/flows/',
        description:
          'Which TPPs call which banks and insurers, by API calls in the public log over 30 days',
        badge: 'New',
      },
      {
        label: 'Latest briefing',
        href: '/observatory/briefing/',
        description: 'The latest saved Watch summary, with dates and evidence links',
      },
    ],
  },
  {
    heading: 'Directory',
    links: [
      {
        label: 'Production directory',
        href: '/observatory',
        description: 'Production registrations and published API metadata',
      },
      {
        label: 'Sandbox directory',
        href: '/observatory/sandbox',
        description: 'Registrations in the sandbox directory, where participants test',
      },
      {
        label: 'Coverage & comparison',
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
        href: '/observatory/data',
        description: 'Registry snapshots, daily history and a derived changelog',
      },
      {
        label: 'Methodology',
        href: '/observatory/methodology',
        description: 'How the directory metrics are calculated, and their limits',
      },
    ],
  },
];
