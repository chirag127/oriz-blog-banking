import { breadcrumbListJsonLd, JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { paginate, postsIn } from '@/lib/posts';
import type { Route } from '@/lib/routes';
import { absoluteUrl, PAGE_SIZE } from '@/lib/site';
import { categoryHref, subcategoryHref } from '@/lib/taxonomy';
import { Pagination } from './Pagination';
import { PostCard } from './PostCard';

type ListingRoute = Exclude<Route, { kind: 'post' }>;

export function ListingView({ route }: { readonly route: ListingRoute }) {
  const { category } = route;
  const isSub = route.kind === 'subcategory';
  const base = isSub ? subcategoryHref(category.slug, route.subcategory.slug) : categoryHref(category.slug);
  const posts = isSub ? postsIn(category.slug, route.subcategory.slug) : postsIn(category.slug);
  const slice = paginate(posts, route.page, PAGE_SIZE);
  const title = isSub ? route.subcategory.title : category.title;
  const crumbs = [
    { title: 'Banking', href: '/' },
    ...(isSub ? [{ title: category.title, href: categoryHref(category.slug) }, { title }] : [{ title }]),
  ];
  const crumbLd = [
    { name: 'Banking', url: absoluteUrl('') },
    ...(isSub ? [{ name: category.title, url: absoluteUrl(categoryHref(category.slug)) }] : []),
    { name: title, url: absoluteUrl(base) },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd data={breadcrumbListJsonLd(crumbLd)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-3xl font-bold tracking-tight">
        {title}
        {route.page > 1 && <span className="text-muted-foreground"> · page {route.page}</span>}
      </h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        {isSub ? `Part of ${category.title.toLowerCase()}. ${category.description}` : category.description}
      </p>

      {!isSub && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Subtopics">
          {category.subcategories.map((sub) => {
            const count = postsIn(category.slug, sub.slug).length;
            return (
              <li key={sub.slug}>
                <Link
                  href={subcategoryHref(category.slug, sub.slug)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent"
                >
                  {sub.title}
                  <span className="text-xs text-muted-foreground">{count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {slice.items.length > 0 ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {slice.items.map((post) => (
            <PostCard key={post.frontmatter.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-dashed p-6 text-muted-foreground">
          <p className="font-medium text-foreground">Guides for this topic are being written.</p>
          <p className="mt-1">
            Meanwhile, see the other guides in{' '}
            <Link className="underline" href={categoryHref(category.slug)}>
              {category.title.toLowerCase()}
            </Link>
            .
          </p>
        </div>
      )}
      <Pagination base={base} page={slice.page} pages={slice.pages} />
    </div>
  );
}
