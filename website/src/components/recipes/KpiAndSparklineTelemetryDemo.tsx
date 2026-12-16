import { useId, useState } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

interface TelemetryPoint {
  label: string;
  value: number;
}

interface KpiMetricItem {
  id: string;
  label: string;
  value: string;
  deltaPercent: number;
  unit: string;
  series: TelemetryPoint[];
}

const METRICS_BY_TIMEFRAME: Record<string, KpiMetricItem[]> = {
  '24h': [
    {
      id: 'throughput',
      label: 'Edge Requests',
      value: '1.42M',
      deltaPercent: 12.4,
      unit: 'k/hr',
      series: [
        { label: '00:00', value: 48 },
        { label: '04:00', value: 52 },
        { label: '08:00', value: 64 },
        { label: '12:00', value: 78 },
        { label: '16:00', value: 74 },
        { label: '20:00', value: 89 },
      ],
    },
    {
      id: 'latency',
      label: 'P95 Latency',
      value: '41.2 ms',
      deltaPercent: -8.1,
      unit: ' ms',
      series: [
        { label: '00:00', value: 51 },
        { label: '04:00', value: 49 },
        { label: '08:00', value: 46 },
        { label: '12:00', value: 44 },
        { label: '16:00', value: 43 },
        { label: '20:00', value: 41 },
      ],
    },
    {
      id: 'availability',
      label: 'Availability',
      value: '99.98%',
      deltaPercent: 0,
      unit: '%',
      series: [
        { label: '00:00', value: 99.97 },
        { label: '04:00', value: 99.98 },
        { label: '08:00', value: 99.98 },
        { label: '12:00', value: 99.99 },
        { label: '16:00', value: 99.98 },
        { label: '20:00', value: 99.98 },
      ],
    },
  ],
  '7d': [
    {
      id: 'throughput',
      label: 'Edge Requests',
      value: '9.84M',
      deltaPercent: 18.7,
      unit: 'M',
      series: [
        { label: 'Mon', value: 1.1 },
        { label: 'Tue', value: 1.3 },
        { label: 'Wed', value: 1.25 },
        { label: 'Thu', value: 1.48 },
        { label: 'Fri', value: 1.62 },
        { label: 'Sun', value: 1.71 },
      ],
    },
    {
      id: 'latency',
      label: 'P95 Latency',
      value: '43.8 ms',
      deltaPercent: -4.6,
      unit: ' ms',
      series: [
        { label: 'Mon', value: 49 },
        { label: 'Tue', value: 48 },
        { label: 'Wed', value: 47 },
        { label: 'Thu', value: 45 },
        { label: 'Fri', value: 44 },
        { label: 'Sun', value: 43.8 },
      ],
    },
    {
      id: 'availability',
      label: 'Availability',
      value: '99.99%',
      deltaPercent: 0.1,
      unit: '%',
      series: [
        { label: 'Mon', value: 99.96 },
        { label: 'Tue', value: 99.98 },
        { label: 'Wed', value: 99.99 },
        { label: 'Thu', value: 99.99 },
        { label: 'Fri', value: 99.99 },
        { label: 'Sun', value: 99.99 },
      ],
    },
  ],
  '30d': [
    {
      id: 'throughput',
      label: 'Edge Requests',
      value: '41.6M',
      deltaPercent: 24.2,
      unit: 'M',
      series: [
        { label: 'W1', value: 8.4 },
        { label: 'W2', value: 9.6 },
        { label: 'W3', value: 11.1 },
        { label: 'W4', value: 12.5 },
      ],
    },
    {
      id: 'latency',
      label: 'P95 Latency',
      value: '45.0 ms',
      deltaPercent: -11.3,
      unit: ' ms',
      series: [
        { label: 'W1', value: 53 },
        { label: 'W2', value: 50 },
        { label: 'W3', value: 47 },
        { label: 'W4', value: 45 },
      ],
    },
    {
      id: 'availability',
      label: 'Availability',
      value: '99.98%',
      deltaPercent: 0,
      unit: '%',
      series: [
        { label: 'W1', value: 99.97 },
        { label: 'W2', value: 99.98 },
        { label: 'W3', value: 99.98 },
        { label: 'W4', value: 99.98 },
      ],
    },
  ],
};

const ENDPOINT_METERS = [
  { id: 'api-auth', label: '/api/v1/auth/session', value: 24, max: 100, formattedValue: '24 ms' },
  { id: 'api-registry', label: '/api/v1/registry/search', value: 41, max: 100, formattedValue: '41 ms' },
  { id: 'api-audit', label: '/api/v1/audit/static', value: 68, max: 100, formattedValue: '68 ms' },
];

function TrendDeltaPill({ deltaPercent }: { deltaPercent: number }) {
  const isUp = deltaPercent > 0;
  const isDown = deltaPercent < 0;
  const prefix = isUp ? '+' : isDown ? '-' : '';
  const formatted = `${prefix}${Math.abs(deltaPercent).toFixed(1)}%`;

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
      {isUp && <TrendingUp className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />}
      {isDown && <TrendingDown className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />}
      {!isUp && !isDown && <Minus className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />}
      <span>{formatted}</span>
    </span>
  );
}

function SvgSparkline({
  series,
  caption,
  unit,
}: {
  series: TelemetryPoint[];
  caption: string;
  unit: string;
}) {
  const gradientId = useId();
  const width = 200;
  const height = 56;
  const padY = 6;

  const values = series.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || 1;

  const coords = series.map((point, index) => {
    const x = series.length === 1 ? width / 2 : (index / (series.length - 1)) * width;
    const normalized = (point.value - minVal) / span;
    const y = height - padY - normalized * (height - padY * 2);
    return { x, y };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPoints = `0,${height} ${linePoints} ${width},${height}`;

  return (
    <figure className="min-w-0 space-y-1.5">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" className="h-14 w-full overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--brand-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill={`url(#${gradientId})`} />
        <polyline
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          points={linePoints}
        />
      </svg>
      <figcaption className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
        <span>{series[0]?.label}</span>
        <span>{series[series.length - 1]?.label}</span>
      </figcaption>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>
                {point.value}
                {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function KpiAndSparklineTelemetryDemo() {
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const activeMetrics = METRICS_BY_TIMEFRAME[timeframe];

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          Runtime telemetry
        </h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Telemetry timeframe">
          {(['24h', '7d', '30d'] as const).map((tf) => {
            const active = tf === timeframe;
            return (
              <button
                key={tf}
                type="button"
                aria-pressed={active}
                onClick={() => setTimeframe(tf)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center touch-manipulation rounded-lg border px-3 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tf}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {activeMetrics.map((metric) => (
          <article
            key={metric.id}
            className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[var(--text-muted)]">{metric.label}</p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {metric.value}
                </p>
              </div>
              <TrendDeltaPill deltaPercent={metric.deltaPercent} />
            </div>
            <SvgSparkline
              series={metric.series}
              caption={`${metric.label} (${timeframe})`}
              unit={metric.unit}
            />
          </article>
        ))}
      </div>

      <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
          Endpoint latency distribution
        </h4>
        <ul className="mt-3 space-y-3">
          {ENDPOINT_METERS.map((item) => {
            const pct = Math.min(100, Math.round((item.value / item.max) * 100));
            return (
              <li key={item.id} className="min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-mono text-[var(--text-primary)]">{item.label}</span>
                  <span className="shrink-0 font-mono tabular-nums text-[var(--text-muted)]">
                    {item.formattedValue}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={item.label}
                  aria-valuemin={0}
                  aria-valuemax={item.max}
                  aria-valuenow={item.value}
                  className="h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
