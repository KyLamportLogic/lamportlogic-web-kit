/**
 * Schema.org JSON-LD is an open-ended, nested object graph — a `Record`
 * alias (rather than a strict schema.org type) matches how callers already
 * build these objects (ad hoc per page) and how productPageGraphSchema returns them.
 */
export type JsonLd = Record<string, unknown>;

export interface FaqItem {
  question: string;
  answer: string;
}
