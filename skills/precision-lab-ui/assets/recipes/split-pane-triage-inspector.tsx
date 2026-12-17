/**
 * Precision Lab Recipe: Split-Pane Triage Inspector
 * Includes: SplitPaneTriageInspector (+ default export)
 * Framework-port notes:
 * - Filterable triage queue (All / Urgent / Needs Review) with min-h-11 touch targets.
 * - Roving keyboard selection (ArrowUp / ArrowDown / Home / End) + IME-safe Enter (!e.nativeEvent.isComposing && e.keyCode !== 229).
 * - Sticky desktop inspector (<= 6 visible fields, approve & assign actions, ready/loading/empty/error state switcher).
 * - Mobile <lg native <dialog closedby="any" className="overscroll-contain"> detail sheet with zero 375px overflow.
 */
'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-react';

export type TriagePriority = 'urgent' | 'needs-review' | 'normal';
export type TriageFilter = 'all' | 'urgent' | 'needs-review';
export type TriageViewState = 'ready' | 'loading' | 'empty' | 'error';

export interface TriageQueueItem {
  id: string;
  title: string;
  priority: TriagePriority;
  status: 'Open' | 'Approved' | 'Assigned';
  requester: string;
  assignee: string;
  timestamp: string;
  summary: string;
}

export interface SplitPaneTriageInspectorProps {
  items?: TriageQueueItem[];
  initialState?: TriageViewState;
  onApprove?: (id: string) => void;
  onAssign?: (id: string, assignee: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: TriageQueueItem[] = [
  {
    id: 'TRG-4018',
    title: 'Checkout VAT exemption mismatch for EU B2B invoices',
    priority: 'urgent',
    status: 'Open',
    requester: 'Linh Nguyen',
    assignee: 'Unassigned',
    timestamp: '2026-12-17 09:42',
    summary: 'Reverse-charge tax ID validation passed on checkout, but PDF receipt still applied standard 20% rate.',
  },
  {
    id: 'TRG-4017',
    title: 'Role permission boundary review on workspace export',
    priority: 'needs-review',
    status: 'Open',
    requester: 'Kenji Sato',
    assignee: 'Maya Lin',
    timestamp: '2026-12-17 09:15',
    summary: 'Read-only auditors requested CSV export access for quarterly compliance sign-off.',
  },
  {
    id: 'TRG-4015',
    title: 'Rate-limit burst threshold on public catalog endpoint',
    priority: 'urgent',
    status: 'Open',
    requester: 'Elena Vance',
    assignee: 'Unassigned',
    timestamp: '2026-12-17 08:30',
    summary: 'Partner integration hit 429 responses during catalog sync window; verify burst allowance.',
  },
  {
    id: 'TRG-4012',
    title: 'Invoice localization strings for Japanese billing footer',
    priority: 'normal',
    status: 'Assigned',
    requester: 'Sora Takahashi',
    assignee: 'Taro Ito',
    timestamp: '2026-12-17 07:50',
    summary: 'Updated company registration label alignment for narrow thermal receipt printouts.',
  },
];

const FILTER_OPTIONS: ReadonlyArray<{ id: TriageFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'needs-review', label: 'Needs Review' },
];

const STATE_OPTIONS: readonly TriageViewState[] = ['ready', 'loading', 'empty', 'error'];

export function SplitPaneTriageInspector({
  items = DEFAULT_ITEMS,
  initialState = 'ready',
  onApprove,
  onAssign,
  className = '',
}: SplitPaneTriageInspectorProps) {
  const [queue, setQueue] = useState<TriageQueueItem[]>(items);
  const [filter, setFilter] = useState<TriageFilter>('all');
  const [viewState, setViewState] = useState<TriageViewState>(initialState);
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

  const visibleItems = queue.filter((item) => {
    if (filter === 'all') return true;
    return item.priority === filter;
  });

  const activeItem =
    visibleItems.find((item) => item.id === selectedId) ?? visibleItems[0] ?? null;

  const selectItem = (id: string, openMobileSheet = false) => {
    setSelectedId(id);
    if (
      openMobileSheet &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches
    ) {
      mobileDialogRef.current?.showModal();
    }
  };

  const handleRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (visibleItems.length === 0) return;

    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      const target = visibleItems[index];
      if (target) selectItem(target.id, true);
      return;
    }

    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown') {
      nextIndex = (index + 1) % visibleItems.length;
    } else if (e.key === 'ArrowUp') {
      nextIndex = (index - 1 + visibleItems.length) % visibleItems.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = visibleItems.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextItem = visibleItems[nextIndex];
      if (nextItem) {
        setSelectedId(nextItem.id);
        rowRefs.current[nextItem.id]?.focus();
      }
    }
  };

  const handleApprove = (id: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'Approved' } : item))
    );
    onApprove?.(id);
  };

  const handleAssign = (id: string) => {
    const nextAssignee = 'On-call Lead';
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Assigned', assignee: nextAssignee } : item
      )
    );
    onAssign?.(id, nextAssignee);
  };

  const renderInspectorBody = (item: TriageQueueItem) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
          {item.id}
        </span>
        <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]">
          {item.status}
        </span>
      </div>

      <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
        {item.title}
      </h3>

      {/* <= 6 visible fields for clean triage scannability */}
      <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs">
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Priority
          </dt>
          <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{item.priority}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Reported
          </dt>
          <dd className="mt-0.5 font-mono tabular-nums text-[var(--text-primary)]">
            {item.timestamp}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Requester
          </dt>
          <dd className="mt-0.5 truncate text-[var(--text-primary)]">{item.requester}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Assignee
          </dt>
          <dd className="mt-0.5 truncate text-[var(--text-primary)]">{item.assignee}</dd>
        </div>
      </dl>

      <div className="space-y-1">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Summary
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">{item.summary}</p>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <button
          type="button"
          onClick={() => handleApprove(item.id)}
          className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{item.status === 'Approved' ? 'Approved' : 'Approve'}</span>
        </button>
        <button
          type="button"
          onClick={() => handleAssign(item.id)}
          className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
        >
          <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Assign</span>
        </button>
      </div>
    </div>
  );

  return (
    <section
      data-slot="split-pane-triage-inspector"
      aria-label="Split-pane triage inspector"
      className={`min-w-0 overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 sm:p-5 ${className}`}
    >
      {/* Top toolbar: Queue filter + State switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div
          role="tablist"
          aria-label="Queue filter"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.id)}
                className={`min-h-11 touch-manipulation rounded-lg px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                  active
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Inspector state"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          {STATE_OPTIONS.map((st) => {
            const active = viewState === st;
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => setViewState(st)}
                className={`min-h-11 touch-manipulation rounded-lg px-3 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                  active
                    ? 'bg-[var(--surface-canvas)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* State views */}
      {viewState === 'loading' ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="space-y-2 lg:col-span-7">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-20 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
              />
            ))}
          </div>
          <div className="hidden h-64 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] lg:col-span-5 lg:block" />
        </div>
      ) : viewState === 'error' ? (
        <div
          role="alert"
          className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Unable to load triage queue</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            The queue snapshot timed out. Retry to restore the latest operational items.
          </p>
          <button
            type="button"
            onClick={() => setViewState('ready')}
            className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : viewState === 'empty' || visibleItems.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-8 text-center">
          <Inbox className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
            No items match this filter
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Reset to All or switch back to Ready to inspect incoming items.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          {/* Left Queue Pane */}
          <div
            role="listbox"
            aria-label="Triage queue items"
            className="min-w-0 space-y-2 lg:col-span-7"
          >
            {visibleItems.map((item, idx) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[item.id] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectItem(item.id, true)}
                  onKeyDown={(e) => handleRowKeyDown(e, idx)}
                  className={`flex min-h-11 w-full touch-manipulation flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
                      {item.id}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="line-clamp-1 text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>{item.requester}</span>
                    <span className="font-mono text-[11px] uppercase tracking-wider">
                      {item.priority} / {item.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Sticky Desktop Inspector */}
          {activeItem ? (
            <aside
              aria-label="Selected item details"
              className="hidden min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:sticky lg:top-6 lg:col-span-5 lg:block"
            >
              {renderInspectorBody(activeItem)}
            </aside>
          ) : null}
        </div>
      )}

      {/* Mobile <lg native detail dialog */}
      <dialog
        ref={mobileDialogRef}
        closedby="any"
        aria-label="Triage item detail sheet"
        className="overscroll-contain m-auto w-[min(100%-1.5rem,30rem)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Inspector
          </span>
          <button
            type="button"
            aria-label="Close detail sheet"
            onClick={() => mobileDialogRef.current?.close()}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {activeItem ? renderInspectorBody(activeItem) : null}
      </dialog>
    </section>
  );
}

export default SplitPaneTriageInspector;
