'use client';

import { AnchorProvider, TOCItem } from 'fumadocs-core/toc';
import { useMemo } from 'react';
import type { TocItem } from '@/lib/remark/plugins';

/** Right-hand "On this page" list. fumadocs-core marks the section in view with data-active. */
export function Toc({ items }: { readonly items: readonly TocItem[] }) {
  const toc = useMemo(
    () => items.map((item) => ({ title: item.title, url: `#${item.id}`, depth: item.depth })),
    [items],
  );
  if (items.length === 0) return null;
  return (
    <AnchorProvider toc={toc}>
      <nav aria-label="On this page" className="text-sm">
        <p className="mb-2 font-semibold">On this page</p>
        <ul className="flex flex-col gap-1 border-l">
          {items.map((item) => (
            <li key={item.id}>
              <TOCItem
                href={`#${item.id}`}
                className={`-ml-px block border-l border-transparent py-1 text-muted-foreground transition-colors hover:text-foreground data-[active=true]:border-foreground data-[active=true]:font-medium data-[active=true]:text-foreground ${item.depth === 3 ? 'pl-6' : 'pl-3'}`}
              >
                {item.title}
              </TOCItem>
            </li>
          ))}
        </ul>
      </nav>
    </AnchorProvider>
  );
}
