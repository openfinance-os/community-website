import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { initEnhancedAnalytics } from '../../scripts/enhanced-analytics';
import { analyticsVersion } from '../analytics-version';
import { renderWatchContent } from '../watch-document';

const bootstrap = readFileSync('public/analytics/posthog.js', 'utf8');

function browser(host = 'openfinance-os.org', path = '/observatory/watch/') {
  const listeners: Record<string, (event: unknown) => void> = {};
  const scripts: unknown[] = [];
  class Element {}
  const globals: Record<string, any> = {
    Element,
    URL,
    Intl,
    AbortSignal,
    fetch: async () => new Response('ip=192.0.2.7\nloc=DK\ntls=TLSv1.3\n'),
    location: { hostname: host, pathname: path, href: `https://${host}${path}` },
    document: {
      createElement: () => ({}),
      getElementsByTagName: () => [
        { parentNode: { insertBefore: (script: unknown) => scripts.push(script) } },
      ],
      addEventListener: (type: string, handler: (event: unknown) => void) => {
        listeners[type] = handler;
      },
      getElementById: (id: string) => (id === 'operations' ? {} : null),
      querySelector: (selector: string) =>
        selector === '[data-not-found]' && path === '/no-such-page' ? {} : null,
    },
  };
  globals.window = globals;
  const context = vm.createContext(globals);
  const run = () => vm.runInContext(bootstrap, context);
  const click = (href: string, nav = false) => {
    const target = new Element() as Element & { closest: () => unknown };
    target.closest = () => ({ getAttribute: () => href, closest: () => nav });
    listeners.click?.({ target });
  };
  return { globals, scripts, run, click };
}

describe('standalone Watcher analytics', () => {
  it('gives the script a versioned address, so pages never keep an old security policy', () => {
    expect(analyticsVersion).toMatch(/^[0-9a-f]{10}$/);
    expect(readFileSync('src/layouts/BaseLayout.astro', 'utf8')).toContain(
      '/analytics/posthog.js?v=${analyticsVersion}'
    );
  });

  it.each(['/learn/readiness', '/learn/readiness/'])(
    'does not load analytics or replay on the editable worksheet at %s',
    (path) => {
      const b = browser('openfinance-os.org', path);
      b.run();
      b.run();
      expect(b.scripts).toHaveLength(0);
      expect(b.globals.posthog).toBeUndefined();
      vi.stubGlobal('window', b.globals);
      try {
        expect(() => initEnhancedAnalytics()).not.toThrow();
        expect(b.globals).not.toHaveProperty('__enhancedAnalyticsInitialized');
      } finally {
        vi.unstubAllGlobals();
      }
    }
  );

  it('safely embeds the saved payload and preserves the no-JavaScript briefing', () => {
    const { body, styles } = renderWatchContent();
    expect(body).toContain('Saved Ecosystem Watch briefing');
    expect(body).not.toContain('__DATA__');
    expect(styles).toContain('[data-theme="dark"] .watch-page');
  });

  it('does not add general-site tracking when Watch uses the shared layout', () => {
    const windowStub = { location: { pathname: '/observatory/watch/' } };
    vi.stubGlobal('window', windowStub);
    try {
      expect(() => initEnhancedAnalytics()).not.toThrow();
      expect(windowStub).not.toHaveProperty('__enhancedAnalyticsInitialized');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(['localhost', 'preview.pages.dev', 'demoapp.openfinance-os.org'])(
    'does not load analytics on %s',
    (host) => {
      const b = browser(host);
      b.run();
      expect(b.scripts).toHaveLength(0);
      expect(b.globals.posthog).toBeUndefined();
    }
  );

  it('loads the EU project once with page events and no Watcher replay/autocapture', async () => {
    const b = browser();
    b.run();
    b.run();
    expect(b.globals.posthog._i).toHaveLength(1);
    await vi.waitFor(() => expect(b.scripts).toHaveLength(1));
    expect(b.scripts[0]).toMatchObject({
      async: true,
      crossOrigin: 'anonymous',
      src: 'https://eu-assets.i.posthog.com/static/array.js',
      type: 'text/javascript',
    });
    expect(b.globals.posthog._i).toHaveLength(1);
    expect(b.globals.posthog._i[0][1]).toMatchObject({
      api_host: 'https://eu.i.posthog.com',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
    });
  });

  it('uses the privacy-notice configuration on the main site and avoids Watcher handlers there', () => {
    const b = browser('openfinance-os.org', '/learn/');
    b.run();
    expect(b.globals.posthog._i[0][1]).toEqual({
      api_host: 'https://eu.i.posthog.com',
      ui_host: 'https://eu.posthog.com',
      defaults: '2025-11-30',
      person_profiles: 'identified_only',
      cookieless_mode: 'always',
      disable_session_recording: true,
      disable_surveys: true,
      respect_dnt: true,
      before_send: expect.any(Function),
    });
    b.click('https://example.org/');
    expect(b.globals.posthog).toHaveLength(0);
  });

  it('sends nothing from a device that was left out on /privacy', () => {
    const b = browser('openfinance-os.org', '/learn/');
    const stored: Record<string, string> = { 'do-not-count': '1' };
    b.globals.localStorage = { getItem: (key: string) => stored[key] ?? null };
    b.run();
    expect(b.globals.posthog).toBeUndefined();

    delete stored['do-not-count'];
    b.run();
    const { before_send } = b.globals.posthog._i[0][1];
    expect(before_send({ properties: {} })).not.toBeNull();
    stored['do-not-count'] = '1';
    expect(before_send({ properties: {} })).toBeNull();
  });

  it('adds the country from Cloudflare, and still loads when there is no answer', async () => {
    const seen = async (fetchStub?: () => Promise<Response>) => {
      const b = browser('openfinance-os.org', '/learn/');
      if (fetchStub) b.globals.fetch = fetchStub;
      b.run();
      await vi.waitFor(() => expect(b.scripts).toHaveLength(1));
      const { before_send } = b.globals.posthog._i[0][1];
      expect(before_send(null)).toBeNull();
      return { ...before_send({ properties: { $pathname: '/learn/' } }).properties };
    };
    expect(await seen()).toEqual({
      $pathname: '/learn/',
      $geoip_country_code: 'DK',
      $geoip_country_name: 'Denmark',
    });
    expect(await seen(() => Promise.reject(new Error('offline')))).toEqual({
      $pathname: '/learn/',
    });
  });

  it('reports an address that has no page', () => {
    const b = browser('openfinance-os.org', '/no-such-page');
    b.run();
    expect(JSON.parse(JSON.stringify(b.globals.posthog))).toEqual([
      ['capture', 'page_not_found', { path: '/no-such-page' }],
    ]);
  });

  it('tracks existing section selection and strips query strings from outbound sources', () => {
    const b = browser();
    b.run();
    b.click('#operations', true);
    b.click('#unknown', true);
    b.click('https://example.org/reference?email=private&token=secret#private');
    b.click('mailto:private@example.org');
    expect(JSON.parse(JSON.stringify(b.globals.posthog))).toEqual([
      ['capture', 'watch_section_selected', { section: 'operations' }],
      [
        'capture',
        'watch_source_opened',
        { destination_host: 'example.org', destination_path: '/reference' },
      ],
    ]);
  });
});
