import { AdSlot } from '@chirag127/ads';

/** One ad below the article. Never rendered on sensitive posts; the kit hides it on opt-out, Data Saver and 2G. */
export function PostAd({ sensitive }: { readonly sensitive: boolean }) {
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_POST;
  if (sensitive || !slot) return null;
  return <AdSlot slot={slot} />;
}
