'use client';

import { type ComponentType, useEffect, useRef, useState } from 'react';
import { type ChartSpec, chartRows, formatValue } from './chart-spec';

type Renderer = ComponentType<{ spec: ChartSpec }>;

/**
 * A chart from a JSON spec. The static HTML holds a data table (readable without JavaScript and by search);
 * recharts loads only when the chart scrolls near the screen.
 */
export function Chart({ spec }: { readonly spec: ChartSpec }) {
  const ref = useRef<HTMLElement>(null);
  const [Renderer, setRenderer] = useState<Renderer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let cancelled = false;
    const load = () => {
      import('./ChartRenderer')
        .then((mod) => {
          if (!cancelled) setRenderer(() => mod.default);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    if (typeof IntersectionObserver !== 'function') {
      load();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  const rows = chartRows(spec);
  return (
    <figure ref={ref} className="not-prose my-8 rounded-lg border p-4">
      <figcaption className="mb-3 text-sm font-semibold">{spec.title}</figcaption>
      {Renderer && !failed ? (
        <Renderer spec={spec} />
      ) : (
        <div
          className="h-72 w-full animate-pulse rounded-md bg-muted motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
          Chart data as a table
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="border-b p-2">{spec.x?.label ?? 'X'}</th>
                {spec.series.map((s) => (
                  <th key={s.name} className="border-b p-2">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.x)}>
                  <td className="border-b p-2">{row.x}</td>
                  {row.values.map((value, index) => (
                    <td key={spec.series[index]?.name ?? index} className="border-b p-2 tabular-nums">
                      {value === undefined ? '' : formatValue(value, spec.y?.format)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      {spec.note && <p className="mt-2 text-xs text-muted-foreground">{spec.note}</p>}
    </figure>
  );
}
