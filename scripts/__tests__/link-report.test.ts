import { describe, expect, it } from 'vitest';
import { classifyLinks, formatReport } from '../link-report.mjs';

describe('link report', () => {
  const result = classifyLinks({
    error_map: {
      '/w/dist/a/index.html': [
        { url: 'https://a.example/gone', status: { text: '404 Not Found', code: 404 } },
        { url: 'https://b.example/', status: { text: '503 Service Unavailable', code: 503 } },
        { url: 'file:///w/dist/missing', status: { text: 'Cannot find file' } },
      ],
      '/w/dist/b/index.html': [
        { url: 'https://a.example/gone', status: { text: '404 Not Found', code: 404 } },
      ],
    },
    timeout_map: {
      '/w/dist/a/index.html': [{ url: 'https://c.example/', status: { text: 'Timeout' } }],
    },
  });

  it('counts only a confirmed 404 or 410 as gone', () => {
    expect(result.gone.map((link) => link.url)).toEqual(['https://a.example/gone']);
    expect(result.gone[0].pages).toEqual(['a/index.html', 'b/index.html']);
    expect(result.unconfirmed.map((link) => link.url)).toEqual([
      'https://b.example/',
      'https://c.example/',
    ]);
  });

  it('puts gone links first in the report', () => {
    const report = formatReport(result, '');
    expect(report.indexOf('a.example')).toBeLessThan(report.indexOf('b.example'));
  });
});
