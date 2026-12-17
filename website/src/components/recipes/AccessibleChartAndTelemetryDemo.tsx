import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Activity, RotateCcw, Table2 } from 'lucide-react';

type TimeframeKey = '24h' | '7d' | '30d';

interface DemoPoint {
  timestamp: string;
  value: number;
}

interface DemoSeries {
  id: string;
  label: string;
  unit: string;
  strokeDasharray?: string;
  points: DemoPoint[];
}

const DEMO_SERIES: Record<TimeframeKey, DemoSeries[]> = {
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

export function AccessibleChartAndTelemetryDemo() {
  const headingId = useId();
  const tableId = useId();
  const [timeframe, setTimeframe] = useState<TimeframeKey>('24h');
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showTable, setShowTable] = useState(false);
  const pointRefs = useRef<Array<SVGGElement | null>>([]);

  const allSeries = DEMO_SERIES[timeframe];
  const visibleSeries = allSeries.filter((s) => !hiddenIds.includes(s.id));
  const primarySeries = visibleSeries[0];
  const timestamps = primarySeries ? primarySeries.points.map((p) => p.timestamp) : [];
  const safeIndex = timestamps.length > 0 ? Math.min(activeIndex, timestamps.length - 1) : 0;

  const allValues = visibleSeries.flatMap((s) => s.points.map((p) => p.value));
  const minVal = allValues.length > 0 ? Math.min(...allValues) : 0;
  const maxVal = allValues.length > 0 ? Math.max(...allValues) : 100;
  const span = maxVal - minVal || 1;

  const width = 600;
  const height = 210;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xFor = (idx: number, total: number) =>
    total <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (total - 1)) * plotW;
  const yFor = (val: number) => padTop + plotH - ((val - minVal) / span) * plotH;

  function handlePointKeyDown(e: KeyboardEvent<SVGGElement>, idx: number) {
    if (timestamps.length === 0) return;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = Math.min(timestamps.length - 1, idx + 1);
    else if (e.key === 'ArrowLeft') next = Math.max(0, idx - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = timestamps.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActiveIndex(next);
      pointRefs.current[next]?.focus();
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <h3 id={headingId} className="text-sm font-semibold text-[var(--text-primary)]">
              Edge Telemetry &amp; Latency
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Tab to chart points and use Left/Right arrows, or toggle the semantic table.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Timeframe"
            className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5"
          >
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                aria-pressed={timeframe === tf}
                onClick={() => {
                  setTimeframe(tf);
                  setActiveIndex(0);
                }}
                className={`min-h-11 min-w-11 touch-manipulation rounded-md px-3 font-mono text-xs font-medium tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  timeframe === tf
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-expanded={showTable}
            aria-controls={tableId}
            onClick={() => setShowTable((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Table2 className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span>{showTable ? 'Hide table' : 'Data table'}</span>
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Metric series toggles">
        {allSeries.map((series, idx) => {
          const active = !hiddenIds.includes(series.id);
          return (
            <button
              key={series.id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                setHiddenIds((prev) =>
                  prev.includes(series.id) ? prev.filter((id) => id !== series.id) : [...prev, series.id],
                )
              }
              className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                active
                  ? 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] opacity-70'
              }`}
            >
              <svg width="16" height="8" viewBox="0 0 16 8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="16"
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
          className="mt-3 flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center"
        >
          <p className="text-xs text-[var(--text-muted)]">All metric series are hidden. Reset to inspect telemetry.</p>
          <button
            type="button"
            onClick={() => setHiddenIds([])}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset series</span>
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs tabular-nums"
          >
            <span className="font-semibold text-[var(--text-primary)]">Point: {timestamps[safeIndex]}</span>
            <div className="flex flex-wrap items-center gap-4">
              {visibleSeries.map((series) => (
                <span key={series.id} className="text-[var(--text-primary)]">
                  <span className="text-[var(--text-muted)]">{series.label}: </span>
                  <span className="font-semibold">
                    {series.points[safeIndex]?.value ?? '--'}
                    {series.unit}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <figure className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <svg
              role="img"
              aria-label={`Edge Telemetry (${timeframe}) multi-series chart`}
              viewBox={`0 0 ${width} ${height}`}
              className="h-52 w-full overflow-visible"
            >
              <title>Edge Telemetry ({timeframe})</title>
              {[minVal, Math.round(minVal + span / 2), maxVal].map((tick, i) => (
                <g key={`${tick}-${i}`}>
                  <line
                    x1={padLeft}
                    y1={yFor(tick)}
                    x2={width - padRight}
                    y2={yFor(tick)}
                    stroke="var(--border-hairline)"
                    strokeWidth={1}
                  />
                  <text
                    x={padLeft - 8}
                    y={yFor(tick) + 4}
                    textAnchor="end"
                    className="fill-[var(--text-muted)] font-mono text-[11px] tabular-nums"
                  >
                    {tick}
                  </text>
                </g>
              ))}
              {timestamps.map((ts, idx) => (
                <text
                  key={ts}
                  x={xFor(idx, timestamps.length)}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[var(--text-muted)] font-mono text-[11px] tabular-nums"
                >
                  {ts}
                </text>
              ))}
              {visibleSeries.map((series, sIdx) => (
                <polyline
                  key={series.id}
                  fill="none"
                  stroke={sIdx === 0 ? 'var(--brand-primary)' : 'var(--text-primary)'}
                  strokeWidth={2}
                  strokeDasharray={series.strokeDasharray}
                  vectorEffect="non-scaling-stroke"
                  points={series.points
                    .map((p, idx) => `${xFor(idx, series.points.length).toFixed(1)},${yFor(p.value).toFixed(1)}`)
                    .join(' ')}
                />
              ))}
              {timestamps.map((ts, idx) => {
                const x = xFor(idx, timestamps.length);
                const y = yFor(primarySeries.points[idx].value);
                const isSelected = idx === safeIndex;
                return (
                  <g
                    key={ts}
                    ref={(el) => {
                      pointRefs.current[idx] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${ts}: ${visibleSeries.map((s) => `${s.label} ${s.points[idx]?.value ?? 0}${s.unit}`).join(', ')}`}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    onKeyDown={(e) => handlePointKeyDown(e, idx)}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                  >
                    <circle cx={x} cy={y} r={14} fill="transparent" />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 5 : 3.5}
                      fill="var(--brand-primary)"
                      stroke="var(--surface-canvas)"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>
          </figure>
        </div>
      )}

      {showTable && visibleSeries.length > 0 && timestamps.length > 0 && (
        <div id={tableId} className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <table className="w-full min-w-[400px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] font-mono text-[var(--text-muted)]">
                <th scope="col" className="px-3 py-2">Interval</th>
                {visibleSeries.map((s) => (
                  <th key={s.id} scope="col" className="px-3 py-2">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timestamps.map((ts, idx) => (
                <tr key={ts} className="border-b border-[var(--border-hairline)] last:border-b-0">
                  <th scope="row" className="px-3 py-2 font-mono tabular-nums">{ts}</th>
                  {visibleSeries.map((s) => (
                    <td key={s.id} className="px-3 py-2 font-mono tabular-nums">
                      {s.points[idx]?.value ?? '--'}{s.unit}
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
