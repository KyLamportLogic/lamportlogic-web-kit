export interface RobotsTxtRule {
  userAgent: string;
  allow?: string[];
  disallow?: string[];
}

export interface RobotsTxtConfig {
  rules: RobotsTxtRule[];
  sitemap?: string | string[];
  host?: string;
}

/** Produces a robots.txt string from a canonical allow/disallow config. */
export function generateRobotsTxt(config: RobotsTxtConfig): string {
  const ruleBlocks = config.rules.map((rule) => {
    const lines = [`User-agent: ${rule.userAgent}`];
    for (const path of rule.allow ?? []) lines.push(`Allow: ${path}`);
    for (const path of rule.disallow ?? []) lines.push(`Disallow: ${path}`);
    return lines.join('\n');
  });

  const sections = [ruleBlocks.join('\n\n')];

  if (config.host) {
    sections.push(`Host: ${config.host}`);
  }

  const sitemaps = Array.isArray(config.sitemap)
    ? config.sitemap
    : config.sitemap
      ? [config.sitemap]
      : [];
  if (sitemaps.length > 0) {
    sections.push(sitemaps.map((sm) => `Sitemap: ${sm}`).join('\n'));
  }

  return sections.filter(Boolean).join('\n\n') + '\n';
}
