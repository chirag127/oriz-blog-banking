import { buildSitemap, type SitemapPage } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { getPosts, postsIn } from '@/lib/posts';
import { allPaths } from '@/lib/routes';
import { PAGE_SIZE, SITE } from '@/lib/site';
import { CATEGORIES } from '@/lib/taxonomy';

export const dynamic = 'force-static';

/** Posts, category listings and non-empty subcategory listings. Empty listings are noindex, so they are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Map(getPosts().map((post) => [post.frontmatter.slug, post.frontmatter.updated]));
  const emptySubs = new Set(
    CATEGORIES.flatMap((c) =>
      c.subcategories.filter((s) => postsIn(c.slug, s.slug).length === 0).map((s) => `${c.slug}/${s.slug}`),
    ),
  );
  const pages: SitemapPage[] = [{ path: '' }];
  for (const path of allPaths(PAGE_SIZE)) {
    const key = path.join('/');
    if (emptySubs.has(key)) continue;
    const lastModified = path.length === 1 ? updated.get(key) : undefined;
    pages.push({ path: `${key}/`, ...(lastModified ? { lastModified } : {}) });
  }
  return buildSitemap(pages, { baseUrl: SITE.url });
}
