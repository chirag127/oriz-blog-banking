import { JsonLd, webSiteJsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { getPosts, postsIn } from '@/lib/posts';
import { SITE } from '@/lib/site';
import { CATEGORIES, categoryHref } from '@/lib/taxonomy';

export default function HomePage() {
  const posts = getPosts();
  const pillars = posts.filter((post) => post.frontmatter.type === 'pillar');
  const latest = posts.slice(0, 6);
  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd
        data={webSiteJsonLd({
          name: SITE.name,
          url: SITE.url,
          description: SITE.description,
          inLanguage: 'en-IN',
        })}
      />
      <section className="py-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Banking, credit and insurance in India
        </h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          Plain guides to bank accounts, UPI, loans, credit scores, credit cards and insurance. Every rule
          comes with a dated RBI, NPCI or IRDAI source. No paid rankings, no product pushing.
        </p>
      </section>

      <section aria-labelledby="topics" className="mt-8">
        <h2 id="topics" className="text-xl font-semibold">
          Topics
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((category) => {
            const count = postsIn(category.slug).length;
            return (
              <li key={category.slug}>
                <Link
                  href={categoryHref(category.slug)}
                  className="block h-full rounded-lg border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <span className="flex items-baseline justify-between gap-2 font-semibold">
                    {category.title}
                    <span className="text-xs font-normal text-muted-foreground">
                      {count === 1 ? '1 guide' : `${count} guides`}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{category.description}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {pillars.length > 0 && (
        <section aria-labelledby="pillars" className="mt-10">
          <h2 id="pillars" className="text-xl font-semibold">
            Complete guides
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {pillars.map((post) => (
              <PostCard key={post.frontmatter.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="latest" className="mt-10">
        <h2 id="latest" className="text-xl font-semibold">
          Latest guides
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {latest.map((post) => (
            <PostCard key={post.frontmatter.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
