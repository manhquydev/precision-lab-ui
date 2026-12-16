/**
 * Precision Lab Recipe: Responsive App Shell
 * Includes: ResponsiveAppShell, AppShellNavItem, AppShellCanvasState
 *
 * Guidelines:
 * - Outer wrapper uses `overflow-x-clip` (never `overflow-hidden`) so `md:sticky` rails work without double scrollbars.
 * - Collapsible desktop left rail (`md:sticky md:top-0 md:h-dvh md:self-start`) with `aria-expanded` and >= 44px controls.
 * - Native `<dialog closedby="any" className="overscroll-contain ...">` mobile navigation drawer (`375px`-safe).
 * - Sticky breadcrumb/search header with `text-base md:text-sm` and IME-safe Enter guard (`isComposing || keyCode === 229`).
 * - `min-w-0` main canvas with interactive 4-state async switcher (`loading`, `empty`, `error`, `populated`) and collapsible right inspector.
 * - Explicit `type="button"` on all buttons, zero UI emojis, semantic CSS variables only.
 */
'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronRight,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Search,
  Settings,
  X,
} from 'lucide-react';

export type AppShellCanvasState = 'loading' | 'empty' | 'error' | 'populated';

export interface AppShellNavItem {
  id: string;
  label: string;
  badge?: string;
}

export interface ResponsiveAppShellProps {
  brandName?: string;
  workspaceLabel?: string;
  navItems?: AppShellNavItem[];
  activeNavId?: string;
  onSelectNav?: (id: string) => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  canvasState?: AppShellCanvasState;
  onCanvasStateChange?: (state: AppShellCanvasState) => void;
  inspectorTitle?: string;
  inspectorContent?: ReactNode;
  children?: ReactNode;
}

const DEFAULT_NAV_ITEMS: AppShellNavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'deployments', label: 'Deployments', badge: '4' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'settings', label: 'Settings' },
];

const NAV_ICONS: Record<string, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  deployments: FolderKanban,
  telemetry: Activity,
  settings: Settings,
};

const CANVAS_STATES: Array<{ id: AppShellCanvasState; label: string }> = [
  { id: 'populated', label: 'Populated' },
  { id: 'loading', label: 'Loading' },
  { id: 'empty', label: 'Empty' },
  { id: 'error', label: 'Error' },
];

