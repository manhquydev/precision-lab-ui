/**
 * Precision Lab Recipe: KPI & Sparkline Telemetry
 * Includes: KpiTelemetryGrid, SvgSparkline, ComparisonMeterList, TrendDeltaPill
 *
 * Guidelines:
 * - Zero-dependency pure SVG sparkline (`<polyline>` + subtle area fill via `var(--brand-primary)` and `vectorEffect="non-scaling-stroke"`).
 * - Semantic `<figure>` + `<figcaption>` + `.sr-only` `<table>` data fallback for screen readers.
 * - `TrendDeltaPill` uses `tabular-nums`, Lucide stroke icons, and explicit `+`/`-` text prefix (never color-only or emoji).
 * - Timeframe filter buttons enforce `type="button"`, `min-h-11`, `aria-pressed`, `touch-manipulation`, and `motion-reduce:transition-none`.
 */
'use client';

import { useId, useState } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

export interface TelemetryPoint {
  label: string;
  value: number;
}

export interface KpiMetricItem {
  id: string;
  label: string;
  value: string;
  deltaPercent: number;
  unit?: string;
  series: TelemetryPoint[];
}

export interface ComparisonMeterItem {
  id: string;
  label: string;
  value: number;
  max: number;
  formattedValue: string;
}

export function TrendDeltaPill({
  deltaPercent,
}: {
  deltaPercent: number;
}) {
  const isUp = deltaPercent > 0;
  const isDown = deltaPercent < 0;
  const prefix = isUp ? '+' : isDown ? '-' : '';
  const formatted = `${prefix}${Math.abs(deltaPercent).toFixed(1)}%`;

  return (
    <span
      data-slot="trend-delta-pill"
      data-trend={isUp ? 'up' : isDown ? 'down' : 'flat'}
      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]"
    >
      {isUp && <TrendingUp className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />}
      {isDown && <TrendingDown className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />}
      {!isUp && !isDown && <Minus className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />}
      <span>{formatted}</span>
    </span>
  );
}

export function SvgSparkline({
  series,
  caption,
  unit = '',
}: {
  series: TelemetryPoint[];
  caption: string;
  unit?: string;
}) {
  const gradientId = useId();
  const width = 200;
  const height = 56;
  const padY = 6;

  if (series.length === 0) {
    return null;
  }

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
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-14 w-full overflow-visible"
      >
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

export function ComparisonMeterList({
  title = 'Endpoint latency distribution',
  items,
}: {
  title?: string;
  items: ComparisonMeterItem[];
}) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      data-slot="comparison-meter-list"
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]"
    >
      <h3 id={headingId} className="text-sm font-semibold text-[var(--text-primary)]">
        {title}
      </h3>
      <ul className="mt-3 space-y-3">
        {items.map((item) => {
          const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
          return (
            <li key={item.id} className="min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-[var(--text-primary)]">{item.label}</span>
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
  );
}

export function KpiTelemetryGrid({
  title = 'Runtime telemetry',
  timeframes = ['24h', '7d', '30d'],
  metricsByTimeframe,
  meters,
}: {
  title?: string;
  timeframes?: string[];
  metricsByTimeframe: Record<string, KpiMetricItem[]>;
  meters?: ComparisonMeterItem[];
}) {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframes[0] ?? '24h');
  const activeMetrics = metricsByTimeframe[selectedTimeframe] ?? [];
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      data-slot="kpi-telemetry-grid"
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Telemetry timeframe">
          {timeframes.map((tf) => {
            const active = tf === selectedTimeframe;
            return (
              <button
                key={tf}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTimeframe(tf)}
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
              caption={`${metric.label} (${selectedTimeframe})`}
              unit={metric.unit}
            />
          </article>
        ))}
      </div>

      {meters && meters.length > 0 && <ComparisonMeterList items={meters} />}
    </section>
  );
}
