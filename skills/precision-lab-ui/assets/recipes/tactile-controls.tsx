/**
 * Precision Lab Recipe: Tactile Controls
 * Includes: SegmentedControl, BudgetMeter, TactileSwitch, FeedbackActionPill
 * Framework-port notes:
 * - SegmentedControl uses compositor-only transform translateX for the active thumb.
 * - BudgetMeter uses tabular-nums and scaleX transform for smooth GPU updates.
 * - TactileSwitch implements role="switch", aria-checked, and >= 44px hit area.
 */
'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'View mode',
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const count = Math.max(1, options.length);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="relative grid min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-[var(--brand-primary)] transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.5rem) / ${count})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`relative z-10 min-h-[44px] min-w-0 touch-manipulation truncate rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
              selected
                ? 'text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function BudgetMeter({
  label,
  value,
  max = 100,
  unit = '%',
}: {
  label: string;
  value: number;
  max?: number;
  unit?: string;
}) {
  const clampedRatio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const percent = Math.round(clampedRatio * 100);

  return (
    <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="truncate text-xs font-medium text-[var(--text-muted)]">{label}</span>
        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {value}
          {unit}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-[var(--brand-primary)] transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${clampedRatio})` }}
        />
      </div>
      <div className="mt-1.5 text-right font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
        {percent}% capacity
      </div>
    </div>
  );
}

export function TactileSwitch({
  checked,
  onCheckedChange,
  label,
  description,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className="flex min-h-[44px] w-full min-w-0 touch-manipulation items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2.5 text-left transition-colors duration-150 hover:border-[var(--brand-primary)] motion-reduce:transition-none"
    >
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-[var(--text-primary)]">
          {label}
        </span>
        {description ? (
          <span className="block truncate text-xs text-[var(--text-muted)]">{description}</span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150 motion-reduce:transition-none ${
          checked
            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]'
            : 'border-[var(--border-hairline)] bg-[var(--surface-muted)]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 ease-out motion-reduce:transition-none ${
            checked
              ? 'translate-x-6 bg-[var(--brand-foreground)]'
              : 'translate-x-1 bg-[var(--text-primary)]'
          }`}
        />
      </span>
    </button>
  );
}

export function FeedbackActionPill({
  label = 'Copy Prompt',
  copiedLabel = 'Copied',
  value,
}: {
  label?: string;
  copiedLabel?: string;
  value: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={2} />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.8} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
