'use client';

import { useEffect, useId, useRef, useState } from 'react';

/**
 * A Mermaid diagram. The static HTML holds the diagram source; mermaid loads only when the diagram scrolls near
 * the screen, and renders again when the theme changes.
 */
export function Mermaid({ chart }: { readonly chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains('dark'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setVisible(true);
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'neutral' });
        const result = await mermaid.render(`${id}-${dark ? 'd' : 'l'}`, chart);
        if (!cancelled) setSvg(result.svg);
      })
      .catch(() => {
        if (!cancelled) setSvg(null);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, dark, chart, id]);

  return (
    <div ref={ref} className="not-prose my-8 overflow-x-auto rounded-lg border p-4">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid output with securityLevel strict, from our own build-time source.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <pre className="m-0 whitespace-pre-wrap text-xs text-muted-foreground">{chart}</pre>
      )}
    </div>
  );
}
