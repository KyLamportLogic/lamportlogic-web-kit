/*
 * Spec for productPageGraphSchema(input): JsonLd
 *
 * Variables: siteUrl, dateModified, organization{name,url,description,
 *   sameAs?,wikidataId?,knowsAbout?,dateModified,id}, website{name,url,
 *   description,dateModified,publisherId}, software{...applicationCategory},
 *   faq: FaqItem[], webPage{name,description}, localBusiness?{email,
 *   address,includeInGraph?}
 *
 * Partitions & boundaries:
 *   - minimal input (empty faq, no sameAs/wikidataId/knowsAbout,
 *     no localBusiness) -> graph has exactly Organization, WebSite,
 *     SoftwareApplication, WebPage; no FAQPage, no LocalBusiness
 *   - non-empty faq -> FAQPage node appended, mainEntity maps 1:1
 *   - localBusiness.includeInGraph true -> LocalBusiness node appended
 *   - localBusiness present but includeInGraph false/omitted -> no
 *     LocalBusiness node
 *   - organization.sameAs only -> sameAs = organization.sameAs verbatim
 *   - organization.wikidataId only -> sameAs = [wikidata URL]
 *   - both sameAs and wikidataId -> sameAs = [...sameAs, wikidata URL]
 *   - neither -> no sameAs key at all
 *   - organization.knowsAbout provided/omitted -> key present/absent
 *   - siteUrl with a trailing slash still produces well-formed #fragment ids
 *   - top-level shape is always { '@context': 'https://schema.org', '@graph': [...] }
 */
import { productPageGraphSchema } from './schema';
import type { FaqItem } from './types';

const baseOrg = {
  name: 'Acme',
  url: 'https://acme.example',
  description: 'Acme does things',
  dateModified: '2026-01-01',
  id: 'https://acme.example/#organization',
};
const baseWebsite = {
  name: 'Acme Site',
  url: 'https://acme.example',
  description: 'Acme site description',
  dateModified: '2026-01-01',
  publisherId: baseOrg.id,
};
const baseSoftware = {
  name: 'Acme App',
  url: 'https://acme.example',
  description: 'Acme app description',
  applicationCategory: 'BusinessApplication',
  dateModified: '2026-01-01',
  publisherId: baseOrg.id,
};
const baseWebPage = { name: 'Acme Home', description: 'Homepage' };

function minimalInput() {
  return {
    siteUrl: 'https://acme.example',
    dateModified: '2026-01-01',
    organization: baseOrg,
    website: baseWebsite,
    software: baseSoftware,
    faq: [] as FaqItem[],
    webPage: baseWebPage,
  };
}

function findNode(graph: Record<string, unknown>[], type: string): Record<string, unknown> {
  const node = graph.find((n) => n['@type'] === type);
  if (!node) throw new Error(`expected a ${type} node in the graph`);
  return node;
}

