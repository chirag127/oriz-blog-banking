import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  JsonLd,
  type JsonLdObject,
} from '@chirag127/seo';
import Link from 'next/link';
import { mdxComponents } from '@/components/mdx';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { compilePost } from '@/lib/mdx';
import { getPosts, type Post, relatedPosts } from '@/lib/posts';
import { AUTHOR_URL, absoluteUrl, SITE } from '@/lib/site';
import { categoryHref, findCategory, findSubcategory, postHref, subcategoryHref } from '@/lib/taxonomy';
import { PostAd } from './Ad';
import { formatDate, PostCard } from './PostCard';
import { Toc } from './Toc';

export async function PostView({ post }: { readonly post: Post }) {
  const fm = post.frontmatter;
  const { Content, toc, faq } = await compilePost(post);
  const category = findCategory(fm.category);
  const sub = findSubcategory(fm.category, fm.subcategory);
  const related = relatedPosts(post);
  const pillar =
    fm.type === 'supporting'
      ? getPosts().find((p) => p.frontmatter.type === 'pillar' && p.frontmatter.category === fm.category)
      : undefined;
  const url = absoluteUrl(postHref(fm.slug));

  const crumbs = [
    { title: 'Banking', href: '/' },
    ...(category ? [{ title: category.title, href: categoryHref(category.slug) }] : []),
    ...(sub ? [{ title: sub.title, href: subcategoryHref(fm.category, sub.slug) }] : []),
    { title: fm.title },
  ];
  const ld: JsonLdObject[] = [
    articleJsonLd({
      headline: fm.title,
      description: fm.description,
      url,
      datePublished: fm.published,
      dateModified: fm.updated,
      authorName: fm.author,
      authorUrl: AUTHOR_URL,
      publisherName: 'Oriz',
      image: absoluteUrl(SITE.defaultOgImage ?? 'og-default.png'),
    }),
    breadcrumbListJsonLd([
      { name: 'Banking', url: absoluteUrl('') },
      ...(category ? [{ name: category.title, url: absoluteUrl(categoryHref(category.slug)) }] : []),
      ...(sub ? [{ name: sub.title, url: absoluteUrl(subcategoryHref(fm.category, sub.slug)) }] : []),
      { name: fm.title, url },
    ]),
  ];
  if (faq.length > 0) ld.push(faqPageJsonLd(faq));

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-10">
      <JsonLd data={ld} />
      <article className="min-w-0 max-w-3xl flex-1" data-pagefind-body="">
        <Breadcrumbs items={crumbs} />
        <header>
          <h1
            className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
            data-pagefind-meta="title"
          >
            {fm.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">{fm.description}</p>
          <p
            className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"
            data-pagefind-ignore=""
          >
            <span>
              By{' '}
              <a href={AUTHOR_URL} className="underline-offset-4 hover:underline">
                {fm.author}
              </a>
            </span>
            <span>
              Updated <time dateTime={fm.updated}>{formatDate(fm.updated)}</time>
            </span>
            <span>
              Facts checked <time dateTime={fm.lastChecked}>{formatDate(fm.lastChecked)}</time>
            </span>
            <span>{post.readingMinutes} min read</span>
          </p>
        </header>

        <section aria-labelledby="tldr" className="mt-6 rounded-lg border bg-muted/40 p-4">
          <h2 id="tldr" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            TL;DR
          </h2>
          <p className="mt-2 leading-relaxed">{fm.tldr}</p>
        </section>

        {toc.length > 0 && (
          <details className="mt-6 rounded-lg border p-4 xl:hidden" data-pagefind-ignore="">
            <summary className="cursor-pointer font-semibold">Contents</summary>
            <ol className="mt-3 space-y-1 text-sm">
              {toc
                .filter((item) => item.depth === 2)
                .map((item) => (
                  <li key={item.id}>
                    <a
                      className="text-muted-foreground hover:text-foreground hover:underline"
                      href={`#${item.id}`}
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
            </ol>
          </details>
        )}

        {pillar && (
          <p className="mt-6 text-sm" data-pagefind-ignore="">
            Part of the complete guide:{' '}
            <Link
              className="font-medium underline underline-offset-4"
              href={postHref(pillar.frontmatter.slug)}
            >
              {pillar.frontmatter.title}
            </Link>
          </p>
        )}

        <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert prose-headings:tracking-tight prose-a:underline-offset-4">
          <Content components={mdxComponents} />
        </div>

        {fm.sources.length > 0 && (
          <section aria-labelledby="sources" className="mt-10 border-t pt-6" data-pagefind-ignore="">
            <h2 id="sources" className="text-xl font-semibold">
              Sources
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Checked on <time dateTime={fm.lastChecked}>{formatDate(fm.lastChecked)}</time>. Rules change;
              check the source for the current version.
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
              {fm.sources.map((source) => (
                <li key={source} className="break-all">
                  <a href={source} rel="noopener" target="_blank" className="hover:underline">
                    {source}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}

        <PostAd sensitive={fm.sensitive} />

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-10 border-t pt-6" data-pagefind-ignore="">
            <h2 id="related" className="text-xl font-semibold">
              Related guides
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((other) => (
                <PostCard key={other.frontmatter.slug} post={other} />
              ))}
            </div>
          </section>
        )}
      </article>

      <aside className="hidden w-60 shrink-0 xl:block" data-pagefind-ignore="">
        {/* Not sticky: the shell rule is that nothing sticks; the TOC scrolls with the page. */}
        <div className="pt-10">
          <Toc items={toc} />
        </div>
      </aside>
    </div>
  );
}
