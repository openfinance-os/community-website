/**
 * Inner SVG markup for the navigation icons (see NavIcon.astro). Drawn for this
 * site on a 24px grid; shapes only, no fills.
 */
export const NAV_ICONS = {
  // Group headings
  pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  database:
    '<ellipse cx="12" cy="5.5" rx="8" ry="2.75"/><path d="M4 5.5v13c0 1.5 3.6 2.75 8 2.75s8-1.25 8-2.75v-13"/><path d="M4 12c0 1.5 3.6 2.75 8 2.75s8-1.25 8-2.75"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h13l-2.5 4 2.5 4H5"/>',
  book: '<path d="M5 3.5h14v17H5z"/><path d="M9 3.5v17"/><path d="M12.5 8h3.5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  people:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.4c1.8.9 3 2.9 3 5.6"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',

  // Observatory
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  exchange: '<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>',
  document: '<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
  building:
    '<path d="M3 10l9-6 9 6"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8"/><path d="M3 21h18"/>',
  flask:
    '<path d="M9 3h6"/><path d="M10 3v6.5L4.7 18.4A1.7 1.7 0 0 0 6.2 21h11.6a1.7 1.7 0 0 0 1.5-2.6L14 9.5V3"/><path d="M7.5 15h9"/>',
  compare: '<path d="M4 8h6v12H4zM14 4h6v16h-6z"/>',
  download: '<path d="M12 3v12M7 10.5l5 5 5-5"/><path d="M4 20.5h16"/>',
  sliders:
    '<path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M21 18h-.5"/><circle cx="16" cy="6" r="2.25"/><circle cx="10" cy="12" r="2.25"/><circle cx="18" cy="18" r="2.25"/>',

  // Learn
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13"/>',
  vault:
    '<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.25"/><path d="M12 8.25v1.5M12 13.25v1.5M7 19v2M17 19v2"/>',
  braces:
    '<path d="M8.5 3.5h-1a2 2 0 0 0-2 2V10a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4.5a2 2 0 0 0 2 2h1"/><path d="M15.5 3.5h1a2 2 0 0 1 2 2V10a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4.5a2 2 0 0 1-2 2h-1"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M12 14v3.5"/>',
  checklist: '<path d="M4 7l2 2 3.5-4M4 16l2 2 3.5-4"/><path d="M13.5 7H20M13.5 16H20"/>',
  'book-open':
    '<path d="M12 6.5c-2-1.5-5-2-8.5-2v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14c-3.5 0-6.5.5-8.5 2z"/><path d="M12 6.5v14"/>',
  question:
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.700 2.200c-.8.400-1.200 1-1.200 1.800"/><path d="M12 17h.01"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3.200 3.400 3.200 14.600 0 18M12 3c-3.200 3.400-3.200 14.600 0 18"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2V7"/><path d="M3 13h18"/>',

  gamepad:
    '<path d="M7.5 7h9a5 5 0 0 1 4.9 4l.8 4.5a2.6 2.6 0 0 1-4.7 2L16 15.5H8L6.5 17.5a2.6 2.6 0 0 1-4.7-2l.8-4.5a5 5 0 0 1 4.9-4z"/><path d="M8.5 9.5v3M7 11h3M15 11h.01M17.5 11h.01"/>',

  // Top-level sections (phone menu)
  newspaper:
    '<path d="M4 5h13v14.5H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8.5a2 2 0 0 1-2 2"/><path d="M7.5 9h6M7.5 12.5h6M7.5 16h4"/>',
  wrench:
    '<path d="M14.5 6.5a4 4 0 0 1 5-3.8l-2.6 2.6.4 2.4 2.4.4 2.6-2.6a4 4 0 0 1-5.4 4.6L8.5 18.5a2.1 2.1 0 0 1-3-3l8.4-8.4a4 4 0 0 1 .6-.6z"/>',

  // Community
  chat: '<path d="M4 5h16v11H10l-6 4.5z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
} as const;

export type NavIconName = keyof typeof NAV_ICONS;
