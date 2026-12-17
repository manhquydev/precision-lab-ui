/**
 * Precision Lab Recipe: Async Lifecycle Data View
 * Covers all 4 async data states: loading (aria-busy skeleton), empty (first-run vs. zero-match),
 * error (role="alert" structured retry + stale-snapshot toggle), and populated (KPI strip + filterable table).
 */
'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Database,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';

export type AsyncLifecycleState = 'loading' | 'empty' | 'error' | 'populated';

export interface DeploymentTelemetryRow {
  id: string;
  service: string;
  region: string;
  status: 'healthy' | 'degraded' | 'syncing';
  p95LatencyMs: number;
  requestsPerMin: number;
  updatedAt: string;
}

export interface AsyncLifecycleDataViewProps {
  initialState?: AsyncLifecycleState;
  rows?: DeploymentTelemetryRow[];
  firstRunEmpty?: boolean;
  requestId?: string;
  errorMessage?: string;
  onRetry?: () => void;
  onCreateFirst?: () => void;
}

const DEFAULT_ROWS: DeploymentTelemetryRow[] = [
  {
    id: 'dep-901',
    service: 'edge-router-v4',
    region: 'iad-01',
    status: 'healthy',
    p95LatencyMs: 24,
    requestsPerMin: 18420,
    updatedAt: '2026-12-17 13:40',
  },
  {
    id: 'dep-902',
    service: 'token-compiler-api',
    region: 'fra-02',
    status: 'healthy',
    p95LatencyMs: 31,
    requestsPerMin: 9640,
    updatedAt: '2026-12-17 13:38',
  },
  {
    id: 'dep-903',
    service: 'telemetry-ingest',
    region: 'sin-01',
    status: 'degraded',
    p95LatencyMs: 148,
    requestsPerMin: 4120,
    updatedAt: '2026-12-17 13:35',
  },
  {
    id: 'dep-904',
    service: 'auth-session-edge',
    region: 'sjc-01',
    status: 'syncing',
    p95LatencyMs: 42,
    requestsPerMin: 12300,
    updatedAt: '2026-12-17 13:31',
  },
];

const STATUS_BADGE: Record<DeploymentTelemetryRow['status'], string> = {
  healthy: 'Healthy',
  degraded: 'Degraded',
  syncing: 'Syncing',
};

