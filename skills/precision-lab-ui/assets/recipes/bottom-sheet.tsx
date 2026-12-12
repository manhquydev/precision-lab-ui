/**
 * Precision Lab Recipe: Mobile-First Bottom Sheet
 * Includes: BottomSheet
 * Framework-port notes:
 * - Native `<dialog closedby="any">` + backdrop pointerdown fallback for Safari.
 * - Uses `overscroll-contain` and `dvh` (`max-h-[85dvh]`), zero mobile backdrop-blur.
 * - Tracks `window.visualViewport` resize/scroll while open to apply keyboard-aware
 *   bottom padding so mobile virtual keyboards never obscure inputs or footer CTAs.
 */
'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className = '',
}: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [viewportMaxHeight, setViewportMaxHeight] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.visualViewport) {
      setKeyboardInset(0);
      setViewportMaxHeight(null);
      return;
    }

    const vv = window.visualViewport;
    const syncViewport = () => {
      const inset = Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop)));
      setKeyboardInset(inset);
      setViewportMaxHeight(inset > 0 ? `${Math.max(240, Math.round(vv.height - 16))}px` : null);
    };

    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      data-slot="bottom-sheet"
      data-state={open ? 'open' : 'closed'}
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      style={{
        paddingBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined,
      }}
      className="fixed inset-0 m-0 h-full w-full max-w-none max-h-none bg-transparent p-0 text-[var(--text-primary)] overscroll-contain backdrop:bg-black/60"
    >
      <div
        className="flex min-h-[100dvh] w-full items-end justify-center sm:items-center sm:p-4"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          style={{ maxHeight: viewportMaxHeight ?? '85dvh' }}
          className={`flex w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-lg transition-transform duration-200 ease-out motion-reduce:transition-none sm:rounded-2xl ${className}`}
        >
          <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-[var(--border-hairline)]" />
          </div>

          <header
            data-slot="bottom-sheet-header"
            className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4"
          >
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-site-display text-base font-semibold text-[var(--text-primary)] [text-wrap:balance]"
              >
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1 text-xs text-[var(--text-muted)] [text-wrap:pretty]">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sheet"
              data-slot="bottom-sheet-close"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </header>

          <div
            data-slot="bottom-sheet-body"
            className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
          >
            {children}
          </div>

          {footer && (
            <footer
              data-slot="bottom-sheet-footer"
              className="safe-bottom flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-5 py-3"
            >
              {footer}
            </footer>
          )}
        </div>
      </div>
    </dialog>
  );
}
