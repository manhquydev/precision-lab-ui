import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { GlossaryCopy } from './glossary-copy';

interface GlossarySpecimensProps {
  copy: GlossaryCopy['specimenLabels'];
}

export function GlossarySpecimens({ copy }: GlossarySpecimensProps) {
  const [toastVisible, setToastVisible] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [backToTopNoticed, setBackToTopNoticed] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'tokens' | 'a11y'>('tokens');
  const [skeletonLoaded, setSkeletonLoaded] = useState(false);

  const handleTriggerToast = () => {
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 3200);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* 1. StatusPill */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.statusPillTitle}
          </h3>
          <span className="font-mono text-[11px] text-[var(--muted-foreground)]">status-pill</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.statusOperational}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.statusDegraded}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--muted-foreground)]">
            <Loader2 className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.statusChecking}
          </span>
        </div>
      </article>

      {/* 2. Toast vs Banner */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.toastVsBannerTitle}
          </h3>
          <button
            type="button"
            onClick={handleTriggerToast}
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--foreground)]/40 touch-manipulation"
          >
            {copy.triggerToast}
          </button>
        </div>
        <div className="space-y-2.5">
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-[var(--foreground)]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{copy.bannerMessage}</span>
          </div>
          {toastVisible && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--foreground)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{copy.toastMessage}</span>
            </div>
          )}
        </div>
      </article>

      {/* 3. Tooltip vs Popover */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.tooltipVsPopoverTitle}
          </h3>
          <span className="font-mono text-[11px] text-[var(--muted-foreground)]">overlay</span>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setTooltipOpen(true)}
              onMouseLeave={() => setTooltipOpen(false)}
              onFocus={() => setTooltipOpen(true)}
              onBlur={() => setTooltipOpen(false)}
              aria-describedby={tooltipOpen ? 'specimen-tooltip' : undefined}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] touch-manipulation"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.tooltipTrigger}
            </button>
            {tooltipOpen && (
              <div
                id="specimen-tooltip"
                role="tooltip"
                className="mt-1.5 rounded-md border border-[var(--border)] bg-[var(--popover)] px-2.5 py-1.5 text-xs text-[var(--popover-foreground)]"
              >
                {copy.tooltipContent}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={popoverOpen}
              aria-controls="specimen-popover"
              onClick={() => setPopoverOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setPopoverOpen(false);
              }}
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
            >
              {copy.popoverTrigger}
            </button>
            {popoverOpen && (
              <div
                id="specimen-popover"
                role="dialog"
                aria-label={copy.popoverTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setPopoverOpen(false);
                }}
                className="mt-1.5 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-3 text-xs text-[var(--popover-foreground)]"
              >
                <p className="font-semibold">{copy.popoverTitle}</p>
                <p className="mt-1 text-[var(--muted-foreground)]">{copy.popoverBody}</p>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* 4. Breadcrumbs */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.breadcrumbsTitle}
          </h3>
          <span className="font-mono text-[11px] text-[var(--muted-foreground)]">nav &gt; ol</span>
        </div>
        <nav aria-label={copy.breadcrumbsTitle}>
          <ol className="flex flex-wrap items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <li>
              <a
                href="#glossary-top"
                className="inline-flex min-h-11 items-center rounded px-1.5 hover:text-[var(--foreground)]"
              >
                Docs
              </a>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <a
                href="#glossary-atlas"
                className="inline-flex min-h-11 items-center rounded px-1.5 hover:text-[var(--foreground)]"
              >
                IA
              </a>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page" className="px-1.5 font-medium text-[var(--foreground)]">
              Breadcrumbs
            </li>
          </ol>
        </nav>
      </article>

      {/* 5. BackToTop */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.backToTopTitle}
          </h3>
          <span className="font-mono text-[11px] text-[var(--muted-foreground)]">44px target</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setBackToTopNoticed(true);
              window.setTimeout(() => setBackToTopNoticed(false), 2000);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.backToTopButton}
          </button>
          {backToTopNoticed && (
            <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400" role="status">
              {copy.backToTopFeedback}
            </span>
          )}
        </div>
      </article>

      {/* 6. Segmented Control vs Tabs */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
          {copy.segmentedVsTabsTitle}
        </h3>
        <div className="space-y-3">
          <div>
            <p className="mb-1 text-[11px] text-[var(--muted-foreground)]">{copy.segmentedLabel}</p>
            <div
              role="group"
              aria-label={copy.segmentedLabel}
              className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-0.5"
            >
              {(['grid', 'list'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={viewMode === mode}
                  onClick={() => setViewMode(mode)}
                  className={`min-h-11 rounded-md px-3 font-mono text-xs capitalize transition-colors touch-manipulation ${
                    viewMode === mode
                      ? 'bg-[var(--card)] font-semibold text-[var(--foreground)]'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[11px] text-[var(--muted-foreground)]">{copy.tabsLabel}</p>
            <div role="tablist" aria-label={copy.tabsLabel} className="flex border-b border-[var(--border)]">
              {(['tokens', 'a11y'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`min-h-11 border-b-2 px-3 font-mono text-xs uppercase transition-colors touch-manipulation ${
                    activeTab === tab
                      ? 'border-[var(--foreground)] font-semibold text-[var(--foreground)]'
                      : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* 7. Skeleton */}
      <article className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 md:col-span-2 lg:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
            {copy.skeletonTitle}
          </h3>
          <button
            type="button"
            onClick={() => setSkeletonLoaded((prev) => !prev)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.skeletonToggle}
          </button>
        </div>
        <div className="min-h-16 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
          {skeletonLoaded ? (
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-[var(--foreground)]">
                {copy.skeletonLoadedTitle}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">{copy.skeletonLoadedBody}</p>
            </div>
          ) : (
            <div className="space-y-2" aria-busy="true" aria-label="Loading preview">
              <div className="h-3.5 w-40 rounded bg-[var(--border)]" />
              <div className="h-3 w-full max-w-md rounded bg-[var(--border)]" />
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
