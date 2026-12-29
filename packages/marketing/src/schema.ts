import type { FaqItem, JsonLd } from './types';

export interface OrganizationInput {
  name: string;
  url: string;
  description: string;
  sameAs?: string[];
  wikidataId?: string;
  knowsAbout?: string[];
  dateModified: string;
  /** Canonical @id other nodes in the graph reference as `publisher`. */
  id: string;
}

export interface WebsiteInput {
  name: string;
  url: string;
  description: string;
  dateModified: string;
  publisherId: string;
}

export interface SoftwareInput {
  name: string;
  url: string;
  description: string;
  applicationCategory: string;
  dateModified: string;
  publisherId: string;
}

export interface WebPageInput {
  name: string;
  description: string;
}

export interface LocalBusinessInput {
  email: string;
  address: {
    addressLocality: string;
    addressRegion: string;
    addressCountry: string;
  };
  /** Only appended to the graph when true — most product pages aren't a LocalBusiness. */
  includeInGraph?: boolean;
}

export interface ProductPageGraphSchemaInput {
  siteUrl: string;
  dateModified: string;
  organization: OrganizationInput;
  website: WebsiteInput;
  software: SoftwareInput;
  faq: FaqItem[];
  webPage: WebPageInput;
  localBusiness?: LocalBusinessInput;
}

/** Builds a schema.org `@graph` JSON-LD document for a product/marketing page. */
export function productPageGraphSchema(input: ProductPageGraphSchemaInput): JsonLd {
  const { organization, website, software, faq, webPage, localBusiness } = input;
  const base = input.siteUrl.replace(/\/$/, '');

  const sameAs = [
    ...(organization.sameAs ?? []),
    ...(organization.wikidataId ? [`https://www.wikidata.org/wiki/${organization.wikidataId}`] : []),
  ];

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': organization.id,
      name: organization.name,
      url: organization.url,
      description: organization.description,
      dateModified: organization.dateModified,
      ...(sameAs.length > 0 ? { sameAs } : {}),
      ...(organization.knowsAbout ? { knowsAbout: organization.knowsAbout } : {}),
    },
    {
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      name: website.name,
      url: website.url,
      description: website.description,
      dateModified: website.dateModified,
      publisher: { '@id': website.publisherId },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${base}/#software`,
      name: software.name,
      url: software.url,
      description: software.description,
      applicationCategory: software.applicationCategory,
      dateModified: software.dateModified,
      publisher: { '@id': software.publisherId },
    },
    {
      '@type': 'WebPage',
      '@id': `${base}/#webpage`,
      name: webPage.name,
      description: webPage.description,
      isPartOf: { '@id': `${base}/#website` },
    },
  ];

  if (faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${base}/#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  if (localBusiness?.includeInGraph) {
    graph.push({
      '@type': 'LocalBusiness',
      '@id': `${base}/#local-business`,
      email: localBusiness.email,
      address: {
        '@type': 'PostalAddress',
        addressLocality: localBusiness.address.addressLocality,
        addressRegion: localBusiness.address.addressRegion,
        addressCountry: localBusiness.address.addressCountry,
      },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
