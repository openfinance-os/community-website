// Shared production bootstrap for Astro pages and the standalone Watcher.
// The project token is public. Keep reporting/query credentials out of this file.
(function () {
  if (!['openfinance-os.org', 'www.openfinance-os.org'].includes(window.location.hostname)) return;
  // The editable worksheet must not load autocapture, replay, or page analytics.
  if (/^\/learn\/readiness\/?$/.test(window.location.pathname)) return;
  // Set by the button on /privacy. Browsers that block storage are counted as usual.
  const leftOut = () => {
    try {
      return window.localStorage.getItem('do-not-count') === '1';
    } catch {
      return false;
    }
  };
  if (leftOut()) return;
  window.__analyticsInitialized = window.__analyticsInitialized || {};
  if (window.__analyticsInitialized.productionPostHog) return;
  window.__analyticsInitialized.productionPostHog = true;
  const isWatcher = /^\/observatory\/watch\/?$/.test(window.location.pathname);
  // Cookieless mode drops the IP address before PostHog can look up a country, so ask Cloudflare,
  // which serves this site, on the site's own address. Only the two country letters are used.
  // Visits are counted without a country if there is no answer within a second.
  let country = {};
  const countryKnown = Promise.resolve()
    .then(() => fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(1000) }))
    .then((response) => response.text())
    .then((text) => {
      const code = /^loc=([A-Z]{2})$/m.exec(text)?.[1];
      if (!code || code === 'XX') return;
      country = {
        $geoip_country_code: code,
        $geoip_country_name: new Intl.DisplayNames(['en'], { type: 'region' }).of(code),
      };
    })
    .catch(() => {});

  !(function (t, e) {
    var o, n, p, r;
    e.__SV ||
      (window.posthog && window.posthog.__loaded) ||
      ((window.posthog = e),
      (e._i = []),
      (e.init = function (i, s, a) {
        function g(t, e) {
          var o = e.split('.');
          (2 == o.length && ((t = t[o[0]]), (e = o[1])),
            (t[e] = function () {
              t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
            }));
        }
        p ||
          (((p = t.createElement('script')).type = 'text/javascript'),
          (p.crossOrigin = 'anonymous'),
          (p.async = !0),
          (p.src =
            s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js'),
          (p.onerror = function () {
            p = null;
          }),
          countryKnown.then(function () {
            (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);
          }));
        var u = e;
        for (
          void 0 !== a ? (u = e[a] = []) : (a = 'posthog'),
            (u.people = u.people || []),
            Object.defineProperty(u, 'toString', {
              configurable: !0,
              enumerable: !0,
              writable: !0,
              value: function (t) {
                var e = 'posthog';
                return ('posthog' !== a && (e += '.' + a), t || (e += ' (stub)'), e);
              },
            }),
            Object.defineProperty(u.people, 'toString', {
              configurable: !0,
              enumerable: !0,
              writable: !0,
              value: function () {
                return u.toString(1) + '.people (stub)';
              },
            }),
            (o =
              'init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug'.split(
                ' '
              )),
            (n = 0);
          n < o.length;
          n++
        )
          g(u, o[n]);
        e._i.push([i, s, a]);
      }),
      (e.__SV = 1));
  })(document, window.posthog || []);
  // EU cloud, project 305682, shared with www.middleleap.com: filter by host.
  posthog.init('phc_uX5aZfGT4fK8gyHT8tTyagfDDiKkuekFpy8eiSuHbtK2', {
    api_host: 'https://eu.i.posthog.com',
    ui_host: 'https://eu.posthog.com',
    defaults: '2025-11-30',
    person_profiles: 'identified_only',
    // Privacy notice (/privacy): no cookie, nothing stored in the browser,
    // no session recording, no surveys, and Do Not Track is honoured.
    cookieless_mode: 'always',
    disable_session_recording: true,
    disable_surveys: true,
    respect_dnt: true,
    before_send: (event) =>
      event && !leftOut()
        ? { ...event, properties: { ...event.properties, ...country } }
        : null,
    ...(isWatcher
      ? {
          capture_pageview: true,
          capture_pageleave: true,
          autocapture: false,
        }
      : {}),
  });

  // Broken links and mistyped addresses, so they can be found and fixed.
  if (document.querySelector('[data-not-found]')) {
    window.posthog.capture('page_not_found', { path: window.location.pathname });
  }

  if (!isWatcher) return;
  // Only explicit public navigation events; no free text, payload data or replay.
  document.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (link.closest('.nav') && /^#[a-z0-9_-]{1,64}$/i.test(href || '')) {
      const section = href.slice(1);
      if (document.getElementById(section)) {
        window.posthog.capture('watch_section_selected', { section });
      }
      return;
    }
    try {
      const url = new URL(href, window.location.href);
      if (!['https:', 'http:'].includes(url.protocol)) return;
      if (url.hostname === window.location.hostname) return;
      window.posthog.capture('watch_source_opened', {
        destination_host: url.hostname,
        destination_path: url.pathname.slice(0, 250),
      });
    } catch {
      /* Invalid links must never disrupt navigation. */
    }
  });
})();
