import { AdsProvider, adsInitScript } from '@chirag127/ads';
import { Analytics, ConsentBanner } from '@chirag127/consent';
import { themeInitScript } from '@chirag127/layout';
import { buildMetadata } from '@chirag127/seo';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/shell/SiteShell';
import { PRIVACY_HREF, SITE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = buildMetadata({ site: SITE });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: tiny kit scripts that set theme and ad state before paint */}
        <script dangerouslySetInnerHTML={{ __html: `${themeInitScript};${adsInitScript}` }} />
      </head>
      <body className="min-h-svh antialiased">
        {/* autoAds off: AdSense loads only for a real slot, and sensitive posts render no slot. */}
        <AdsProvider
          enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
          client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
          autoAds={false}
        >
          <SiteShell>{children}</SiteShell>
        </AdsProvider>
        <ConsentBanner privacyHref={PRIVACY_HREF} />
        <Analytics
          cloudflareToken={process.env.NEXT_PUBLIC_CF_BEACON_TOKEN}
          ga4Id={process.env.NEXT_PUBLIC_GA4_ID}
          clarityId={process.env.NEXT_PUBLIC_CLARITY_ID}
        />
      </body>
    </html>
  );
}
