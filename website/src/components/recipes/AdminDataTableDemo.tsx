import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

interface ServiceRow {
  id: string;
  service: string;
  region: string;
  latencyMs: number;
  requestsPerMin: number;
  status: 'healthy' | 'degraded';
}

const SAMPLE_ROWS: ServiceRow[] = [
  { id: 'svc-1', service: 'edge-mcp-router', region: 'iad-01', latencyMs: 14, requestsPerMin: 18420, status: 'healthy' },
  { id: 'svc-2', service: 'dtcg-token-compiler', region: 'sin-02', latencyMs: 22, requestsPerMin: 9140, status: 'healthy' },
  { id: 'svc-3', service: 'audit-static-worker', region: 'sgn-01', latencyMs: 9, requestsPerMin: 12650, status: 'healthy' },
  { id: 'svc-4', service: 'playwright-runner', region: 'fra-03', latencyMs: 68, requestsPerMin: 1420, status: 'degraded' },
];

type SortKey = 'service' | 'latencyMs' | 'requestsPerMin';

const DEMO_COPY: Record<
  Locale,
  {
    filterPlaceholder: string;
    clearFilter: string;
    selectedSuffix: string;
    clearSelection: string;
    colService: string;
    colRegion: string;
    colLatency: string;
    colRpm: string;
    colStatus: string;
    empty: string;
  }
> = {
  en: {
    filterPlaceholder: 'Filter services or regions...',
    clearFilter: 'Clear filter',
    selectedSuffix: 'selected',
    clearSelection: 'Clear selection',
    colService: 'Service',
    colRegion: 'Region',
    colLatency: 'P95 (ms)',
    colRpm: 'Req/min',
    colStatus: 'Status',
    empty: 'No matching services.',
  },
  vi: {
    filterPlaceholder: 'Lọc dịch vụ hoặc vùng...',
    clearFilter: 'Xóa bộ lọc',
    selectedSuffix: 'đã chọn',
    clearSelection: 'Bỏ chọn',
    colService: 'Dịch vụ',
    colRegion: 'Vùng',
    colLatency: 'P95 (ms)',
    colRpm: 'Req/phút',
    colStatus: 'Trạng thái',
    empty: 'Không có dịch vụ phù hợp.',
  },
  zh: {
    filterPlaceholder: '筛选服务或区域...',
    clearFilter: '清除筛选',
    selectedSuffix: '已选',
    clearSelection: '清除选择',
    colService: '服务',
    colRegion: '区域',
    colLatency: 'P95 (ms)',
    colRpm: '请求/分',
    colStatus: '状态',
    empty: '没有匹配的服务。',
  },
  ja: {
    filterPlaceholder: 'サービスまたはリージョンを絞り込み...',
    clearFilter: 'フィルターをクリア',
    selectedSuffix: '件選択',
    clearSelection: '選択解除',
    colService: 'サービス',
    colRegion: 'リージョン',
    colLatency: 'P95 (ms)',
    colRpm: 'Req/分',
    colStatus: '状態',
    empty: '一致するサービスがありません。',
  },
  ko: {
    filterPlaceholder: '서비스 또는 리전 필터링...',
    clearFilter: '필터 지우기',
    selectedSuffix: '개 선택됨',
    clearSelection: '선택 해제',
    colService: '서비스',
    colRegion: '리전',
    colLatency: 'P95 (ms)',
    colRpm: '요청/분',
    colStatus: '상태',
    empty: '일치하는 서비스가 없습니다.',
  },
  es: {
    filterPlaceholder: 'Filtrar servicios o regiones...',
    clearFilter: 'Limpiar filtro',
    selectedSuffix: 'seleccionados',
    clearSelection: 'Limpiar selección',
    colService: 'Servicio',
    colRegion: 'Región',
    colLatency: 'P95 (ms)',
    colRpm: 'Req/min',
    colStatus: 'Estado',
    empty: 'No hay servicios coincidentes.',
  },
};

