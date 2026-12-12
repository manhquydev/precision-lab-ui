/**
 * Precision Lab Recipe: Navigation Chrome
 * Includes: SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc, Pagination
 *
 * Guidelines:
 * - Zero UI emojis; crisp 1.75px stroke icons only.
 * - All interactive targets >= 44px with `touch-manipulation`.
 * - Smooth scroll and transitions respect `prefers-reduced-motion`.
 */
'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';

export function SkipToContent({
  targetId = 'main-content',
  label = 'Skip to main content',
}: {
  targetId?: string;
  label?: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      className="fixed -top-24 left-4 z-50 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center rounded-lg px-4 py-2 text-sm font-semibold opacity-0 focus:top-4 focus:opacity-100 brand-gradient-surface focus:text-[var(--on-brand-gradient)]"
    >
      {label}
    </a>
  );
}

export function BackToTop({
  thresholdPx = 360,
  label = 'Back to top',
}: {
  thresholdPx?: number;
  label?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > thresholdPx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [thresholdPx]);

  if (!visible) return null;

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={label}
      className="fixed right-5 bottom-5 z-40 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-full border border-[#E4E4E7] bg-white/95 px-3 text-neutral-900 shadow-md transition-transform hover:-translate-y-0.5 dark:border-white/15 dark:bg-[#111115]/95 dark:text-neutral-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
    </button>
  );
}

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbSegment[] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 overflow-x-auto">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-neutral-600 dark:text-neutral-400">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex min-w-0 items-center gap-1">
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="inline-flex min-h-[44px] items-center truncate px-1.5 font-medium text-neutral-950 dark:text-neutral-50"
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="inline-flex min-h-[44px] touch-manipulation items-center truncate rounded-md px-1.5 hover:text-neutral-950 dark:hover:text-neutral-100"
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TocHeading {
  id: string;
  title: string;
  level?: 2 | 3;
}

export function ScrollSpyToc({
  headings,
  title = 'On this page',
}: {
  headings: TocHeading[];
  title?: string;
}) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="Table of contents" className="min-w-0 space-y-2">
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
        {title}
      </p>
      <ul className="space-y-0.5 border-l border-[#E4E4E7] dark:border-white/10">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <li key={h.id} className="min-w-0">
              <a
                href={`#${h.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => setActiveId(h.id)}
                className={`-ml-px flex min-h-[44px] touch-manipulation items-center border-l-2 py-1.5 pr-2 text-sm transition-colors motion-reduce:transition-none ${
                  h.level === 3 ? 'pl-6' : 'pl-3'
                } ${
                  isActive
                    ? 'border-[var(--brand-primary,#0069FF)] font-medium text-neutral-950 dark:text-neutral-50'
                    : 'border-transparent text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                <span className="truncate">{h.title}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300"
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg px-3 font-mono text-sm tabular-nums transition-colors motion-reduce:transition-none ${
              isActive
                ? 'brand-gradient-surface font-semibold text-[var(--on-brand-gradient)]'
                : 'border border-[#E4E4E7] bg-white text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300 dark:hover:bg-white/5'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300"
      >
        <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </nav>
  );
}
