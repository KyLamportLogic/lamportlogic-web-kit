# LamportLogic web kit

Small React pieces for sites that need to be readable by people, search engines and AI answer engines. TypeScript source, no build step.

- `packages/ui` (`@buildlogic/ui`): Button, Input, Textarea, Label, Card, Badge, Avatar, Separator, Skeleton, AppShell, PageHeader, NavBar, and light/dark theme tokens (Tailwind CSS 3).
- `packages/marketing` (`@buildlogic/marketing`): FaqSection and AnswerFirstBlock, JSON-LD helpers (`JsonLdScript`, `productPageGraphSchema`), answer-first copy helpers and `generateRobotsTxt`.

These packages are not on npm. Copy the folder you need into your workspace and keep `LICENSE`.

## Setup

```sh
pnpm install
pnpm type-check
pnpm test
pnpm lint
```

## Using it

- React 19 for `ui`; React 18 or 19 for `marketing`.
- In Next.js, add both packages to `transpilePackages`.
- Import `@buildlogic/ui/globals.css`, extend your Tailwind config from `packages/ui/tailwind.config.js`, and add both packages' `src` folders to Tailwind `content`.
- `NavBar` passes `active` to `renderLink`; set `aria-current="page"` on the active link there.
- `FaqSection` and `productPageGraphSchema` (with `faq` entries) both emit `FAQPage` data. Use one of them per page, or pass `faq: []` to the graph.

## License

MIT. See `THIRD_PARTY_NOTICES.md`.
