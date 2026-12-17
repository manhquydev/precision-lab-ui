/**
 * Precision Lab Recipe #34: Accessible Chart & Telemetry
 * Includes: AccessibleChartAndTelemetry
 *
 * Guidelines:
 * - Pure SVG multi-series time-series chart with role="img", descriptive aria-label, and <title>.
 * - Keyboard-focusable data points (tabIndex={0}, ArrowLeft/ArrowRight/Home/End) paired with a non-clipping readout bar.
 * - Distinct stroke + dash + marker encoding (never color-only), tabular-nums, and >= 44px touch targets.
 * - Toggleable semantic <table> inside overflow-x-auto plus sr-only summary and empty/zero-data state.
 */
'use client';

import { useId, useRef, useState } from 'react';
import { Activity, RotateCcw, Table2 } from 'lucide-react';

export type TimeframeKey = '24h' | '7d' | '30d';

export interface TelemetrySeriesPoint {
  timestamp: string;
  value: number;
}

export interface TelemetrySeries {
  id: string;
  label: string;
  unit?: string;
  strokeDasharray?: string;
  points: TelemetrySeriesPoint[];
}

export interface AccessibleChartAndTelemetryProps {
  title?: string;
  subtitle?: string;
  initialTimeframe?: TimeframeKey;
  seriesByTimeframe?: Record<TimeframeKey, TelemetrySeries[]>;
  emptyMessage?: string;
}

const DEFAULT_SERIES_BY_TIMEFRAME: Record<TimeframeKey, TelemetrySeries[]> = {
  '24h': [
    {
      id: 'throughput',
      label: 'Throughput (req/s)',
      unit: ' req/s',
      points: [
        { timestamp: '00:00', value: 420 },
        { timestamp: '04:00', value: 310 },
        { timestamp: '08:00', value: 680 },
        { timestamp: '12:00', value: 940 },
        { timestamp: '16:00', value: 870 },
        { timestamp: '20:00', value: 740 },
        { timestamp: '24:00', value: 610 },
      ],
    },
    {
      id: 'latency',
      label: 'p95 Latency (ms)',
      unit: ' ms',
      strokeDasharray: '5 4',
      points: [
        { timestamp: '00:00', value: 145 },
        { timestamp: '04:00', value: 120 },
        { timestamp: '08:00', value: 190 },
        { timestamp: '12:00', value: 240 },
        { timestamp: '16:00', value: 215 },
        { timestamp: '20:00', value: 175 },
        { timestamp: '24:00', value: 150 },
      ],
    },
  ],
  '7d': [
    {
      id: 'throughput',
      label: 'Throughput (req/s)',
      unit: ' req/s',
      points: [
        { timestamp: 'Mon', value: 620 },
        { timestamp: 'Tue', value: 790 },
        { timestamp: 'Wed', value: 840 },
        { timestamp: 'Thu', value: 910 },
        { timestamp: 'Fri', value: 980 },
        { timestamp: 'Sat', value: 540 },
        { timestamp: 'Sun', value: 490 },
      ],
    },
    {
      id: 'latency',
      label: 'p95 Latency (ms)',
      unit: ' ms',
      strokeDasharray: '5 4',
      points: [
        { timestamp: 'Mon', value: 168 },
        { timestamp: 'Tue', value: 184 },
        { timestamp: 'Wed', value: 192 },
        { timestamp: 'Thu', value: 205 },
        { timestamp: 'Fri', value: 224 },
        { timestamp: 'Sat', value: 142 },
        { timestamp: 'Sun', value: 136 },
      ],
    },
  ],
  '30d': [
    {
      id: 'throughput',
      label: 'Throughput (req/s)',
      unit: ' req/s',
      points: [
        { timestamp: 'W1', value: 580 },
        { timestamp: 'W2', value: 710 },
        { timestamp: 'W3', value: 860 },
        { timestamp: 'W4', value: 950 },
      ],
    },
    {
      id: 'latency',
      label: 'p95 Latency (ms)',
      unit: ' ms',
      strokeDasharray: '5 4',
      points: [
        { timestamp: 'W1', value: 195 },
        { timestamp: 'W2', value: 182 },
        { timestamp: 'W3', value: 174 },
        { timestamp: 'W4', value: 162 },
      ],
    },
  ],
};

const TIMEFRAMES: TimeframeKey[] = ['24h', '7d', '30d'];

