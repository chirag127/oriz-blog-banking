import Link from 'next/link';
import { listingHref } from '@/lib/routes';

export function Pagination({
  base,
  page,
  pages,
}: {
  readonly base: string;
  readonly page: number;
  readonly pages: number;
}) {
  if (pages <= 1) return null;
  const numbers = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-2 text-sm">
      {page > 1 && (
        <Link
          className="rounded-md border px-3 py-1.5 hover:bg-accent"
          href={listingHref(base, page - 1)}
          rel="prev"
        >
          Previous
        </Link>
      )}
      {numbers.map((n) =>
        n === page ? (
          <span
            key={n}
            aria-current="page"
            className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground"
          >
            {n}
          </span>
        ) : (
          <Link key={n} className="rounded-md border px-3 py-1.5 hover:bg-accent" href={listingHref(base, n)}>
            {n}
          </Link>
        ),
      )}
      {page < pages && (
        <Link
          className="rounded-md border px-3 py-1.5 hover:bg-accent"
          href={listingHref(base, page + 1)}
          rel="next"
        >
          Next
        </Link>
      )}
    </nav>
  );
}
