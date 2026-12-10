'use client';

import { type Crumb, SiteBreadcrumbs } from '@chirag127/layout';
import Link from 'next/link';

/** Kit breadcrumbs with next/link (functions cannot cross from server components, so this wrapper is client-side). */
export function Breadcrumbs({ items }: { readonly items: readonly Crumb[] }) {
  return <SiteBreadcrumbs items={items} linkComponent={Link} className="mb-4" />;
}
