/*
 * 📜 CODEBASE LAW: SYSTEMATIC SPECIFICATION-BASED TESTING — see logger/CLAUDE.md pattern.
 * Spec for generateRobotsTxt(config):
 *
 * Variables:
 *   - rules: { userAgent: string; allow?: string[]; disallow?: string[] }[]
 *   - sitemap?: string | string[]
 *   - host?: string
 *
 * Partitions & boundaries:
 *   - single rule, allow only
 *   - single rule, disallow only
 *   - single rule with both allow and disallow (disallow lines follow allow lines)
 *   - multiple rules -> each gets its own User-agent block
 *   - rule with neither allow nor disallow -> just the User-agent line
 *   - no sitemap -> no Sitemap: line
 *   - sitemap as a single string -> one Sitemap: line
 *   - sitemap as an array -> one Sitemap: line per entry, in order
 *   - host provided -> Host: line included
 *   - output always ends with exactly one trailing newline
 */
import { generateRobotsTxt } from './robots';

describe('generateRobotsTxt', () => {
  test('single rule with allow only', () => {
    const out = generateRobotsTxt({ rules: [{ userAgent: '*', allow: ['/'] }] });
    expect(out).toBe('User-agent: *\nAllow: /\n');
  });

  test('single rule with disallow only', () => {
    const out = generateRobotsTxt({ rules: [{ userAgent: '*', disallow: ['/admin'] }] });
    expect(out).toBe('User-agent: *\nDisallow: /admin\n');
  });

  test('a rule with both allow and disallow orders allow lines before disallow lines', () => {
    const out = generateRobotsTxt({
      rules: [{ userAgent: '*', allow: ['/'], disallow: ['/admin', '/api'] }],
    });
    expect(out).toBe('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n');
  });

  test('multiple rules each get their own User-agent block', () => {
    const out = generateRobotsTxt({
      rules: [
        { userAgent: '*', allow: ['/'] },
        { userAgent: 'GPTBot', disallow: ['/'] },
      ],
    });
    expect(out).toBe('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n');
  });

  test('a rule with neither allow nor disallow emits only the User-agent line', () => {
    const out = generateRobotsTxt({ rules: [{ userAgent: '*' }] });
    expect(out).toBe('User-agent: *\n');
  });

  test('no sitemap means no Sitemap line', () => {
    const out = generateRobotsTxt({ rules: [{ userAgent: '*', allow: ['/'] }] });
    expect(out).not.toContain('Sitemap:');
  });

  test('a single sitemap string produces one Sitemap line', () => {
    const out = generateRobotsTxt({
      rules: [{ userAgent: '*', allow: ['/'] }],
      sitemap: 'https://example.com/sitemap.xml',
    });
    expect(out).toBe('User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\n');
  });

  test('an array of sitemaps produces one Sitemap line per entry in order', () => {
    const out = generateRobotsTxt({
      rules: [{ userAgent: '*', allow: ['/'] }],
      sitemap: ['https://example.com/sitemap-1.xml', 'https://example.com/sitemap-2.xml'],
    });
    expect(out).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap-1.xml\nSitemap: https://example.com/sitemap-2.xml\n'
    );
  });

  test('a host is emitted as its own Host line', () => {
    const out = generateRobotsTxt({
      rules: [{ userAgent: '*', allow: ['/'] }],
      host: 'example.com',
    });
    expect(out).toBe('User-agent: *\nAllow: /\n\nHost: example.com\n');
  });

  test('output always ends with exactly one trailing newline, never a blank line', () => {
    const out = generateRobotsTxt({ rules: [{ userAgent: '*', allow: ['/'] }] });
    expect(out.endsWith('\n')).toBe(true);
    expect(out.endsWith('\n\n')).toBe(false);
  });
});
