// Reads content/<category>/<subcategory>/<slug>.mdx at build time. Nothing here ships to the browser.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { type Frontmatter, parsePostSource } from './frontmatter';
import { CATEGORIES, findCategory, findSubcategory } from './taxonomy';

export interface Post {
  readonly frontmatter: Frontmatter;
  readonly body: string;
  /** Path relative to the repo, with forward slashes. */
  readonly file: string;
  readonly words: number;
  readonly readingMinutes: number;
}

const CONTENT_DIR = join(process.cwd(), 'content');
const RESERVED_SLUGS = new Set(['page', 'pagefind', '_next', '404']);

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return mdxFiles(full);
    return entry.name.endsWith('.mdx') ? [full] : [];
  });
}

export function countWords(body: string): number {
  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_|`>-]/g, ' ');
  return prose.match(/\S+/g)?.length ?? 0;
}

/** Loads and checks every post. Throws on bad frontmatter, unknown taxonomy, misplaced files or duplicate slugs. */
export function loadPosts(contentDir: string = CONTENT_DIR): Post[] {
  const posts: Post[] = [];
  const slugs = new Map<string, string>();
  const categorySlugs = new Set(CATEGORIES.map((category) => category.slug));

  for (const full of mdxFiles(contentDir)) {
    const file = relative(process.cwd(), full).split(sep).join('/');
    const { frontmatter, body } = parsePostSource(readFileSync(full, 'utf8'), file);
    const [category, subcategory] = relative(contentDir, full).split(sep);
    if (!findCategory(frontmatter.category))
      throw new Error(`${file}: unknown category ${frontmatter.category}`);
    if (!findSubcategory(frontmatter.category, frontmatter.subcategory)) {
      throw new Error(`${file}: unknown subcategory ${frontmatter.category}/${frontmatter.subcategory}`);
    }
    if (category !== frontmatter.category || subcategory !== frontmatter.subcategory) {
      throw new Error(`${file}: folder does not match ${frontmatter.category}/${frontmatter.subcategory}`);
    }
    if (categorySlugs.has(frontmatter.slug) || RESERVED_SLUGS.has(frontmatter.slug)) {
      throw new Error(`${file}: slug ${frontmatter.slug} is reserved`);
    }
    const other = slugs.get(frontmatter.slug);
    if (other) throw new Error(`${file}: slug ${frontmatter.slug} is also used by ${other}`);
    slugs.set(frontmatter.slug, file);
    const words = countWords(body);
    posts.push({ frontmatter, body, file, words, readingMinutes: Math.max(1, Math.round(words / 220)) });
  }

  return posts.sort(
    (a, b) =>
      b.frontmatter.updated.localeCompare(a.frontmatter.updated) ||
      a.frontmatter.title.localeCompare(b.frontmatter.title),
  );
}

let cache: Post[] | undefined;

export function getPosts(): Post[] {
  cache ??= loadPosts();
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.frontmatter.slug === slug);
}

export function postsIn(categorySlug: string, subSlug?: string): Post[] {
  return getPosts().filter(
    (post) =>
      post.frontmatter.category === categorySlug &&
      (subSlug === undefined || post.frontmatter.subcategory === subSlug),
  );
}

/** Related posts, scored at build time: same subcategory, shared tags, same category, pillar of the category. */
export function relatedPosts(post: Post, posts: readonly Post[] = getPosts(), limit = 4): Post[] {
  const tags = new Set(post.frontmatter.tags);
  return posts
    .filter((other) => other.frontmatter.slug !== post.frontmatter.slug)
    .map((other) => {
      let score = other.frontmatter.tags.filter((tag) => tags.has(tag)).length * 2;
      if (other.frontmatter.category === post.frontmatter.category) score += 2;
      if (other.frontmatter.subcategory === post.frontmatter.subcategory) score += 3;
      if (other.frontmatter.type === 'pillar' && other.frontmatter.category === post.frontmatter.category)
        score += 2;
      return { other, score };
    })
    .sort(
      (a, b) => b.score - a.score || b.other.frontmatter.updated.localeCompare(a.other.frontmatter.updated),
    )
    .slice(0, limit)
    .map(({ other }) => other);
}

export interface PageSlice<T> {
  readonly items: T[];
  readonly page: number;
  readonly pages: number;
}

export function pageCount(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

export function paginate<T>(items: readonly T[], page: number, size: number): PageSlice<T> {
  const pages = pageCount(items.length, size);
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * size, current * size), page: current, pages };
}