describe('productPageGraphSchema', () => {
  test('top-level shape is always @context + @graph', () => {
    const out = productPageGraphSchema(minimalInput());
    expect(out['@context']).toBe('https://schema.org');
    expect(Array.isArray(out['@graph'])).toBe(true);
  });

  test('minimal input produces exactly 4 nodes: Organization, WebSite, SoftwareApplication, WebPage', () => {
    const out = productPageGraphSchema(minimalInput());
    const graph = out['@graph'] as Record<string, unknown>[];
    const types = graph.map((node) => node['@type']);
    expect(types).toEqual(['Organization', 'WebSite', 'SoftwareApplication', 'WebPage']);
  });

  test('non-empty faq appends an FAQPage node with a 1:1 mainEntity mapping', () => {
    const faq: FaqItem[] = [
      { question: 'Q1', answer: 'A1' },
      { question: 'Q2', answer: 'A2' },
    ];
    const out = productPageGraphSchema({ ...minimalInput(), faq });
    const graph = out['@graph'] as Record<string, unknown>[];
    const faqNode = findNode(graph, 'FAQPage');
    expect(faqNode.mainEntity).toHaveLength(2);
    expect((faqNode.mainEntity as Record<string, unknown>[])[0]).toEqual({
      '@type': 'Question',
      name: 'Q1',
      acceptedAnswer: { '@type': 'Answer', text: 'A1' },
    });
  });

  test('empty faq does not add an FAQPage node', () => {
    const out = productPageGraphSchema(minimalInput());
    const graph = out['@graph'] as Record<string, unknown>[];
    expect(graph.some((node) => node['@type'] === 'FAQPage')).toBe(false);
  });

  test('localBusiness.includeInGraph true appends a LocalBusiness node', () => {
    const out = productPageGraphSchema({
      ...minimalInput(),
      localBusiness: {
        email: 'hi@acme.example',
        address: { addressLocality: 'Park City', addressRegion: 'UT', addressCountry: 'US' },
        includeInGraph: true,
      },
    });
    const graph = out['@graph'] as Record<string, unknown>[];
    const lb = findNode(graph, 'LocalBusiness');
    expect(lb.email).toBe('hi@acme.example');
    expect(lb.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Park City',
      addressRegion: 'UT',
      addressCountry: 'US',
    });
  });

  test('localBusiness present but includeInGraph false does not add a node', () => {
    const out = productPageGraphSchema({
      ...minimalInput(),
      localBusiness: {
        email: 'hi@acme.example',
        address: { addressLocality: 'Park City', addressRegion: 'UT', addressCountry: 'US' },
        includeInGraph: false,
      },
    });
    const graph = out['@graph'] as Record<string, unknown>[];
    expect(graph.some((node) => node['@type'] === 'LocalBusiness')).toBe(false);
  });

  test('sameAs is built from organization.sameAs alone when no wikidataId is given', () => {
    const out = productPageGraphSchema({
      ...minimalInput(),
      organization: { ...baseOrg, sameAs: ['https://github.com/acme'] },
    });
    const graph = out['@graph'] as Record<string, unknown>[];
    const org = findNode(graph, 'Organization');
    expect(org.sameAs).toEqual(['https://github.com/acme']);
  });

  test('sameAs is built from wikidataId alone when organization.sameAs is omitted', () => {
    const out = productPageGraphSchema({
      ...minimalInput(),
      organization: { ...baseOrg, wikidataId: 'Q12345' },
    });
    const graph = out['@graph'] as Record<string, unknown>[];
    const org = findNode(graph, 'Organization');
    expect(org.sameAs).toEqual(['https://www.wikidata.org/wiki/Q12345']);
  });

  test('sameAs merges organization.sameAs and the wikidataId URL when both are given', () => {
    const out = productPageGraphSchema({
      ...minimalInput(),
      organization: { ...baseOrg, sameAs: ['https://github.com/acme'], wikidataId: 'Q12345' },
    });
    const graph = out['@graph'] as Record<string, unknown>[];
    const org = findNode(graph, 'Organization');
    expect(org.sameAs).toEqual([
      'https://github.com/acme',
      'https://www.wikidata.org/wiki/Q12345',
    ]);
  });

  test('no sameAs key at all when neither organization.sameAs nor wikidataId is given', () => {
    const out = productPageGraphSchema(minimalInput());
    const graph = out['@graph'] as Record<string, unknown>[];
    const org = findNode(graph, 'Organization');
    expect('sameAs' in org).toBe(false);
  });

  test('knowsAbout is included only when provided', () => {
    const withIt = productPageGraphSchema({
      ...minimalInput(),
      organization: { ...baseOrg, knowsAbout: ['a', 'b'] },
    });
    const graphWith = withIt['@graph'] as Record<string, unknown>[];
    const orgWith = findNode(graphWith, 'Organization');
    expect(orgWith.knowsAbout).toEqual(['a', 'b']);

    const without = productPageGraphSchema(minimalInput());
    const graphWithout = without['@graph'] as Record<string, unknown>[];
    const orgWithout = findNode(graphWithout, 'Organization');
    expect('knowsAbout' in orgWithout).toBe(false);
  });

  test('a trailing slash on siteUrl does not produce a double slash in generated #fragment ids', () => {
    const out = productPageGraphSchema({ ...minimalInput(), siteUrl: 'https://acme.example/' });
    const graph = out['@graph'] as Record<string, unknown>[];
    const website = findNode(graph, 'WebSite');
    expect(website['@id']).toBe('https://acme.example/#website');
  });
});
