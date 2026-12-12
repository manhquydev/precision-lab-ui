/**
 * Precision Lab Recipe: Footer Architectures & Health Status Pill
 * Includes: StatusPill, FooterSystem (5 archetypes: saas-multi-column,
 * dev-platform-docs, editorial-monolith, minimal-app-utility, commerce-trust)
 *
 * Guidelines:
 * - StatusPill fetches healthEndpoint once on mount (`cache: 'no-store'`), never polls via setInterval.
 * - All links, buttons, and inputs enforce >= 44px touch targets and `touch-manipulation`.
 * - Inputs use `text-base md:text-sm` and IME-safe Enter guards.
 */
'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, RefreshCw, ShieldCheck } from 'lucide-react';

export type FooterArchetype =
  | 'saas-multi-column'
  | 'dev-platform-docs'
  | 'editorial-monolith'
  | 'minimal-app-utility'
  | 'commerce-trust';

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterColumnGroup {
  title: string;
  links: FooterLinkItem[];
}

export interface FooterRouteNode {
  label: string;
  href: string;
  description?: string;
}

export interface FooterCtaConfig {
  heading: string;
  description?: string;
  actionLabel: string;
  actionHref: string;
}

export interface HealthSnapshot {
  status: 'idle' | 'checking' | 'ok' | 'degraded';
  latencyMs: number | null;
  runtime: string;
  checkedAt: string | null;
}

