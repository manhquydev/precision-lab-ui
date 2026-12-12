/**
 * Precision Lab Recipe: Feedback & Micro-Overlay Primitives
 * Includes: ToastProvider, ToastRegion, useToast, Tooltip, Popover, EmptyState, CopyCodeButton
 *
 * Guidelines:
 * - Zero UI emojis; crisp 1.75px stroke icons only.
 * - All buttons/triggers >= 44px with `touch-manipulation`.
 * - Transitions respect `motion-reduce:transition-none`.
 */
'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Check, Copy, Inbox, X } from 'lucide-react';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = toast.durationMs ?? 4000;
      setToasts((prev) => [...prev, { ...toast, id }]);
      if (duration > 0) {
        window.setTimeout(() => dismissToast(id), duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, pushToast, dismissToast }}>
      {children}
      <ToastRegion />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

export function ToastRegion() {
  const ctx = useContext(ToastContext);
  if (!ctx || ctx.toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="toast-region"
      className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {ctx.toasts.map((toast) => (
        <div
          key={toast.id}
          data-slot="toast"
          data-state="open"
          data-tone={toast.tone ?? 'info'}
          className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)] shadow-lg transition-all motion-reduce:transition-none"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => ctx.dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Tooltip({
  content,
  children,
}: {
  content: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span
      data-slot="tooltip"
      data-state={open ? 'open' : 'closed'}
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <span aria-describedby={open ? tooltipId : undefined} className="inline-flex">
        {children}
      </span>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          data-slot="tooltip-content"
          data-state="open"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--text-primary)] px-2.5 py-1.5 font-mono text-xs text-[var(--surface-canvas)] shadow-md"
        >
          {content}
        </span>
      )}
    </span>
  );
}

export function Popover({
  triggerLabel,
  children,
  align = 'left',
}: {
  triggerLabel: string;
  children: ReactNode;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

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

  return (
    <div
      ref={containerRef}
      data-slot="popover"
      data-state={open ? 'open' : 'closed'}
      className="relative inline-block"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        data-slot="popover-trigger"
        data-state={open ? 'open' : 'closed'}
        className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
      >
        {triggerLabel}
      </button>

      {open && (
        <div
          id={panelId}
          data-slot="popover-content"
          data-state="open"
          className={`absolute top-full z-40 mt-2 w-72 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)] shadow-lg ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}) {
  return (
    <div
      data-slot="empty-state"
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-12 text-center"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]">
        {icon ?? <Inbox className="h-5 w-5" strokeWidth={1.6} />}
      </div>
      <h3 className="font-site-display text-base font-semibold text-[var(--text-primary)] [text-wrap:balance]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)] [text-wrap:pretty]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold brand-gradient-surface text-[var(--on-brand-gradient)] transition-opacity hover:opacity-90 motion-reduce:transition-none"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function CopyCodeButton({
  code,
  label = 'Copy',
  copiedLabel = 'Copied',
}: {
  code: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-live="polite"
      data-slot="copy-code-button"
      data-state={copied ? 'copied' : 'idle'}
      className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
