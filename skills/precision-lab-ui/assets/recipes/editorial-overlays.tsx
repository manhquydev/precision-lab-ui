/**
 * Precision Lab Recipe: Editorial Overlays & Monolith Footer
 * Includes: QuickPreviewDialog, MobileNavDrawer, EditorialMonolithFooter
 * Framework-port notes:
 * - QuickPreviewDialog & MobileNavDrawer use native `<dialog>` with `closedby="any"`
 *   plus backdrop `onPointerDown` light-dismiss and `@starting-style` transitions.
 * - EditorialMonolithFooter parameterizes brand name, status, and collapsible `$ tree`.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';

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
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="project-preview-dialog rounded-xl border border-[#E4E4E7] bg-white text-neutral-950 shadow-none dark:border-white/10 dark:bg-[#111115] dark:text-neutral-50"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] px-5 py-4 dark:border-white/10">
        <div className="min-w-0">
          <h2 id="quick-preview-title" className="font-site-display text-lg font-semibold">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs font-mono text-neutral-500 dark:text-neutral-400">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/5"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
      <div className="max-h-[75dvh] overflow-y-auto overscroll-contain p-5">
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
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="mobile-nav-drawer border-l border-[#E4E4E7] bg-white text-neutral-950 dark:border-white/10 dark:bg-[#09090B] dark:text-neutral-50"
    >
      <div className="safe-bottom flex h-full flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4 dark:border-white/10">
            <span className="font-site-display text-sm font-semibold uppercase tracking-wider">
              {brandName}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/5"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <nav className="mt-4 flex flex-col gap-1" aria-label="Primary">
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-white/5"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          ESC or tap outside to close
        </p>
      </div>
    </dialog>
  );
}

export interface FooterTreeNode {
  label: string;
  href: string;
}

export function EditorialMonolithFooter({
  brandName = 'Precision Lab',
  tagline = 'Systems Engineering & Applied AI',
  statusText = 'All systems nominal',
  treeNodes,
}: {
  brandName?: string;
  tagline?: string;
  statusText?: string;
  treeNodes: FooterTreeNode[];
}) {
  const [treeOpen, setTreeOpen] = useState(false);

  return (
    <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-12 dark:border-white/10 dark:bg-[#09090B]">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-site-display text-lg font-semibold text-neutral-950 dark:text-neutral-50">
              {brandName}
            </p>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{tagline}</p>
          </div>

          <div className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1.5 font-mono text-xs text-neutral-700 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>{statusText}</span>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E4E4E7] pt-6 dark:border-white/10">
          <button
            type="button"
            onClick={() => setTreeOpen((prev) => !prev)}
            aria-expanded={treeOpen}
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            <span>$ tree ./routes</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${treeOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>

          {treeOpen && (
            <ul className="mt-3 grid grid-cols-2 gap-1 font-mono text-xs sm:grid-cols-4">
              {treeNodes.map((node) => (
                <li key={node.href}>
                  <a
                    href={node.href}
                    className="inline-flex min-h-11 items-center text-neutral-600 hover:text-[var(--brand-primary,#0069FF)] dark:text-neutral-400 dark:hover:text-[var(--brand-primary-dark,#3387FF)]"
                  >
                    {node.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
