'use client';

import {
  SiteShell as KitShell,
  type PagefindModule,
  type SiteFooterProps,
  type SiteNav,
} from '@chirag127/layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { BASE_PATH } from '@/lib/site';

interface PagefindWithOptions extends PagefindModule {
  options?: (options: { baseUrl: string }) => Promise<void> | void;
}

let pagefind: Promise<PagefindModule> | undefined;

/** Loads /blog/banking/pagefind/pagefind.js once. Pagefind indexes out/ without the base path, so set baseUrl. */
function loadPagefind(): Promise<PagefindModule> {
  pagefind ??= (async () => {
    const url = `${BASE_PATH}/pagefind/pagefind.js`;
    const mod = (await import(/* webpackIgnore: true */ url)) as PagefindWithOptions;
    await mod.options?.({ baseUrl: `${BASE_PATH}/` });
    await mod.init?.();
    return mod;
  })().catch((error: unknown) => {
    pagefind = undefined;
    throw error;
  });
  return pagefind;
}

/** Search results and quick links: add the base path to hub-relative links, keep absolute ones. */
function navigate(url: string): void {
  const absolute = /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//');
  const prefixed = url === BASE_PATH || url.startsWith(`${BASE_PATH}/`);
  window.location.assign(absolute || prefixed ? url : `${BASE_PATH}${url.startsWith('/') ? url : `/${url}`}`);
}

interface BlogShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

/** Client wrapper around the oriz-kit shell: current path, next/link and Pagefind search under the base path. */
export function BlogShell({ nav, footer, brandIcon, children }: BlogShellProps) {
  const pathname = usePathname() ?? '/';
  return (
    <KitShell
      brand={{ name: 'Oriz Banking', href: '/', icon: brandIcon }}
      nav={nav}
      currentPath={pathname}
      linkComponent={Link}
      footer={footer}
      search={{
        loadPagefind,
        onNavigate: navigate,
        label: 'Search banking guides',
        placeholder: 'Search guides...',
      }}
      contentWidth="full"
      mainClassName="block"
    >
      {children}
    </KitShell>
  );
}
