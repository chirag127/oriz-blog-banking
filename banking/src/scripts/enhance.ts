// Client enhancements for posts: Mermaid diagrams and recharts charts load only when they scroll near the screen.
import type { ChartSpec } from '@/components/mdx/chart-spec';

const root = document.documentElement;
const isDark = () => root.classList.contains('dark');

function whenNear(el: Element, run: () => void): void {
  if (typeof IntersectionObserver !== 'function') {
    run();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        run();
      }
    },
    { rootMargin: '300px 0px' },
  );
  observer.observe(el);
}

let counter = 0;
for (const el of document.querySelectorAll<HTMLElement>('[data-mermaid]')) {
  const source = el.dataset.mermaid ?? '';
  const id = `mermaid-${counter++}`;
  let draws = 0;
  const draw = async () => {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: isDark() ? 'dark' : 'neutral' });
    const { svg } = await mermaid.render(`${id}-${draws++}`, source);
    el.innerHTML = `<div class="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full">${svg}</div>`;
  };
  whenNear(el, () => {
    draw().catch(() => {});
    new MutationObserver(() => draw().catch(() => {})).observe(root, {
      attributes: true,
      attributeFilter: ['class'],
    });
  });
}

for (const el of document.querySelectorAll<HTMLElement>('[data-chart]')) {
  const mount = el.querySelector<HTMLElement>('[data-chart-mount]');
  if (!mount) continue;
  const spec = JSON.parse(el.dataset.chart ?? '{}') as ChartSpec;
  whenNear(el, () => {
    Promise.all([import('react'), import('react-dom/client'), import('@/components/mdx/ChartRenderer')])
      .then(([{ createElement }, { createRoot }, { default: ChartRenderer }]) => {
        mount.removeAttribute('aria-hidden');
        mount.className = 'w-full';
        mount.replaceChildren();
        createRoot(mount).render(createElement(ChartRenderer, { spec }));
      })
      .catch(() => {});
  });
}
