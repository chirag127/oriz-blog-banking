import type { SiteConfig } from '@chirag127/seo';

/** Next.js basePath and Workers assets.base_path. Keep in sync with next.config.mjs and wrangler.jsonc. */
export const BASE_PATH = '/blog/banking';

export const SITE: SiteConfig = {
  name: 'Oriz Banking',
  url: `https://oriz.in${BASE_PATH}/`,
  tagline: 'Banking, credit and insurance in India, explained',
  description:
    'Plain guides to Indian bank accounts, UPI, loans, credit scores, credit cards and insurance, with dated RBI, NPCI and IRDAI sources.',
  locale: 'en_IN',
  defaultOgImage: 'og-default.png',
  icons: false,
  manifest: false,
};

export const AUTHOR_URL = 'https://oriz.in/about/';
export const PRIVACY_HREF = 'https://oriz.in/legal/privacy/';
export const SOURCE_HREF = 'https://github.com/chirag127/oriz-blog-banking';
export const PAGE_SIZE = 20;

/** Absolute URL for a path inside this hub ("credit-cards/" or "/credit-cards/"). */
export function absoluteUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ''), SITE.url).href;
}