export function AccessibleChartAndTelemetry({
  title = 'Edge Telemetry & Latency',
  subtitle = 'Multi-series time-series chart with keyboard point inspection and semantic data table fallback.',
  initialTimeframe = '24h',
  seriesByTimeframe = DEFAULT_SERIES_BY_TIMEFRAME,
  emptyMessage = 'No telemetry series selected or no data points available for this timeframe.',
}: AccessibleChartAndTelemetryProps) {
  const headingId = useId();
  const tableId = useId();
  const [timeframe, setTimeframe] = useState<TimeframeKey>(initialTimeframe);
  const allSeries = seriesByTimeframe[timeframe] ?? [];
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showTable, setShowTable] = useState<boolean>(false);
  const pointRefs = useRef<Array<SVGGElement | null>>([]);

  const visibleSeries = allSeries.filter((s) => !hiddenIds.includes(s.id));
  const primarySeries = visibleSeries[0];
  const timestamps = primarySeries ? primarySeries.points.map((p) => p.timestamp) : [];
  const safeIndex = timestamps.length > 0 ? Math.min(activeIndex, timestamps.length - 1) : 0;

  const allValues = visibleSeries.flatMap((s) => s.points.map((p) => p.value));
  const minValue = allValues.length > 0 ? Math.min(...allValues) : 0;
  const maxValue = allValues.length > 0 ? Math.max(...allValues) : 100;
  const span = maxValue - minValue || 1;

  const width = 640;
  const height = 220;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 30;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  function xForIndex(index: number, total: number): number {
    if (total <= 1) return padLeft + plotWidth / 2;
    return padLeft + (index / (total - 1)) * plotWidth;
  }

  function yForValue(value: number): number {
    const normalized = (value - minValue) / span;
    return padTop + plotHeight - normalized * plotHeight;
  }

  function toggleSeries(seriesId: string) {
    setHiddenIds((prev) =>
      prev.includes(seriesId) ? prev.filter((id) => id !== seriesId) : [...prev, seriesId],
    );
  }

  function handleResetFilters() {
    setHiddenIds([]);
    setActiveIndex(0);
  }

  function handlePointKeyDown(e: React.KeyboardEvent<SVGGElement>, index: number) {
    if (timestamps.length === 0) return;
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = Math.min(timestamps.length - 1, index + 1);
    } else if (e.key === 'ArrowLeft') {
      nextIndex = Math.max(0, index - 1);
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = timestamps.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      setActiveIndex(nextIndex);
      pointRefs.current[nextIndex]?.focus();
    }
  }

  const activeTimestamp = timestamps[safeIndex] ?? '--';
  const chartAriaLabel =
    visibleSeries.length > 0 && timestamps.length > 0
      ? `${title} (${timeframe}): ${visibleSeries
          .map((s) => {
            const latest = s.points[s.points.length - 1];
            return `${s.label} latest ${latest?.value ?? 0}${s.unit ?? ''}`;
          })
          .join(', ')}. Use Left and Right arrow keys to inspect data points.`
      : `${title}: empty state`;

  const midValue = Math.round(minValue + span / 2);

  return (
    <section
      aria-labelledby={headingId}
      data-slot="accessible-chart-and-telemetry"
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <h2 id={headingId} className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Timeframe"
            className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5"
          >
            {TIMEFRAMES.map((tf) => {
              const active = timeframe === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setTimeframe(tf);
                    setActiveIndex(0);
                  }}
                  className={`min-h-11 min-w-11 touch-manipulation rounded-md px-3 font-mono text-xs font-medium tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                    active
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-expanded={showTable}
            aria-controls={tableId}
            onClick={() => setShowTable((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors motion-reduce:transition-none hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Table2 className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{showTable ? 'Hide table' : 'Data table'}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Metric series toggles">
        {allSeries.map((series, idx) => {
          const isVisible = !hiddenIds.includes(series.id);
          return (
            <button
              key={series.id}
              type="button"
              aria-pressed={isVisible}
              onClick={() => toggleSeries(series.id)}
              className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                isVisible
                  ? 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] opacity-70'
              }`}
            >
              <svg width="18" height="8" viewBox="0 0 18 8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={idx === 0 ? 'var(--brand-primary)' : 'var(--text-primary)'}
                  strokeWidth={2}
                  strokeDasharray={series.strokeDasharray}
                />
              </svg>
              <span>{series.label}</span>
            </button>
          );
        })}
      </div>

      {visibleSeries.length === 0 || timestamps.length === 0 ? (
        <div
          role="status"
          className="mt-4 flex min-h-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center"
        >
          <p className="max-w-md text-sm text-[var(--text-muted)]">{emptyMessage}</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset series</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs tabular-nums"
          >
            <span className="font-semibold text-[var(--text-primary)]">Point: {activeTimestamp}</span>
            <div className="flex flex-wrap items-center gap-4">
              {visibleSeries.map((series, sIdx) => {
                const pt = series.points[safeIndex];
                return (
                  <span key={series.id} className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2 w-2 ${
                        sIdx === 0 ? 'rounded-full bg-[var(--brand-primary)]' : 'bg-[var(--text-primary)]'
                      }`}
                    />
                    <span className="text-[var(--text-muted)]">{series.label}:</span>
                    <span className="font-semibold">
                      {pt ? pt.value : '--'}
                      {series.unit ?? ''}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          <figure className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <svg
              role="img"
              aria-label={chartAriaLabel}
              viewBox={`0 0 ${width} ${height}`}
              className="h-56 w-full overflow-visible"
            >
              <title>
                {title} ({timeframe})
              </title>

              {[minValue, midValue, maxValue].map((tickVal, idx) => {
                const y = yForValue(tickVal);
                return (
                  <g key={`${tickVal}-${idx}`}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="var(--border-hairline)"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[var(--text-muted)] font-mono text-[11px] tabular-nums"
                    >
                      {tickVal}
                    </text>
                  </g>
                );
              })}

              {timestamps.map((ts, idx) => {
                const x = xForIndex(idx, timestamps.length);
                return (
                  <text
                    key={ts}
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-[var(--text-muted)] font-mono text-[11px] tabular-nums"
                  >
                    {ts}
                  </text>
                );
              })}

              {visibleSeries.map((series, sIdx) => {
                const coords = series.points.map((pt, idx) => ({
                  x: xForIndex(idx, series.points.length),
                  y: yForValue(pt.value),
                }));
                const pointsAttr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
                return (
                  <polyline
                    key={series.id}
                    fill="none"
                    stroke={sIdx === 0 ? 'var(--brand-primary)' : 'var(--text-primary)'}
                    strokeWidth={2}
                    strokeDasharray={series.strokeDasharray}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    points={pointsAttr}
                  />
                );
              })}

              {timestamps.map((ts, idx) => {
                const x = xForIndex(idx, timestamps.length);
                const primaryPoint = primarySeries.points[idx];
                const y = yForValue(primaryPoint.value);
                const isSelected = idx === safeIndex;
                const pointLabel = `${ts}: ${visibleSeries
                  .map((s) => `${s.label} ${s.points[idx]?.value ?? 0}${s.unit ?? ''}`)
                  .join(', ')}`;

                return (
                  <g
                    key={ts}
                    ref={(el) => {
                      pointRefs.current[idx] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={pointLabel}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    onKeyDown={(e) => handlePointKeyDown(e, idx)}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                  >
                    {isSelected && (
                      <line
                        x1={x}
                        y1={padTop}
                        x2={x}
                        y2={height - padBottom}
                        stroke="var(--border-hairline)"
                        strokeWidth={1}
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle cx={x} cy={y} r={14} fill="transparent" />
                    {visibleSeries.map((series, sIdx) => {
                      const pt = series.points[idx];
                      if (!pt) return null;
                      const py = yForValue(pt.value);
                      if (sIdx === 0) {
                        return (
                          <circle
                            key={series.id}
                            cx={x}
                            cy={py}
                            r={isSelected ? 5 : 3.5}
                            fill="var(--brand-primary)"
                            stroke="var(--surface-canvas)"
                            strokeWidth={1.5}
                          />
                        );
                      }
                      return (
                        <rect
                          key={series.id}
                          x={x - (isSelected ? 4 : 3)}
                          y={py - (isSelected ? 4 : 3)}
                          width={isSelected ? 8 : 6}
                          height={isSelected ? 8 : 6}
                          fill="var(--text-primary)"
                          stroke="var(--surface-canvas)"
                          strokeWidth={1.5}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>Use Tab and Left/Right arrow keys to inspect each timestamp.</span>
              <span className="font-mono tabular-nums">
                Range: {minValue} to {maxValue}
              </span>
            </figcaption>
          </figure>

          <p className="sr-only">
            {title} for {timeframe}. Showing {visibleSeries.length} series across {timestamps.length} intervals, ranging
            from {minValue} to {maxValue}.
          </p>
        </div>
      )}

      {showTable && visibleSeries.length > 0 && timestamps.length > 0 && (
        <div
          id={tableId}
          className="mt-4 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
        >
          <table className="w-full min-w-[420px] border-collapse text-left text-xs">
            <caption className="sr-only">
              {title} data table ({timeframe})
            </caption>
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] font-mono text-[var(--text-muted)]">
                <th scope="col" className="px-3 py-2.5 font-medium">
                  Interval
                </th>
                {visibleSeries.map((series) => (
                  <th key={series.id} scope="col" className="px-3 py-2.5 font-medium">
                    {series.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timestamps.map((ts, idx) => (
                <tr
                  key={ts}
                  className={`border-b border-[var(--border-hairline)] last:border-b-0 ${
                    idx === safeIndex ? 'bg-[var(--surface-elevated)]' : ''
                  }`}
                >
                  <th scope="row" className="px-3 py-2 font-mono font-medium tabular-nums text-[var(--text-primary)]">
                    {ts}
                  </th>
                  {visibleSeries.map((series) => (
                    <td key={series.id} className="px-3 py-2 font-mono tabular-nums text-[var(--text-primary)]">
                      {series.points[idx]?.value ?? '--'}
                      {series.unit ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
