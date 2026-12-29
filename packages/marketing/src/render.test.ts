import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AnswerFirstBlock, FaqSection, JsonLdScript } from './index';

describe('server rendering', () => {
  it('escapes a closing script tag inside JSON-LD', () => {
    const html = renderToStaticMarkup(createElement(JsonLdScript, { data: { name: '</script><img>' } }));
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain('<img>');
  });

  it('renders the FAQ list with FAQPage data', () => {
    const html = renderToStaticMarkup(
      createElement(FaqSection, { entity: 'Kit', title: 'FAQ', items: [{ question: 'Q?', answer: 'A.' }] }),
    );
    expect(html).toContain('<dt>Q?</dt><dd>A.</dd>');
    expect(html).toContain('"@type":"FAQPage"');
  });

  it('renders an answer-first pair', () => {
    const html = renderToStaticMarkup(createElement(AnswerFirstBlock, { question: 'Q?', answer: 'A.' }));
    expect(html).toContain('Q?');
    expect(html).toContain('A.');
  });
});