export function StatusPill({
  healthEndpoint,
  idleLabel = 'All systems nominal',
  runtimeLabel = 'edge-node',
}: {
  healthEndpoint?: string;
  idleLabel?: string;
  runtimeLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState<HealthSnapshot>({
    status: 'idle',
    latencyMs: null,
    runtime: runtimeLabel,
    checkedAt: null,
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const probeHealth = useCallback(async () => {
    if (!healthEndpoint) return;
    setHealth((prev) => ({ ...prev, status: 'checking' }));
    const started = performance.now();
    try {
      const res = await fetch(healthEndpoint, { method: 'GET', cache: 'no-store' });
      const elapsed = Math.round(performance.now() - started);
      let runtime = runtimeLabel;
      try {
        const data = (await res.json()) as { runtime?: string; region?: string };
        if (data?.runtime) runtime = data.runtime;
        else if (data?.region) runtime = data.region;
      } catch {
        // Non-JSON health endpoint is valid; keep default runtimeLabel.
      }
      setHealth({
        status: res.ok ? 'ok' : 'degraded',
        latencyMs: elapsed,
        runtime,
        checkedAt: new Date().toLocaleTimeString([], { hour12: false }),
      });
    } catch {
      const elapsed = Math.round(performance.now() - started);
      setHealth({
        status: 'degraded',
        latencyMs: elapsed,
        runtime: runtimeLabel,
        checkedAt: new Date().toLocaleTimeString([], { hour12: false }),
      });
    }
  }, [healthEndpoint, runtimeLabel]);

  useEffect(() => {
    if (healthEndpoint) {
      void probeHealth();
    }
  }, [healthEndpoint, probeHealth]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const summaryText =
    healthEndpoint && health.status !== 'idle'
      ? health.status === 'checking'
        ? 'Checking...'
        : health.status === 'ok'
          ? `Nominal (${health.latencyMs ?? 0}ms)`
          : `Degraded (${health.latencyMs ?? 0}ms)`
      : idleLabel;

  return (
    <div
      ref={containerRef}
      data-slot="status-pill"
      data-state={open ? 'open' : 'closed'}
      className="relative inline-block"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={popoverId}
        data-slot="status-pill-trigger"
        data-state={health.status}
        className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] transition-colors hover:border-[var(--text-muted)] motion-reduce:transition-none"
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            health.status === 'degraded' ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
          aria-hidden="true"
        />
        <span>{summaryText}</span>
      </button>

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="System health details"
          data-slot="status-pill-content"
          data-state="open"
          className="absolute right-0 bottom-full z-30 mb-2 w-72 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)] shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
              Service Telemetry
            </span>
            {healthEndpoint && (
              <button
                type="button"
                onClick={() => void probeHealth()}
                disabled={health.status === 'checking'}
                aria-label="Refresh health status"
                data-slot="status-pill-refresh"
                data-state={health.status === 'checking' ? 'loading' : 'idle'}
                className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
              >
                <RefreshCw
                  className={`h-4 w-4 ${health.status === 'checking' ? 'animate-spin motion-reduce:animate-none' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            )}
          </div>
          <dl className="mt-3 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Status</dt>
              <dd className="font-medium capitalize">{health.status === 'idle' ? 'nominal' : health.status}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Latency</dt>
              <dd className="tabular-nums">{health.latencyMs !== null ? `${health.latencyMs} ms` : '--'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Runtime</dt>
              <dd className="max-w-[140px] truncate">{health.runtime}</dd>
            </div>
            {health.checkedAt && (
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Checked</dt>
                <dd className="tabular-nums">{health.checkedAt}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}

export interface FooterSystemProps {
  archetype?: FooterArchetype;
  brandName?: string;
  tagline?: string;
  healthEndpoint?: string;
  statusLabel?: string;
  cta?: FooterCtaConfig;
  columns?: FooterColumnGroup[];
  treeNodes?: FooterRouteNode[];
  legalLinks?: FooterLinkItem[];
  copyright?: string;
  trustBadges?: string[];
  newsletterPlaceholder?: string;
  onNewsletterSubmit?: (email: string) => void;
  localeSlot?: ReactNode;
}

export function FooterSystem({
  archetype = 'saas-multi-column',
  brandName = 'Precision Lab',
  tagline = 'Systems Engineering & Applied AI',
  healthEndpoint,
  statusLabel = 'All systems nominal',
  cta,
  columns = [],
  treeNodes = [],
  legalLinks = [],
  copyright,
  trustBadges = [],
  newsletterPlaceholder = 'you@company.com',
  onNewsletterSubmit,
  localeSlot,
}: FooterSystemProps) {
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeQuery, setTreeQuery] = useState('');
  const [email, setEmail] = useState('');

  const filteredNodes = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    if (!q) return treeNodes;
    return treeNodes.filter(
      (n) =>
        n.label.toLowerCase().includes(q) ||
        n.href.toLowerCase().includes(q) ||
        (n.description && n.description.toLowerCase().includes(q))
    );
  }, [treeNodes, treeQuery]);

  const handleNewsletter = () => {
    const trimmed = email.trim();
    if (!trimmed || !onNewsletterSubmit) return;
    onNewsletterSubmit(trimmed);
    setEmail('');
  };

  if (archetype === 'minimal-app-utility') {
    return (
      <footer
        data-slot="footer-system"
        data-archetype={archetype}
        className="border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-6 sm:px-6"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
              {brandName}
            </span>
            {copyright && (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {copyright}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {legalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] touch-manipulation items-center px-2 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
              >
                {link.label}
              </a>
            ))}
            {localeSlot}
            <StatusPill healthEndpoint={healthEndpoint} idleLabel={statusLabel} />
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      data-slot="footer-system"
      data-archetype={archetype}
      className="border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-12 sm:px-6"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        {cta && (archetype === 'saas-multi-column' || archetype === 'editorial-monolith') && (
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
          <div className="min-w-0">
            <p className="font-site-display text-lg font-semibold text-[var(--text-primary)]">
              {brandName}
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {localeSlot}
            <StatusPill healthEndpoint={healthEndpoint} idleLabel={statusLabel} />
          </div>
        </div>

        {(columns.length > 0 || onNewsletterSubmit) && (
          <div className="grid grid-cols-1 gap-8 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.slice(0, onNewsletterSubmit ? 3 : 4).map((col) => (
              <div key={col.title} className="min-w-0">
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

            {onNewsletterSubmit && (
              <div className="min-w-0">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Updates
                </h3>
                <div className="mt-3 flex flex-col gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                        e.preventDefault();
                        handleNewsletter();
                      }
                    }}
                    placeholder={newsletterPlaceholder}
                    aria-label="Email address for updates"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] md:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleNewsletter}
                    className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold brand-gradient-surface text-[var(--on-brand-gradient)] transition-opacity hover:opacity-90 motion-reduce:transition-none"
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {archetype === 'commerce-trust' && trustBadges.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-6">
            {trustBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
                {badge}
              </span>
            ))}
          </div>
        )}

        {(archetype === 'editorial-monolith' || archetype === 'dev-platform-docs') &&
          treeNodes.length > 0 && (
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
                    <li key={node.href} className="min-w-0">
                      <a
                        href={node.href}
                        className="inline-flex min-h-[44px] w-full touch-manipulation items-center truncate text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
                      >
                        {node.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

        <div className="flex flex-col justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-site-display text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              {brandName}
            </span>
            {copyright && (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {copyright}
              </span>
            )}
          </div>
          {legalLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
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
