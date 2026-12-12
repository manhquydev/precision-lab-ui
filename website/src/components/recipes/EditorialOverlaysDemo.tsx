import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Eye, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

export function EditorialOverlaysDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].editorialOverlays;
  const [open, setOpen] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const treeNodes = [
    { label: '/ (Overview)', href: '/' },
    { label: '/recipes (12)', href: '/recipes' },
    { label: '/audit (15)', href: '/audit' },
    { label: '/docs (11)', href: '/docs' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] hover:opacity-95"
        >
          <Eye className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.openPreviewLabel}</span>
        </button>

        <span className="font-mono text-xs text-[var(--text-muted)]">
          {copy.dismissHint}
        </span>
      </div>

      {/* Collapsible $ tree preview */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <button
          type="button"
          onClick={() => setTreeOpen((prev) => !prev)}
          aria-expanded={treeOpen}
          className="inline-flex min-h-11 min-w-11 items-center gap-2 font-mono text-xs text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
        >
          <span>$ tree ./routes</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${treeOpen ? 'rotate-180' : ''}`}
            strokeWidth={1.75}
          />
        </button>

        {treeOpen && (
          <ul className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-3 font-mono text-xs sm:grid-cols-4">
            {treeNodes.map((node) => (
              <li key={node.href} className="text-[var(--text-muted)]">
                {node.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="editorial-quick-preview-title"
        onClose={() => setOpen(false)}
        onPointerDown={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="project-preview-dialog rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="editorial-quick-preview-title"
              className="font-site-display text-lg font-semibold"
            >
              {copy.dialogTitle}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
              {copy.dialogSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.closeLabel}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="max-h-[75dvh] space-y-3 overflow-y-auto overscroll-contain p-5 text-sm text-[var(--text-muted)]">
          <p>{copy.dialogBody}</p>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">
            closedby=&quot;any&quot; + onPointerDown + @starting-style
          </div>
        </div>
      </dialog>
    </div>
  );
}
