import type { FaqItem } from './types';

export interface DefinitionalOpenerInput {
  entity: string;
  category: string;
  differentiator: string;
}

/**
 * Answer-Engine-Optimization "definitional opener": entity + category +
 * differentiator, in the "{X} is a {Y} that {Z}" shape citation engines
 * favor. No trailing period — callers render it inline and punctuate it
 * themselves (see AnswerFirstBlock's `opener` prop usage).
 */
export function definitionalOpener({ entity, category, differentiator }: DefinitionalOpenerInput): string {
  return `${entity} is a ${category} that ${differentiator}`;
}

export interface IslandFaqItemInput {
  entity: string;
  question: string;
  claim: string;
  statistic: string;
}

/**
 * Builds a self-contained ("entity island") FAQ answer: it restates the
 * entity name, the claim, and a backing statistic so the answer is citable
 * on its own without surrounding page context.
 */
export function islandFaqItem({ entity, question, claim, statistic }: IslandFaqItemInput): FaqItem {
  return {
    question,
    answer: `${entity}: ${claim}. ${statistic}`,
  };
}
