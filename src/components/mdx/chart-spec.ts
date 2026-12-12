export interface ChartSeries {
  readonly name: string;
  readonly data: readonly (readonly [string | number, number])[];
}

export interface ChartSpec {
  readonly type: 'bar' | 'line';
  readonly title: string;
  readonly x?: { readonly label?: string; readonly type?: 'linear' | 'category' };
  readonly y?: { readonly label?: string; readonly format?: 'inr' | 'number' | 'percent' };
  readonly series: readonly ChartSeries[];
  readonly note?: string;
}

export function formatValue(value: number, format: 'inr' | 'number' | 'percent' = 'number'): string {
  if (format === 'inr') return `Rs ${value.toLocaleString('en-IN')}`;
  if (format === 'percent') return `${value}%`;
  return value.toLocaleString('en-IN');
}

/** Rows for the data table: one row per x value, one column per series. */
export function chartRows(spec: ChartSpec): { x: string | number; values: (number | undefined)[] }[] {
  const xs: (string | number)[] = [];
  for (const series of spec.series) {
    for (const [x] of series.data) if (!xs.includes(x)) xs.push(x);
  }
  return xs.map((x) => ({ x, values: spec.series.map((s) => s.data.find(([px]) => px === x)?.[1]) }));
}
