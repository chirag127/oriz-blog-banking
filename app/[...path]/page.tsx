import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingView } from '@/components/post/ListingView';
import { PostView } from '@/components/post/PostView';
import { postsIn } from '@/lib/posts';
import { allPaths, listingHref, resolveRoute } from '@/lib/routes';
import { PAGE_SIZE, SITE } from '@/lib/site';
import { categoryHref, subcategoryHref } from '@/lib/taxonomy';

export const dynamicParams = false;

type Params = Promise<{ path: string[] }>;

export function generateStaticParams(): { path: string[] }[] {
  return allPaths(PAGE_SIZE).map((path) => ({ path }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { path } = await params;
  const route = resolveRoute(path, PAGE_SIZE);
  if (!route) return {};
  if (route.kind === 'post') {
    const fm = route.post.frontmatter;
    return buildMetadata({
      site: SITE,
      page: {
        title: fm.title,
        description: fm.description,
        path: `${fm.slug}/`,
        type: 'article',
        publishedTime: fm.published,
        modifiedTime: fm.updated,
        authors: [fm.author],
        keywords: fm.tags,
      },
    });
  }
  const base =
    route.kind === 'category'
      ? categoryHref(route.category.slug)
      : subcategoryHref(route.category.slug, route.subcategory.slug);
  const title = route.kind === 'category' ? route.category.title : route.subcategory.title;
  const count =
    route.kind === 'category'
      ? postsIn(route.category.slug).length
      : postsIn(route.category.slug, route.subcategory.slug).length;
  const pageSuffix = route.page > 1 ? ` (page ${route.page})` : '';
  return buildMetadata({
    site: SITE,
    page: {
      title: `${title}${pageSuffix}`,
      description:
        route.kind === 'category'
          ? route.category.description
          : `Guides on ${route.subcategory.title.toLowerCase()} in India: ${route.category.title.toLowerCase()}.`,
      path: listingHref(base, route.page).replace(/^\//, ''),
      noindex: count === 0,
    },
  });
}

export default async function CatchAllPage({ params }: { params: Params }) {
  const { path } = await params;
  const route = resolveRoute(path, PAGE_SIZE);
  if (!route) notFound();
  if (route.kind === 'post') return <PostView post={route.post} />;
  return <ListingView route={route} />;
}
