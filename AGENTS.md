# Oriz blog banking: agent instructions

The banking, credit and insurance blog hub at `oriz.in/blog/banking/`. Read `okf/index.md` first.

## Location

- Repository `chirag127/oriz-blog-banking`, checked out as the submodule `hubs/oriz-blog-banking` of the
  blog umbrella `chirag127/oriz-guides`. The umbrella is itself the `guides/` submodule of the top
  umbrella `chirag127/oriz-root` (home site, with `apps/` = oriz-apps and `kit/` = oriz-kit).
- Shared blog assets (the `/blog/` index, `/blog/rss.xml`, redirects, cross-hub checks, taxonomy and blog
  rules, new-hub template) live in the umbrella, not here. Commit and push here before the umbrella bumps
  this pointer.
- The hub is self-contained: no `../` paths. Kit packages come from the tarballs in `vendor/`.

## Stack

- Next.js 16.5.1 App Router, `output: 'export'`, `trailingSlash: true`, `basePath: '/blog/banking'`. Build runs through webpack.
- Posts are MDX in `content/<category>/<subcategory>/<slug>.mdx`, compiled at build time with `@mdx-js/mdx` (`lib/mdx.ts`).
- Shell from `@chirag127/layout` (vendored tarball in `vendor/`). SEO, consent and ads from the kit tarballs too.
- Right-hand TOC uses `fumadocs-core/toc`. Charts (recharts) and Mermaid load lazily. Search is Pagefind.
- Hosted as an assets-only Cloudflare Worker (`wrangler.jsonc`, `assets.base_path` `/blog/banking`). Previews on workers.dev only.

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | Pagefind `Indexed N pages` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages)` |
| File count | `pnpm check:files` | `File count OK: N files in out/ (limit 19000).` |
| Preview | `pnpm preview` | serves `out/` at `http://127.0.0.1:4323/blog/banking/` |

## Rules

- Frontmatter is validated by `lib/frontmatter.ts`; the build fails on bad frontmatter, unknown taxonomy or duplicate slugs.
- Taxonomy lives in `lib/taxonomy.ts` (8 categories, 51 subcategories). Folder must match frontmatter.
- `sensitive: true` posts render no ad slot. No runtime AI on blog pages.
- Nothing is sticky. Keep first-load JS at or under 300 KB gzip per page. Fail CI above 19,000 output files.
- Deploy only to `*.workers.dev`. Do not add oriz.in routes here.
- Never create `log.md`. Never mark notes deprecated: delete or rewrite them.