export function AdminDataTableDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const filterId = useId();
  const selectAllRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey | null>('latencyMs');
  const [sortDir, setSortDir] = useState<'asc' | 'desc' | null>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>(['svc-1']);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAMPLE_ROWS;
    return SAMPLE_ROWS.filter(
      (r) => r.service.toLowerCase().includes(q) || r.region.toLowerCase().includes(q)
    );
  }, [query]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      const cmp = String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleIds = sorted.map((r) => r.id);
  const selectedVisible = visibleIds.filter((id) => selectedSet.has(id)).length;
  const allSelected = visibleIds.length > 0 && selectedVisible === visibleIds.length;
  const someSelected = selectedVisible > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const toggleSort = (key: SortKey) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortKey(null);
      setSortDir(null);
    }
  };

  const toggleAll = () => {
    if (allSelected) {
      const vis = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !vis.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey === key && sortDir === 'asc') {
      return <ArrowUp className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />;
    }
    if (sortKey === key && sortDir === 'desc') {
      return <ArrowDown className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />;
    }
    return <ArrowUpDown className="h-3.5 w-3.5 opacity-60" strokeWidth={1.75} />;
  };

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <label htmlFor={filterId} className="sr-only">
            {copy.filterPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id={filterId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.currentTarget.blur();
              }
            }}
            placeholder={copy.filterPlaceholder}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] py-2 pr-11 pl-9 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none md:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={copy.clearFilter}
              className="absolute top-1/2 right-0 inline-flex min-h-11 min-w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {selectedIds.length} {copy.selectedSuffix}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {copy.clearSelection}
            </button>
          </div>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-6 py-8 text-center text-sm text-[var(--text-muted)]">
          {copy.empty}
        </div>
      ) : (
        <>
          <div className="hidden max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] md:block">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
                <tr>
                  <th scope="col" className="w-12 px-2 py-1">
                    <label className="inline-flex min-h-11 min-w-11 cursor-pointer touch-manipulation items-center justify-center">
                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        aria-label="Select all rows"
                        className="h-4 w-4 accent-[var(--brand-primary)]"
                      />
                    </label>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortKey === 'service' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className="px-3 py-1 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('service')}
                      className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 hover:text-[var(--text-primary)]"
                    >
                      <span>{copy.colService}</span>
                      {renderSortIcon('service')}
                    </button>
                  </th>
                  <th scope="col" className="px-3 py-1 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.colRegion}
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortKey === 'latencyMs' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className="px-3 py-1 text-right font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('latencyMs')}
                      className="ml-auto inline-flex min-h-11 touch-manipulation flex-row-reverse items-center gap-1.5 hover:text-[var(--text-primary)]"
                    >
                      <span>{copy.colLatency}</span>
                      {renderSortIcon('latencyMs')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortKey === 'requestsPerMin' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className="px-3 py-1 text-right font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('requestsPerMin')}
                      className="ml-auto inline-flex min-h-11 touch-manipulation flex-row-reverse items-center gap-1.5 hover:text-[var(--text-primary)]"
                    >
                      <span>{copy.colRpm}</span>
                      {renderSortIcon('requestsPerMin')}
                    </button>
                  </th>
                  <th scope="col" className="px-3 py-1 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.colStatus}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {sorted.map((row) => {
                  const isSelected = selectedSet.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={isSelected ? 'bg-[var(--surface-muted)]' : 'hover:bg-[var(--surface-muted)]'}
                    >
                      <td className="px-2 py-1">
                        <label className="inline-flex min-h-11 min-w-11 cursor-pointer touch-manipulation items-center justify-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRow(row.id)}
                            aria-label={`Select ${row.service}`}
                            className="h-4 w-4 accent-[var(--brand-primary)]"
                          />
                        </label>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs font-medium text-[var(--text-primary)]">
                        {row.service}
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-[var(--text-muted)]">
                        {row.region}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[var(--text-primary)]">
                        {row.latencyMs}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[var(--text-primary)]">
                        {row.requestsPerMin.toLocaleString('en-US')}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 font-mono text-[11px] ${
                            row.status === 'healthy'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {sorted.map((row) => {
              const isSelected = selectedSet.has(row.id);
              return (
                <article
                  key={row.id}
                  className={`rounded-xl border border-[var(--border-hairline)] p-4 ${
                    isSelected ? 'bg-[var(--surface-muted)]' : 'bg-[var(--surface-canvas)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-2">
                    <span className="truncate font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {row.service}
                    </span>
                    <label className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(row.id)}
                        aria-label={`Select ${row.service}`}
                        className="h-4 w-4 accent-[var(--brand-primary)]"
                      />
                    </label>
                  </div>
                  <dl className="mt-2.5 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="font-mono text-[var(--text-muted)]">{copy.colRegion}</dt>
                      <dd className="font-mono text-[var(--text-primary)]">{row.region}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-mono text-[var(--text-muted)]">{copy.colLatency}</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">{row.latencyMs}ms</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-mono text-[var(--text-muted)]">{copy.colRpm}</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        {row.requestsPerMin.toLocaleString('en-US')}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
