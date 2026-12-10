// One catch-all route serves posts (/<slug>/), category and subcategory listings and their pages
// (/<category>/page/2/, /<category>/<sub>/page/2/). Every URL is listed here for generateStaticParams.
import { getPost, getPosts, type Post, pageCount, postsIn } from './posts';
import { CATEGORIES, type Category, findCategory, findSubcategory, type Subcategory } from './taxonomy';

export type Route =
  | { readonly kind: 'post'; readonly post: Post }
  | { readonly kind: 'category'; readonly category: Category; readonly page: number }
  | {
      readonly kind: 'subcategory';
      readonly category: Category;
      readonly subcategory: Subcategory;
      readonly page: number;
    };

function pageNumber(value: string | undefined): number | null {
  if (value === undefined || !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return page >= 2 ? page : null;
}

export function resolveRoute(path: readonly string[], size: number): Route | null {
  const [first, second, third, fourth, ...rest] = path;
  if (!first || rest.length > 0) return null;
  const category = findCategory(first);

  if (!category) {
    const post = path.length === 1 ? getPost(first) : undefined;
    return post ? { kind: 'post', post } : null;
  }
  if (second === undefined) return { kind: 'category', category, page: 1 };
  if (second === 'page' && fourth === undefined) {
    const page = pageNumber(third);
    return page && page <= pageCount(postsIn(category.slug).length, size)
      ? { kind: 'category', category, page }
      : null;
  }
  const subcategory = findSubcategory(category.slug, second);
  if (!subcategory) return null;
  if (third === undefined) return { kind: 'subcategory', category, subcategory, page: 1 };
  if (third !== 'page') return null;
  const page = pageNumber(fourth);
  return page && page <= pageCount(postsIn(category.slug, subcategory.slug).length, size)
    ? { kind: 'subcategory', category, subcategory, page }
    : null;
}

export function allPaths(size: number): string[][] {
  const paths: string[][] = getPosts().map((post) => [post.frontmatter.slug]);
  for (const category of CATEGORIES) {
    paths.push([category.slug]);
    for (let page = 2; page <= pageCount(postsIn(category.slug).length, size); page += 1) {
      paths.push([category.slug, 'page', String(page)]);
    }
    for (const subcategory of category.subcategories) {
      paths.push([category.slug, subcategory.slug]);
      const pages = pageCount(postsIn(category.slug, subcategory.slug).length, size);
      for (let page = 2; page <= pages; page += 1) {
        paths.push([category.slug, subcategory.slug, 'page', String(page)]);
      }
    }
  }
  return paths;
}

/** Listing URL for page N (page 1 is the plain listing URL). */
export function listingHref(base: string, page: number): string {
  return page <= 1 ? base : `${base}page/${page}/`;
}