export function AsyncLifecycleDataView({
  initialState = 'populated',
  rows = DEFAULT_ROWS,
  firstRunEmpty = false,
  requestId = 'req_84f1c20a',
  errorMessage = 'Upstream telemetry stream timed out after 5000ms.',
  onRetry,
  onCreateFirst,
}: AsyncLifecycleDataViewProps) {
  const [lifecycle, setLifecycle] = useState<AsyncLifecycleState>(initialState);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DeploymentTelemetryRow['status']>('all');
  const [showStaleSnapshot, setShowStaleSnapshot] = useState(false);

  const activeRows = useMemo(() => {
    if (lifecycle === 'empty' && firstRunEmpty) return [];
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      const matchesQuery =
        !q ||
        row.service.toLowerCase().includes(q) ||
        row.region.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [firstRunEmpty, lifecycle, rows, search, statusFilter]);

  const effectiveEmpty = lifecycle === 'empty' || (lifecycle === 'populated' && activeRows.length === 0);
  const isZeroMatch = !firstRunEmpty && (search.trim() !== '' || statusFilter !== 'all' || lifecycle === 'empty');

  const avgP95 = activeRows.length
    ? Math.round(activeRows.reduce((acc, r) => acc + r.p95LatencyMs, 0) / activeRows.length)
    : 0;
  const totalRpm = activeRows.reduce((acc, r) => acc + r.requestsPerMin, 0);

  function handleResetFilters() {
    setSearch('');
    setStatusFilter('all');
    if (lifecycle === 'empty' && !firstRunEmpty) {
      setLifecycle('populated');
    }
  }

  return (
    <section
      data-slot="async-lifecycle-data-view"
      aria-label="Deployment telemetry lifecycle"
      className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Deployment Telemetry
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Live edge nodes, p95 latency, and request throughput.
          </p>
        </div>

        <div role="tablist" aria-label="Lifecycle state" className="flex flex-wrap gap-1.5">
          {(['populated', 'loading', 'empty', 'error'] as const).map((state) => {
            const active = lifecycle === state;
            return (
              <button
                key={state}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLifecycle(state)}
                className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-3 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {state}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Filter deployments"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') {
                setSearch('');
              }
            }}
            placeholder="Filter by service, region, or ID..."
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
          {(['all', 'healthy', 'degraded', 'syncing'] as const).map((status) => {
            const selected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={selected}
                onClick={() => setStatusFilter(status)}
                className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-3 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none ${
                  selected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* State 1: Loading Skeleton */}
      {lifecycle === 'loading' ? (
        <div
          aria-busy="true"
          aria-label="Loading telemetry"
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 motion-reduce:animate-none"
              >
                <div className="h-3 w-20 rounded bg-[var(--border-hairline)]" />
                <div className="mt-3 h-6 w-24 rounded bg-[var(--border-hairline)]" />
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-10 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      ) : null}

      {/* State 2: Error Alert with Request ID & Stale-Snapshot Toggle */}
      {lifecycle === 'error' ? (
        <div className="space-y-3">
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Telemetry feed unavailable
                </p>
                <p className="text-xs text-[var(--text-muted)]">{errorMessage}</p>
                <p className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  Request ID: {requestId}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={showStaleSnapshot}
                onClick={() => setShowStaleSnapshot((prev) => !prev)}
                className="min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
              >
                {showStaleSnapshot ? 'Hide stale snapshot' : 'View stale snapshot'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onRetry?.();
                  setLifecycle('populated');
                }}
                className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>

          {showStaleSnapshot ? (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <p className="mb-2 font-mono text-[11px] text-[var(--text-muted)]">
                Cached snapshot (read-only)
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                      <th className="px-3 py-2 font-medium">Service</th>
                      <th className="px-3 py-2 font-medium">Region</th>
                      <th className="px-3 py-2 font-medium">p95</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 2).map((row) => (
                      <tr key={row.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                        <td className="px-3 py-2 font-mono">{row.service}</td>
                        <td className="px-3 py-2 font-mono">{row.region}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{row.p95LatencyMs} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* State 3: Empty (First-Run Onboarding vs Zero-Match Reset) */}
      {lifecycle !== 'loading' && lifecycle !== 'error' && effectiveEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-6 py-10 text-center">
          <Database className="h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
            {isZeroMatch ? 'No matching deployments' : 'Connect your first edge service'}
          </h3>
          <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">
            {isZeroMatch
              ? 'No telemetry rows match the current search or status filter.'
              : 'Register a service endpoint to stream p95 latency and request throughput.'}
          </p>
          {isZeroMatch ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onCreateFirst?.();
                setLifecycle('populated');
              }}
              className="mt-4 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
            >
              <span>Connect service</span>
            </button>
          )}
        </div>
      ) : null}

      {/* State 4: Populated KPI Strip + Filterable Table */}
      {lifecycle === 'populated' && activeRows.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Active nodes
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                {activeRows.length}
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Mean p95 latency
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                {avgP95} ms
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Total throughput
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                {totalRpm.toLocaleString()} rpm
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="px-3 py-2.5 font-medium">Service</th>
                  <th className="px-3 py-2.5 font-medium">Region</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">p95</th>
                  <th className="px-3 py-2.5 text-right font-medium">Throughput</th>
                  <th className="px-3 py-2.5 text-right font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {activeRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--border-hairline)] last:border-b-0 hover:bg-[var(--surface-elevated)]"
                  >
                    <td className="px-3 py-2.5 font-mono font-medium text-[var(--text-primary)]">
                      {row.service}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[var(--text-muted)]">{row.region}</td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">
                        {STATUS_BADGE[row.status]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {row.p95LatencyMs} ms
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {row.requestsPerMin.toLocaleString()} rpm
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[var(--text-muted)]">
                      {row.updatedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
export default AsyncLifecycleDataView;
