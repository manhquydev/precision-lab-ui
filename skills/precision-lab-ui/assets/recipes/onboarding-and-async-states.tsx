/**
 * Precision Lab Recipe: Onboarding Checklist & Async Surface States
 * Includes: OnboardingChecklistCard, AsyncSurfaceState
 *
 * Guidelines:
 * - Zero UI emojis; crisp 1.75px Lucide stroke icons only.
 * - All buttons/interactive targets >= 44px (`min-h-11`) with `touch-manipulation` and `focus-visible:ring-2`.
 * - Semantic `role="progressbar"`, `role="status"` (empty/offline), and `role="alert"` (error/restricted).
 * - Token-pure surfaces and brand CTAs (`--brand-primary` + `--brand-foreground`).
 */
'use client';

import { useId } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Circle,
  Inbox,
  Lock,
  RefreshCw,
  WifiOff,
} from 'lucide-react';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  actionLabel?: string;
}

export interface OnboardingChecklistCardProps {
  title?: string;
  subtitle?: string;
  steps: OnboardingStep[];
  onStepAction?: (stepId: string) => void;
  onDismiss?: () => void;
}

export function OnboardingChecklistCard({
  title = 'Workspace setup',
  subtitle = 'Complete the remaining steps to unlock production telemetry.',
  steps,
  onStepAction,
  onDismiss,
}: OnboardingChecklistCardProps) {
  const headingId = useId();
  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;

  return (
    <section
      aria-labelledby={headingId}
      data-slot="onboarding-checklist-card"
      data-state={allDone ? 'complete' : 'in-progress'}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2.5">
            <h3 id={headingId} className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h3>
            <span className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-muted)]">
              {completedCount}/{totalCount}
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">{subtitle}</p>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
          >
            Dismiss
          </button>
        )}
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Completion</span>
          <span className="font-mono tabular-nums text-[var(--text-primary)]">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-valuenow={completedCount}
          className="h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
        >
          <div
            className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ol className="mt-5 space-y-2.5">
        {steps.map((step, index) => (
          <li
            key={step.id}
            data-slot="onboarding-step"
            data-state={step.completed ? 'completed' : 'pending'}
            className="flex flex-col gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className={
                  step.completed
                    ? 'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                }
              >
                {step.completed ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <Circle className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </span>
              <div className="min-w-0 space-y-0.5">
                <p
                  className={
                    step.completed
                      ? 'text-sm font-medium text-[var(--text-muted)] line-through'
                      : 'text-sm font-medium text-[var(--text-primary)]'
                  }
                >
                  <span className="mr-1.5 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    0{index + 1}
                  </span>
                  {step.title}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{step.description}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStepAction?.(step.id)}
              className={
                step.completed
                  ? 'inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-canvas)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none'
                  : 'inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none'
              }
            >
              <span>{step.completed ? 'Review' : (step.actionLabel ?? 'Configure')}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export type AsyncSurfaceVariant = 'empty' | 'error' | 'offline' | 'restricted';

export interface AsyncSurfaceStateProps {
  variant: AsyncSurfaceVariant;
  title: string;
  description: string;
  errorCode?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  isRetrying?: boolean;
}

const VARIANT_META: Record<
  AsyncSurfaceVariant,
  { role: 'status' | 'alert'; Icon: typeof Inbox; label: string }
> = {
  empty: { role: 'status', Icon: Inbox, label: 'Empty state' },
  offline: { role: 'status', Icon: WifiOff, label: 'Offline' },
  error: { role: 'alert', Icon: AlertTriangle, label: 'Request error' },
  restricted: { role: 'alert', Icon: Lock, label: 'Access restricted' },
};

export function AsyncSurfaceState({
  variant,
  title,
  description,
  errorCode,
  primaryActionLabel = 'Retry',
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  isRetrying = false,
}: AsyncSurfaceStateProps) {
  const { role, Icon, label } = VARIANT_META[variant];

  return (
    <div
      role={role}
      aria-live={role === 'alert' ? 'assertive' : 'polite'}
      data-slot="async-surface-state"
      data-state={variant}
      className="flex min-w-0 flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--text-primary)] sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 items-start gap-4">
        <div
          aria-hidden="true"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]"
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {label}
            </span>
            {errorCode && (
              <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {errorCode}
              </span>
            )}
          </div>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
          <p className="max-w-prose text-xs leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        </div>
      </div>

      {(onPrimaryAction || onSecondaryAction) && (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
          {onSecondaryAction && secondaryActionLabel && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none sm:flex-initial"
            >
              {secondaryActionLabel}
            </button>
          )}
          {onPrimaryAction && (
            <button
              type="button"
              onClick={onPrimaryAction}
              disabled={isRetrying}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none sm:flex-initial"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin motion-reduce:animate-none' : ''}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isRetrying ? 'Retrying...' : primaryActionLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
