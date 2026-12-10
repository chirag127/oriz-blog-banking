---
okf_version: "0.3"
title: Oriz blog banking knowledge
description: Content layout, frontmatter, migration state and decisions for the banking, credit and insurance blog hub (oriz.in/blog/banking/).
license: "MIT"
---

# Oriz blog banking knowledge

- [Decisions](decisions.md): taxonomy, layout, frontmatter, YMYL rules, migration choices and facts corrected from the old articles.

## Layout

- `content/<category>/<subcategory>/<slug>.mdx`: posts. Post URLs stay flat at `/blog/<slug>/` through the frontmatter `slug`.
- `migration.json`: every old item that belongs to this hub, with `old_path`, `old_url_guess`, `new_slug` and `status` (`migrated`, `merged` or `pending`).
- The site shell (Next.js) is built in a later stage in this same repo. It must render the MDX components the posts use: `<NotAdvice />`, `<Callout type title>`, `<ToolLink app tool label />`, `<Chart spec={...} />` and Mermaid code blocks.
