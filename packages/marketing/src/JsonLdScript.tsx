import type { JsonLd } from './types';

export interface JsonLdScriptProps {
  data: JsonLd | JsonLd[];
}

/** Renders one or more JSON-LD `<script>` tags. Accepts a single object
 * (ad hoc per-page schema, e.g. an Article) or an array (a pre-built graph,
 * e.g. from productPageGraphSchema). */
export function JsonLdScript({ data }: JsonLdScriptProps) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((item, index) => (
        <script
          // Index key is fine here: this list is a static, non-reorderable
          // render of the `data` prop for the current render only.
          key={index}
          type="application/ld+json"
          // JSON.stringify never emits unescaped "</script>" for well-formed
          // JS values, but string field values (descriptions, FAQ answers)
          // are free text — guard against literal "</" breaking out early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}

export default JsonLdScript;
