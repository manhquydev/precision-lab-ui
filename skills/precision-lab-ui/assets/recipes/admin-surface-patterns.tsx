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

import { useState, type KeyboardEvent, type ReactNode } from 'react';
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
      className={`rounded-xl border border-[#E4E4E7] bg-white p-5 dark:border-white/10 dark:bg-[#111115] ${
        interactive
          ? 'transition-colors hover:border-[var(--brand-primary,#0069FF)] dark:hover:border-[var(--brand-primary-dark,#3387FF)]'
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
    <header className="mb-6 flex flex-col gap-4 border-b border-[#E4E4E7] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-site-display text-2xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
            {title}
          </h1>
          {badge && (
            <span className="rounded-md border border-[#E4E4E7] bg-neutral-50 px-2 py-0.5 font-mono text-xs text-neutral-600 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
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
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : 'bg-red-500/10 text-red-600 dark:text-red-400';

  return (
    <AdminCard>
      <div className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
        {label}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-neutral-50">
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
    <div className="sticky bottom-4 z-30 mt-6 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-sm dark:border-white/10 dark:bg-[#111115]">
      <div
        className="h-1 w-full"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--brand-primary, #0069FF), var(--brand-secondary, #10B981))',
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span className="text-sm text-neutral-600 dark:text-neutral-300">
          Unsaved changes
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={saving}
            className="min-h-11 rounded-lg border border-[#E4E4E7] px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/5"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="min-h-11 rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-[#09090B] dark:hover:bg-neutral-200"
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
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1">
        <label className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
          {label}
        </label>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-h-11 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-base md:text-sm text-neutral-950 outline-none placeholder:text-neutral-400 focus-visible:border-[var(--brand-primary,#0069FF)] dark:border-white/10 dark:bg-[#09090B] dark:text-neutral-50"
        />
      </div>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#09090B] px-4 text-sm font-medium text-white hover:bg-neutral-800 dark:border-white/10 dark:bg-white dark:text-[#09090B] dark:hover:bg-neutral-200"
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E4E7] bg-neutral-50/50 px-6 py-12 text-center dark:border-white/10 dark:bg-white/[0.02]">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-neutral-500 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-400">
        <Inbox className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h2 className="font-site-display text-base font-semibold text-neutral-950 dark:text-neutral-50">
        {title}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-neutral-600 dark:text-neutral-400">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
