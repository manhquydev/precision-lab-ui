/**
 * Precision Lab Recipe: Object-First Admin Ops Surface Patterns
 * Includes: AdminCard, AdminPageHeader, AdminStatCard, StickySaveBar,
 *           AdminEmptyState, AdminQuickInput (IME-safe Enter)
 * Framework-port notes:
 * - Zero gradients on tables, inputs, or body rows; StickySaveBar uses a 4px top
 *   brand strip and renders only when `dirty === true`.
 * - Numeric stats use `font-mono tabular-nums` for vertical alignment.
 * - Custom Enter-to-submit guards `e.nativeEvent.isComposing || e.keyCode === 229`
 *   so CJK/Vietnamese IME confirmation never triggers premature submission.
 */
'use client';

import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Inbox, Send } from 'lucide-react';

export function AdminCard({
  children,
  interactive = false,
  className = '',
}: {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}) {
  return (
    <div
      data-slot="admin-card"
      data-state={interactive ? 'interactive' : 'static'}
      className={`rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 ${
        interactive
          ? 'transition-colors hover:border-[var(--brand-primary)] motion-reduce:transition-none'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  badge,
  actions,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: ReactNode;
}) {
  return (
    <header
      data-slot="admin-page-header"
      className="mb-6 flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          {badge && (
            <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function AdminStatCard({
  label,
  value,
  delta,
  deltaTone = 'pass',
}: {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: 'pass' | 'fail';
}) {
  const toneClass =
    deltaTone === 'pass'
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
      : 'bg-red-500/10 text-red-700 dark:text-red-400';

  return (
    <AdminCard>
      <div
        data-slot="admin-stat-card"
        data-state={deltaTone}
        className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
      >
        {label}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
          {value}
        </span>
        {delta && (
          <span className={`rounded px-1.5 py-0.5 font-mono text-xs ${toneClass}`}>
            {delta}
          </span>
        )}
      </div>
    </AdminCard>
  );
}

export function StickySaveBar({
  dirty,
  saving = false,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saving?: boolean;
  onReset: () => void;
  onSave: () => void;
}) {
  if (!dirty) return null;

  return (
    <div
      data-slot="sticky-save-bar"
      data-state={saving ? 'saving' : 'dirty'}
      className="sticky bottom-4 z-30 mt-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] shadow-sm"
    >
      <div
        className="h-1 w-full"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span className="text-sm text-[var(--text-muted)]">
          Unsaved changes
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={saving}
            className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] disabled:opacity-50 motion-reduce:transition-none"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50 motion-reduce:transition-none"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminQuickInput({
  label,
  placeholder = 'Add a note or filter...',
  submitLabel = 'Submit',
  onSubmit,
}: {
  label: string;
  placeholder?: string;
  submitLabel?: string;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState('');
  const inputId = useId();

  const commit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    // Guard CJK / Vietnamese IME composition confirmation (incl. Safari keyCode 229)
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    commit();
  };

  return (
    <form
      data-slot="admin-quick-input"
      data-state={value.trim() ? 'filled' : 'empty'}
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]"
        >
          {label}
        </label>
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus-visible:border-[var(--brand-primary)] md:text-sm"
        />
      </div>
      <button
        type="submit"
        className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-transparent bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 motion-reduce:transition-none"
      >
        <Send className="h-4 w-4" strokeWidth={1.75} />
        <span>{submitLabel}</span>
      </button>
    </form>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      data-slot="admin-empty-state"
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-12 text-center"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]">
        <Inbox className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
        {title}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
