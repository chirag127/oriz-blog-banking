// Server component: builds the left sidebar (categories and subcategories with post counts) at build time.
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { postsIn } from '@/lib/posts';
import { SOURCE_HREF } from '@/lib/site';
import { CATEGORIES, categoryHref, subcategoryHref } from '@/lib/taxonomy';
import { BlogShell } from './BlogShell';

function buildNav(): SiteNav {
  const groups: NavGroup[] = CATEGORIES.map((category) => ({
    title: category.title,
    items: category.subcategories.map((sub) => {
      const count = postsIn(category.slug, sub.slug).length;
      return {
        title: sub.title,
        href: subcategoryHref(category.slug, sub.slug),
        ...(count > 0 ? { badge: count } : {}),
      };
    }),
    hub: { title: `All of ${category.title.toLowerCase()}`, href: categoryHref(category.slug) },
  }));
  return {
    label: 'Banking hub',
    items: [{ title: 'Banking home', href: '/' }],
    groups,
    bottomItems: [{ title: 'All Oriz blogs', href: 'https://oriz.in/blog/' }],
  };
}

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground"
    aria-hidden="true"
  >
    BNK
  </span>
);

export function SiteShell({ children }: { readonly children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <BlogShell
      nav={buildNav()}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: 'Oriz Banking',
        tagline:
          'Plain guides to Indian banking, credit and insurance rules, with dated official sources. General information, not financial advice.',
        columns: [
          {
            title: 'Topics',
            items: CATEGORIES.slice(0, 4).map((c) => ({ title: c.title, href: categoryHref(c.slug) })),
          },
          {
            title: 'More topics',
            items: CATEGORIES.slice(4).map((c) => ({ title: c.title, href: categoryHref(c.slug) })),
          },
          {
            title: 'Oriz',
            items: [
              { title: 'Oriz home', href: 'https://oriz.in/' },
              { title: 'All blogs', href: 'https://oriz.in/blog/' },
              { title: 'Privacy', href: 'https://oriz.in/legal/privacy/' },
              { title: 'Source code (MIT)', href: SOURCE_HREF },
            ],
          },
        ],
        bottom: `© ${year} Oriz by Chirag Singhal. General information only, not financial, tax or legal advice.`,
      }}
    >
      {children}
    </BlogShell>
  );
}
