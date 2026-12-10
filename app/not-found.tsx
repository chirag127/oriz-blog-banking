import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIES, categoryHref } from '@/lib/taxonomy';

export const metadata: Metadata = {
  title: 'Page not found | Oriz Banking',
  description: 'This page does not exist. Pick a banking, credit or insurance topic instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">This page does not exist. Try one of these topics instead:</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {CATEGORIES.map((category) => (
          <li key={category.slug}>
            <Link className="font-medium hover:underline" href={categoryHref(category.slug)}>
              {category.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