export function ResponsiveAppShell({
  brandName = 'Precision Ops',
  workspaceLabel = 'Production Edge',
  navItems = DEFAULT_NAV_ITEMS,
  activeNavId: controlledNavId,
  onSelectNav,
  searchQuery: controlledQuery,
  onSearchChange,
  onSearchSubmit,
  canvasState: controlledState,
  onCanvasStateChange,
  inspectorTitle = 'Inspector',
  inspectorContent,
  children,
}: ResponsiveAppShellProps) {
  const [internalNavId, setInternalNavId] = useState(navItems[0]?.id ?? 'overview');
  const [internalQuery, setInternalQuery] = useState('');
  const [internalState, setInternalState] = useState<AppShellCanvasState>('populated');
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const searchInputId = useId();
  const mobileTitleId = useId();

  const activeNavId = controlledNavId ?? internalNavId;
  const searchQuery = controlledQuery ?? internalQuery;
  const canvasState = controlledState ?? internalState;

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (mobileNavOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileNavOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileNavOpen]);

  function handleSelectNav(id: string) {
    setInternalNavId(id);
    onSelectNav?.(id);
    setMobileNavOpen(false);
  }

  function handleQueryChange(value: string) {
    setInternalQuery(value);
    onSearchChange?.(value);
  }

  function handleStateChange(next: AppShellCanvasState) {
    setInternalState(next);
    onCanvasStateChange?.(next);
  }

  const activeNavLabel = navItems.find((item) => item.id === activeNavId)?.label ?? 'Overview';

  return (
    <div
      data-slot="responsive-app-shell"
      className="min-w-0 overflow-x-clip rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]"
    >
      <div className="flex min-w-0">
        {/* Desktop Collapsible Sticky Left Rail */}
        <aside
          aria-label="Workspace navigation"
          data-slot="shell-left-rail"
          data-collapsed={leftCollapsed ? 'true' : 'false'}
          className={`hidden shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--surface-elevated)] transition-[width] duration-200 motion-reduce:transition-none md:sticky md:top-0 md:flex md:h-dvh md:self-start ${
            leftCollapsed ? 'w-16' : 'w-60'
          }`}
        >
          <div className="flex min-h-14 items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
            {!leftCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                  {brandName}
                </p>
                <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                  {workspaceLabel}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setLeftCollapsed((prev) => !prev)}
              aria-expanded={!leftCollapsed}
              aria-label={leftCollapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}
              className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border-hairline)] hover:bg-[var(--surface-canvas)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              {leftCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-2">
            {navItems.map((item) => {
              const Icon = NAV_ICONS[item.id] ?? LayoutDashboard;
              const isActive = item.id === activeNavId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={leftCollapsed ? item.label : undefined}
                  className={`flex min-h-11 w-full touch-manipulation items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-canvas)] hover:text-[var(--text-primary)]'
                  } ${leftCollapsed ? 'justify-center px-0' : 'justify-between'}`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {!leftCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!leftCollapsed && item.badge && (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'bg-[var(--surface-canvas)]/15 text-[var(--brand-foreground)]'
                          : 'border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Header: Mobile Trigger + Breadcrumb + IME-Safe Search + Inspector Toggle */}
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-expanded={mobileNavOpen}
                aria-label="Open navigation drawer"
                className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none md:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
                <span className="hidden truncate text-[var(--text-muted)] sm:inline">{workspaceLabel}</span>
                <ChevronRight
                  className="hidden h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] sm:inline"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="truncate font-semibold text-[var(--text-primary)]">{activeNavLabel}</span>
              </nav>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:flex-initial">
              <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-initial">
                <label htmlFor={searchInputId} className="sr-only">
                  Search workspace
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  id={searchInputId}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setSubmittedQuery(searchQuery.trim() || null);
                      onSearchSubmit?.(searchQuery.trim());
                    }
                  }}
                  placeholder="Filter services..."
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => setInspectorOpen((prev) => !prev)}
                aria-expanded={inspectorOpen}
                aria-label={inspectorOpen ? 'Hide inspector panel' : 'Show inspector panel'}
                className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                {inspectorOpen ? (
                  <PanelRightClose className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <PanelRightOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </header>

          {/* Canvas + Optional Right Inspector */}
          <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
            <main className="min-w-0 flex-1 space-y-4 p-4">
              {/* 4-State Async Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Canvas state
                  </p>
                  {submittedQuery && (
                    <p className="mt-0.5 truncate font-mono text-xs text-[var(--text-muted)]">
                      Query: {submittedQuery}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Canvas state switcher">
                  {CANVAS_STATES.map((item) => {
                    const selected = canvasState === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleStateChange(item.id)}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center touch-manipulation rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {canvasState === 'loading' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
                >
                  <span className="sr-only">Loading workspace telemetry</span>
                  <div className="h-4 w-40 animate-pulse rounded bg-[var(--surface-muted)] motion-reduce:animate-none" />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="h-20 animate-pulse rounded-lg bg-[var(--surface-muted)] motion-reduce:animate-none" />
                    <div className="h-20 animate-pulse rounded-lg bg-[var(--surface-muted)] motion-reduce:animate-none" />
                  </div>
                </div>
              )}

              {canvasState === 'empty' && (
                <div
                  role="status"
                  className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
                >
                  <Inbox className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      No matching services in {activeNavLabel}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      Adjust your filter or reset the view to inspect active edge nodes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStateChange('populated')}
                    className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    Restore populated view
                  </button>
                </div>
              )}

              {canvasState === 'error' && (
                <div
                  role="alert"
                  className="flex flex-col items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
                >
                  <AlertTriangle className="h-5 w-5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Unable to sync cluster metadata
                    </h3>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      ERR_CLUSTER_TIMEOUT: retry in a few seconds
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStateChange('populated')}
                    className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Retry sync
                  </button>
                </div>
              )}

              {canvasState === 'populated' && (
                <div className="min-w-0 space-y-3">
                  {children ?? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          Active region
                        </p>
                        <p className="mt-1 truncate text-base font-semibold text-[var(--text-primary)]">
                          ap-southeast-1
                        </p>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          99.98% uptime
                        </p>
                      </article>
                      <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          Median latency
                        </p>
                        <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
                          28.4 ms
                        </p>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          p95: 61.2 ms
                        </p>
                      </article>
                    </div>
                  )}
                </div>
              )}
            </main>

            {inspectorOpen && (
              <aside
                aria-label={inspectorTitle}
                data-slot="shell-inspector-rail"
                className="min-w-0 shrink-0 border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 lg:w-64 lg:border-l lg:border-t-0"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                  <h2 className="truncate font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    {inspectorTitle}
                  </h2>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    live
                  </span>
                </div>
                <div className="mt-3 min-w-0 space-y-2 text-xs text-[var(--text-muted)]">
                  {inspectorContent ?? (
                    <>
                      <p className="text-[var(--text-primary)]">
                        Section: <span className="font-mono">{activeNavLabel}</span>
                      </p>
                      <p>
                        Outer shell uses <span className="font-mono">overflow-x-clip</span> so sticky rails scroll independently without a double scrollbar.
                      </p>
                    </>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </div>

      {/* Native Top-Layer Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        closedby="any"
        aria-labelledby={mobileTitleId}
        onClose={() => setMobileNavOpen(false)}
        onPointerDown={(e) => {
          if (e.target === mobileDialogRef.current) setMobileNavOpen(false);
        }}
        className="overscroll-contain m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-r border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
            <div className="min-w-0">
              <h2 id={mobileTitleId} className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {brandName}
              </h2>
              <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                {workspaceLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation drawer"
              className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
            {navItems.map((item) => {
              const Icon = NAV_ICONS[item.id] ?? LayoutDashboard;
              const isActive = item.id === activeNavId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-canvas)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="font-mono text-[11px] tabular-nums">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </dialog>
    </div>
  );
}
