'use client';

// Loaded with import() from Chart.tsx, so recharts never counts toward first-load JavaScript.
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { type ChartSpec, chartRows, formatValue } from './chart-spec';

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];

export default function ChartRenderer({ spec }: { readonly spec: ChartSpec }) {
  const data = chartRows(spec).map((row) => {
    const point: Record<string, string | number | undefined> = { x: row.x };
    spec.series.forEach((series, index) => {
      point[series.name] = row.values[index];
    });
    return point;
  });
  const format = (value: unknown) =>
    typeof value === 'number' ? formatValue(value, spec.y?.format) : String(value);
  const axis = { stroke: 'var(--muted-foreground)', fontSize: 12 };
  const common = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
      <XAxis
        dataKey="x"
        {...axis}
        type={spec.x?.type === 'linear' ? 'number' : 'category'}
        domain={['dataMin', 'dataMax']}
      />
      <YAxis {...axis} tickFormatter={format} width={90} />
      <Tooltip
        formatter={format}
        contentStyle={{
          background: 'var(--popover)',
          border: '1px solid var(--border)',
          color: 'var(--foreground)',
        }}
      />
      {spec.series.length > 1 && <Legend />}
    </>
  );
  return (
    <div className="h-72 w-full" role="img" aria-label={spec.title}>
      <ResponsiveContainer width="100%" height="100%">
        {spec.type === 'line' ? (
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            {common}
            {spec.series.map((series, index) => (
              <Line
                key={series.name}
                type="monotone"
                dataKey={series.name}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
                dot
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            {common}
            {spec.series.map((series, index) => (
              <Bar
                key={series.name}
                dataKey={series.name}
                fill={COLORS[index % COLORS.length]}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
