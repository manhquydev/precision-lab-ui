/**
 * Precision Lab Recipe: Editorial Overlays & Monolith Footer
 * Includes: QuickPreviewDialog, MobileNavDrawer, EditorialMonolithFooter
 * Framework-port notes:
 * - QuickPreviewDialog & MobileNavDrawer use native `<dialog>` with `closedby="any"`
 *   plus backdrop `onPointerDown` light-dismiss and `@starting-style` transitions.
 * - EditorialMonolithFooter parameterizes brand name, status, and collapsible `$ tree`.
 */
'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, RefreshCw, X } from 'lucide-react';

export function QuickPreviewDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="quick-preview-title"
      data-slot="quick-preview-dialog"
      data-state={open ? 'open' : 'closed'}
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="project-preview-dialog overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-none"
    >
      <div
        data-slot="dialog-header"
        className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4"
      >
        <div className="min-w-0">
          <h2 id="quick-preview-title" className="font-site-display text-lg font-semibold">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          data-slot="dialog-close"
          className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
      <div
        data-slot="dialog-body"
        className="max-h-[75dvh] overflow-y-auto overscroll-contain p-5"
      >
        {children}
      </div>
    </dialog>
  );
}

export interface NavItem {
  label: string;
  href: string;
}

export function MobileNavDrawer({
  open,
  onClose,
  brandName = 'Precision Lab',
  items,
}: {
  open: boolean;
  onClose: () => void;
  brandName?: string;
  items: NavItem[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Mobile navigation"
      data-slot="mobile-nav-drawer"
      data-state={open ? 'open' : 'closed'}
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="mobile-nav-drawer overscroll-contain border-l border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]"
    >
      <div className="safe-top safe-bottom flex h-full flex-col justify-between overflow-y-auto overscroll-contain p-5">
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
            <span className="font-site-display text-sm font-semibold uppercase tracking-wider">
              {brandName}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              data-slot="dialog-close"
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <nav
            data-slot="mobile-nav-links"
            className="mt-4 flex flex-col gap-1"
            aria-label="Primary"
          >
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex min-h-11 touch-manipulation items-center rounded-lg px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="font-mono text-[11px] text-[var(--text-muted)]">
          ESC or tap outside to close
        </p>
      </div>
    </dialog>
  );
}

export interface FooterTreeNode {
  label: string;
  href: string;
  description?: string;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export interface FooterCtaBand {
  heading: string;
  description?: string;
  actionLabel: string;
  actionHref: string;
}

export function EditorialMonolithFooter({
  brandName = 'Precision Lab',
  tagline = 'Systems Engineering & Applied AI',
  statusText = 'All systems nominal',
  healthEndpoint,
  cta,
  columns = [],
  treeNodes,
  wordmark,
  legalLinks = [],
  copyright,
}: {
  brandName?: string;
  tagline?: string;
  statusText?: string;
  healthEndpoint?: string;
  cta?: FooterCtaBand;
  columns?: FooterColumn[];
  treeNodes: FooterTreeNode[];
  wordmark?: string;
  legalLinks?: NavItem[];
  copyright?: string;
}) {
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeQuery, setTreeQuery] = useState('');
  const [healthState, setHealthState] = useState<{
    status: 'idle' | 'checking' | 'ok' | 'degraded';
    latencyMs: number | null;
  }>({ status: 'idle', latencyMs: null });

  const probeHealth = useCallback(async () => {
    if (!healthEndpoint) return;
    setHealthState((prev) => ({ ...prev, status: 'checking' }));
    const started = performance.now();
    try {
      const res = await fetch(healthEndpoint, { method: 'GET', cache: 'no-store' });
      const elapsed = Math.round(performance.now() - started);
      setHealthState({ status: res.ok ? 'ok' : 'degraded', latencyMs: elapsed });
    } catch {
      const elapsed = Math.round(performance.now() - started);
      setHealthState({ status: 'degraded', latencyMs: elapsed });
    }
  }, [healthEndpoint]);

  useEffect(() => {
    if (healthEndpoint) {
      void probeHealth();
    }
  }, [healthEndpoint, probeHealth]);

  const filteredNodes = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    if (!q) return treeNodes;
    return treeNodes.filter(
      (node) =>
        node.label.toLowerCase().includes(q) ||
        node.href.toLowerCase().includes(q) ||
        (node.description && node.description.toLowerCase().includes(q))
    );
  }, [treeNodes, treeQuery]);

  const displayStatus =
    healthEndpoint && healthState.status !== 'idle'
      ? healthState.status === 'checking'
        ? 'Checking /api/health...'
        : healthState.status === 'ok'
          ? `Nominal (${healthState.latencyMs ?? 0}ms)`
          : `Degraded (${healthState.latencyMs ?? 0}ms)`
      : statusText;

  return (
    <footer
      data-slot="editorial-monolith-footer"
      className="border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-6 py-12"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        {cta && (
          <div
            data-slot="footer-cta"
            className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <h2 className="font-site-display text-xl font-semibold text-[var(--text-primary)] [text-wrap:balance]">
                {cta.heading}
              </h2>
              {cta.description && (
                <p className="mt-1 text-sm text-[var(--text-muted)] [text-wrap:pretty]">
                  {cta.description}
                </p>
              )}
            </div>
            <a
              href={cta.actionHref}
              className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold brand-gradient-surface text-[var(--on-brand-gradient)] transition-opacity hover:opacity-90 motion-reduce:transition-none"
            >
              {cta.actionLabel}
            </a>
          </div>
        )}

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-site-display text-lg font-semibold text-[var(--text-primary)]">
              {brandName}
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{tagline}</p>
          </div>

          <div
            data-slot="status-pill"
            data-state={healthState.status}
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-1.5 font-mono text-xs tabular-nums text-[var(--text-primary)]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                healthState.status === 'degraded' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              aria-hidden="true"
            />
            <span>{displayStatus}</span>
            {healthEndpoint && (
              <button
                type="button"
                onClick={() => void probeHealth()}
                aria-label="Refresh health status"
                className="inline-flex min-h-[44px] min-w-[44px] -my-2 -mr-2 touch-manipulation items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${healthState.status === 'checking' ? 'animate-spin motion-reduce:animate-none' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            )}
          </div>
        </div>

        {columns.length > 0 && (
          <div className="grid grid-cols-2 gap-8 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-4">
            {columns.slice(0, 4).map((col) => (
              <div key={col.title}>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {col.title}
                </h3>
                <ul className="mt-3 space-y-1">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="inline-flex min-h-[44px] touch-manipulation items-center text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-[var(--border-hairline)] pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setTreeOpen((prev) => !prev)}
              aria-expanded={treeOpen}
              data-slot="footer-tree-trigger"
              data-state={treeOpen ? 'open' : 'closed'}
              className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 self-start font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
            >
              <span>$ tree ./routes</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${treeOpen ? 'rotate-180' : ''}`}
                strokeWidth={1.75}
              />
            </button>

            {treeOpen && (
              <input
                type="search"
                value={treeQuery}
                onChange={(e) => setTreeQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setTreeQuery('');
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.currentTarget.blur();
                  }
                }}
                placeholder="Filter routes..."
                aria-label="Filter route sitemap"
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] sm:max-w-xs md:text-sm"
              />
            )}
          </div>

          {treeOpen && (
            <ul
              data-slot="footer-tree-content"
              data-state="open"
              className="mt-3 grid grid-cols-2 gap-1 font-mono text-xs sm:grid-cols-4"
            >
              {filteredNodes.map((node) => (
                <li key={node.href}>
                  <a
                    href={node.href}
                    className="inline-flex min-h-[44px] touch-manipulation items-center text-[var(--text-muted)] transition-colors hover:text-[var(--brand-primary)] motion-reduce:transition-none"
                  >
                    {node.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-site-display text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              {wordmark || brandName}
            </span>
            {copyright && (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {copyright}
              </span>
            )}
          </div>
          {legalLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              {legalLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-[44px] touch-manipulation items-center text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
