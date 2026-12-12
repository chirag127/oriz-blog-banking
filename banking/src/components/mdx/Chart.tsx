import { type ChartSpec, chartRows, formatValue } from './chart-spec';

/**
 * A chart from a JSON spec. The static HTML holds a data table (readable without JavaScript and by search).
 * `src/scripts/enhance.ts` loads recharts only when the chart scrolls near the screen.
 */
export function Chart({ spec }: { readonly spec: ChartSpec }) {
  const rows = chartRows(spec);
  return (
    <figure data-chart={JSON.stringify(spec)} className="not-prose my-8 rounded-lg border p-4">
      <figcaption className="mb-3 text-sm font-semibold">{spec.title}</figcaption>
      <div data-chart-mount="" className="h-72 w-full rounded-md bg-muted" aria-hidden="true" />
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
