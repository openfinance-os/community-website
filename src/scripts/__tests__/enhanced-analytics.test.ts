import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initEnhancedAnalytics } from '../enhanced-analytics';

function createDomStubs(options: { withPosthog?: boolean } = {}) {
  const windowListeners: Record<string, Array<(event?: unknown) => void>> = {};
  const documentListeners: Record<string, Array<(event?: unknown) => void>> = {};
  const capture = vi.fn();
  const register = vi.fn();

  class MockPerformanceObserver {
    observe = vi.fn();
    disconnect = vi.fn();
  }

  const windowStub: Record<string, any> = {
    PerformanceObserver: MockPerformanceObserver,
    location: {
      pathname: '/observatory/',
      search: '',
      hostname: 'openfinance-os.org',
      href: 'https://openfinance-os.org/observatory/',
    },
    innerHeight: 900,
    scrollY: 0,
    addEventListener: vi.fn((type: string, handler: (event?: unknown) => void) => {
      windowListeners[type] = windowListeners[type] || [];
      windowListeners[type].push(handler);
    }),
    removeEventListener: vi.fn(),
    sessionStorage: {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
    },
    localStorage: {
      length: 0,
      key: vi.fn(() => null),
      removeItem: vi.fn(),
    },
  };

  if (options.withPosthog) {
    windowStub.posthog = { capture, register };
  }

  const documentStub: Record<string, any> = {
    readyState: 'complete',
    visibilityState: 'visible',
    referrer: '',
    cookie: '',
    documentElement: { scrollHeight: 2000 },
    addEventListener: vi.fn((type: string, handler: (event?: unknown) => void) => {
      documentListeners[type] = documentListeners[type] || [];
      documentListeners[type].push(handler);
    }),
  };

  const performanceStub = {
    getEntriesByType: vi.fn((type: string) => {
      if (type === 'navigation') {
        return [
          {
            startTime: 0,
            requestStart: 10,
            responseStart: 60,
            domInteractive: 150,
            domComplete: 280,
            loadEventEnd: 350,
          },
        ];
      }
      return [];
    }),
  };

  vi.stubGlobal('window', windowStub);
  vi.stubGlobal('document', documentStub);
  vi.stubGlobal('performance', performanceStub);
  vi.stubGlobal('PerformanceObserver', MockPerformanceObserver);
  vi.stubGlobal('navigator', { connection: { effectiveType: '4g' } });

  return { windowStub, documentStub, windowListeners, documentListeners, capture, register };
}

describe('initEnhancedAnalytics', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('stops polling for PostHog after the retry cap when PostHog is unavailable', () => {
    createDomStubs({ withPosthog: false });

    initEnhancedAnalytics();

    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(6000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('captures page_performance when initialized after document load completes', () => {
    const { capture } = createDomStubs({ withPosthog: true });

    initEnhancedAnalytics();
    vi.advanceTimersByTime(3000);

    const perfCalls = capture.mock.calls.filter(([event]) => event === 'page_performance');
    expect(perfCalls).toHaveLength(1);
    expect(perfCalls[0][1]).toMatchObject({
      page_path: '/observatory/',
      ttfb: 50,
      dom_interactive: 150,
      dom_complete: 280,
      load_time: 350,
      connection_type: '4g',
    });
  });

  it('flushes page_performance once on pagehide and avoids duplicate sends', () => {
    const { capture, windowListeners } = createDomStubs({ withPosthog: true });

    initEnhancedAnalytics();
    windowListeners.pagehide?.forEach((handler) => handler());
    vi.advanceTimersByTime(4000);

    const perfCalls = capture.mock.calls.filter(([event]) => event === 'page_performance');
    expect(perfCalls).toHaveLength(1);
  });
});
