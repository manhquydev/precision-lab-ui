/**
 * Precision Lab Recipe: Admin Data Table
 * Includes: AdminDataTable
 * Framework-port notes:
 * - 1px hairline borders, zero surface gradients on table/thead/tbody/tr/td/th/input.
 * - Sortable columns (`aria-sort`), IME-safe filter input (`text-base md:text-sm`),
 *   row selection with indeterminate select-all, and `md:hidden` mobile card-stack.
 * - Numeric cells apply `font-mono tabular-nums` for vertical scan alignment.
 */
'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox, Search, X } from 'lucide-react';

export type SortDirection = 'asc' | 'desc' | null;

export interface DataTableColumn<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right';
  numeric?: boolean;
  sortValue?: (row: T) => string | number;
  render?: (row: T) => ReactNode;
}

export interface AdminDataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  caption?: string;
  filterPlaceholder?: string;
  searchKeys?: Array<keyof T & string>;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  bulkActions?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

export function AdminDataTable<T extends Record<string, unknown>>({
  data,
  columns,
  getRowId,
  caption = 'Records',
  filterPlaceholder = 'Filter rows...',
  searchKeys,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions,
  emptyTitle = 'No matching records',
  emptyDescription = 'Adjust your filter query or add a new record.',
  className = '',
}: AdminDataTableProps<T>) {
  const filterId = useId();
  const selectAllRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<(keyof T & string) | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    const keys = searchKeys && searchKeys.length > 0 ? searchKeys : columns.map((c) => c.key);
    return data.filter((row) =>
      keys.some((k) => {
        const val = row[k];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, query, searchKeys, columns]);

  const sortedRows = useMemo(() => {
    if (!sortKey || !sortDir) return filteredRows;
    const col = columns.find((c) => c.key === sortKey);
    const getVal = (row: T) =>
      col?.sortValue ? col.sortValue(row) : (row[sortKey] as string | number);
    return [...filteredRows].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      const cmp = String(av ?? '').localeCompare(String(bv ?? ''));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredRows, sortKey, sortDir, columns]);

  const visibleIds = useMemo(() => sortedRows.map((r) => getRowId(r)), [sortedRows, getRowId]);
  const selectedVisibleCount = visibleIds.filter((id) => selectedSet.has(id)).length;
  const allSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
  const someSelected = selectedVisibleCount > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const toggleSort = (key: keyof T & string) => {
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

  const toggleAllVisible = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      const visible = new Set(visibleIds);
      onSelectionChange(selectedIds.filter((id) => !visible.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...visibleIds]);
      onSelectionChange(Array.from(merged));
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedSet.has(id)) {
      onSelectionChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <section
      data-slot="admin-data-table"
      data-state={sortedRows.length === 0 ? 'empty' : 'populated'}
      className={`min-w-0 space-y-3 ${className}`}
    >
      <div
        data-slot="data-table-toolbar"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <label htmlFor={filterId} className="sr-only">
            {filterPlaceholder}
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
            placeholder={filterPlaceholder}
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] py-2 pr-11 pl-9 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus-visible:border-[var(--brand-primary)] md:text-sm"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute top-1/2 right-0 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {selectable && selectedIds.length > 0 && (
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {selectedIds.length} selected
            </span>
          )}
          {bulkActions}
        </div>
      </div>

      {sortedRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-12 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]">
            <Inbox className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="font-site-display text-base font-semibold text-[var(--text-primary)]">
            {emptyTitle}
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{emptyDescription}</p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            data-slot="data-table-desktop"
            className="hidden max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] md:block"
          >
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <caption className="sr-only">{caption}</caption>
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
                <tr>
                  {selectable && (
                    <th scope="col" className="w-12 px-2 py-1">
                      <label className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center">
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleAllVisible}
                          aria-label="Select all visible rows"
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                      </label>
                    </th>
                  )}
                  {columns.map((col) => {
                    const isSorted = sortKey === col.key;
                    const ariaSort = !col.sortable
                      ? undefined
                      : isSorted && sortDir === 'asc'
                        ? 'ascending'
                        : isSorted && sortDir === 'desc'
                          ? 'descending'
                          : 'none';

                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={ariaSort}
                        className={`px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.sortable ? (
                          <button
                            type="button"
                            onClick={() => toggleSort(col.key)}
                            className={`inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-md px-1 transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none ${
                              col.align === 'right' ? 'ml-auto flex-row-reverse' : ''
                            }`}
                          >
                            <span>{col.header}</span>
                            {isSorted && sortDir === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
                            ) : isSorted && sortDir === 'desc' ? (
                              <ArrowDown className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
                            ) : (
                              <ArrowUpDown className="h-3.5 w-3.5 opacity-60" strokeWidth={1.75} />
                            )}
                          </button>
                        ) : (
                          <span className="inline-flex min-h-[44px] items-center">{col.header}</span>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {sortedRows.map((row) => {
                  const id = getRowId(row);
                  const isSelected = selectedSet.has(id);
                  return (
                    <tr
                      key={id}
                      data-slot="data-table-row"
                      data-state={isSelected ? 'selected' : 'unselected'}
                      className={`transition-colors motion-reduce:transition-none ${
                        isSelected
                          ? 'bg-[var(--surface-muted)]'
                          : 'hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      {selectable && (
                        <td className="px-2 py-1">
                          <label className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation items-center justify-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleRow(id)}
                              aria-label={`Select row ${id}`}
                              className="h-4 w-4 accent-[var(--brand-primary)]"
                            />
                          </label>
                        </td>
                      )}
                      {columns.map((col) => {
                        const cellVal = col.render
                          ? col.render(row)
                          : String(row[col.key] ?? '');
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-3 text-[var(--text-primary)] ${
                              col.numeric || col.align === 'right'
                                ? 'font-mono tabular-nums'
                                : ''
                            } ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div data-slot="data-table-mobile" className="space-y-3 md:hidden">
            {sortedRows.map((row) => {
              const id = getRowId(row);
              const isSelected = selectedSet.has(id);
              const [primaryCol, ...restCols] = columns;
              return (
                <article
                  key={id}
                  data-slot="data-table-row"
                  data-state={isSelected ? 'selected' : 'unselected'}
                  className={`rounded-xl border border-[var(--border-hairline)] p-4 ${
                    isSelected
                      ? 'bg-[var(--surface-muted)]'
                      : 'bg-[var(--surface-elevated)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <div className="min-w-0 font-medium text-[var(--text-primary)]">
                      {primaryCol
                        ? primaryCol.render
                          ? primaryCol.render(row)
                          : String(row[primaryCol.key] ?? '')
                        : id}
                    </div>
                    {selectable && (
                      <label className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer touch-manipulation items-center justify-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(id)}
                          aria-label={`Select row ${id}`}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                      </label>
                    )}
                  </div>
                  <dl className="mt-3 space-y-2 text-xs">
                    {restCols.map((col) => (
                      <div key={col.key} className="flex items-baseline justify-between gap-4">
                        <dt className="shrink-0 font-mono uppercase tracking-wider text-[var(--text-muted)]">
                          {col.header}
                        </dt>
                        <dd
                          className={`min-w-0 truncate text-right text-[var(--text-primary)] ${
                            col.numeric ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {col.render ? col.render(row) : String(row[col.key] ?? '')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
