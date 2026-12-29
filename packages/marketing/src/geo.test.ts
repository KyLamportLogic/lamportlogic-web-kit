/*
 * Spec for definitionalOpener({ entity, category, differentiator }): string
 *   - Returns "{entity} is a {category} that {differentiator}" — no trailing
 *     period (real callers render it as `{opener}.` themselves, so a
 *     trailing period here would double up).
 *   - Boundary: empty differentiator still produces a grammatical sentence
 *     up to "that " (caller's responsibility to supply real content).
 *
 * Spec for islandFaqItem({ entity, question, claim, statistic }): FaqItem
 *   - Returns { question, answer } where answer is self-contained/citable:
 *     it must always restate the entity name, the claim, and the statistic,
 *     because "entity island" answers are meant to stand alone without
 *     surrounding page context (per docs/quality/geo-entity-island-test.md
 *     intent referenced in the package README).
 *   - question passes through unchanged.
 *   - Boundary: claim/statistic with existing trailing punctuation don't
 *     produce doubled punctuation in the join.
 */
import { definitionalOpener, islandFaqItem } from './geo';

describe('definitionalOpener', () => {
  test('composes entity + category + differentiator with no trailing period', () => {
    const out = definitionalOpener({
      entity: 'LamportLogic',
      category: 'software studio named for Leslie Lamport logical clocks',
      differentiator: 'orders AI actions by causality before side effects run',
    });
    expect(out).toBe(
      'LamportLogic is a software studio named for Leslie Lamport logical clocks that orders AI actions by causality before side effects run'
    );
    expect(out.endsWith('.')).toBe(false);
  });

  test('an empty differentiator still yields a well-formed prefix', () => {
    const out = definitionalOpener({ entity: 'X', category: 'Y', differentiator: '' });
    expect(out).toBe('X is a Y that ');
  });
});

describe('islandFaqItem', () => {
  test('passes the question through unchanged', () => {
    const { question } = islandFaqItem({
      entity: 'ExampleApp',
      question: 'What is ExampleApp?',
      claim: 'ExampleApp exports reports as CSV',
      statistic: 'ExampleApp exported 1,200 reports in this test fixture.',
    });
    expect(question).toBe('What is ExampleApp?');
  });

  test('the answer restates the entity, then the claim, then the statistic', () => {
    const { answer } = islandFaqItem({
      entity: 'ExampleApp',
      question: 'What is ExampleApp?',
      claim: 'ExampleApp exports reports as CSV',
      statistic: 'ExampleApp exported 1,200 reports in this test fixture.',
    });
    expect(answer).toBe(
      'ExampleApp: ExampleApp exports reports as CSV. ExampleApp exported 1,200 reports in this test fixture.'
    );
  });

  test('the answer is self-contained: it names the entity even if the claim does not', () => {
    const { answer } = islandFaqItem({
      entity: 'ExampleApp',
      question: 'Who should use it?',
      claim: 'built for platform and security teams',
      statistic: 'watched 142 agents as of 2026-07-20.',
    });
    expect(answer.startsWith('ExampleApp:')).toBe(true);
  });
});
