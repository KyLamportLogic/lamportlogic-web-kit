import { Fragment } from 'react';
import { JsonLdScript } from './JsonLdScript';
import type { FaqItem } from './types';

export interface FaqSectionProps {
  entity: string;
  title: string;
  items: FaqItem[];
}

/** Accessible FAQ list with JSON-LD FAQPage schema markup.
 *
 * Renders `<dt>`/`<dd>` pairs as direct children of a single `<dl>`
 * (not each wrapped in an extra element) — callers style them with
 * descendant selectors like `[&_dt]:font-semibold` on a wrapping element,
 * which only match direct-descendant-shaped markup like this. */
export function FaqSection({ entity, title, items }: FaqSectionProps) {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    about: entity,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <div data-marketing="faq-section" data-entity={entity}>
      <JsonLdScript data={faqJsonLd} />
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <dl className="[&_dt]:mt-3 [&_dt]:font-semibold [&_dd]:text-muted-foreground">
        {items.map((item, index) => (
          <Fragment key={item.question || index}>
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}

export default FaqSection;
