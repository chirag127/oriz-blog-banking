import Link from 'next/link';
import type { Post } from '@/lib/posts';
import { findCategory, findSubcategory, postHref } from '@/lib/taxonomy';

export function PostCard({ post }: { readonly post: Post }) {
  const fm = post.frontmatter;
  const sub = findSubcategory(fm.category, fm.subcategory);
  return (
    <article className="group relative rounded-lg border bg-card p-5 transition-colors hover:bg-accent/50">
      <p className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {fm.type === 'pillar' && (
          <span className="rounded bg-primary px-1.5 py-0.5 font-medium text-primary-foreground">
            Complete guide
          </span>
        )}
        <span>{findCategory(fm.category)?.title}</span>
        {sub && <span aria-hidden="true">/</span>}
        {sub && <span>{sub.title}</span>}
      </p>
      <h3 className="text-lg font-semibold leading-snug">
        <Link href={postHref(fm.slug)} className="after:absolute after:inset-0 group-hover:underline">
          {fm.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{fm.description}</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Updated <time dateTime={fm.updated}>{formatDate(fm.updated)}</time> · {post.readingMinutes} min read
      </p>
    </article>
  );
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
