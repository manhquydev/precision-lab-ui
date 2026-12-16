import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Circle,
  Inbox,
  Lock,
  RefreshCw,
  RotateCcw,
  WifiOff,
} from 'lucide-react';

type AsyncVariant = 'empty' | 'error' | 'offline' | 'restricted';

interface DemoStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  actionLabel: string;
}

const INITIAL_STEPS: DemoStep[] = [
  {
    id: 'tokens',
    title: 'Compile design tokens',
    description: 'Generate semantic CSS variables for your primary polarity.',
    completed: true,
    actionLabel: 'Review',
  },
  {
    id: 'audit',
    title: 'Run static UI audit',
    description: 'Verify zero emojis, 44px touch targets, and contrast tokens.',
    completed: false,
    actionLabel: 'Run check',
  },
  {
    id: 'mcp',
    title: 'Connect MCP registry',
    description: 'Expose component recipes and terminology lookup to your IDE.',
    completed: false,
    actionLabel: 'Connect',
  },
];

const ASYNC_COPY: Record<
  AsyncVariant,
  {
    role: 'status' | 'alert';
    label: string;
    title: string;
    description: string;
    errorCode?: string;
    primaryLabel: string;
    secondaryLabel: string;
    Icon: typeof Inbox;
  }
> = {
  empty: {
    role: 'status',
    label: 'Empty state',
    title: 'No audit snapshots recorded yet',
    description: 'Run your first static or live Playwright audit to populate historical contrast and layout regressions.',
    primaryLabel: 'Run first audit',
    secondaryLabel: 'View docs',
    Icon: Inbox,
  },
  error: {
    role: 'alert',
    label: 'Request error',
    title: 'Telemetry endpoint returned an upstream timeout',
    description: 'The Worker edge gateway could not reach the upstream registry within 3,000 ms.',
    errorCode: 'ERR_GATEWAY_504',
    primaryLabel: 'Retry request',
    secondaryLabel: 'Inspect logs',
    Icon: AlertTriangle,
  },
  offline: {
    role: 'status',
    label: 'Offline',
    title: 'Network connection interrupted',
    description: 'Changes are queued locally in memory and will sync automatically when connectivity returns.',
    primaryLabel: 'Reconnect',
    secondaryLabel: 'Work offline',
    Icon: WifiOff,
  },
  restricted: {
    role: 'alert',
    label: 'Access restricted',
    title: 'Workspace admin role required',
    description: 'Your current session token has read-only scope for production token publishing.',
    errorCode: 'HTTP_403',
    primaryLabel: 'Request access',
    secondaryLabel: 'Switch account',
    Icon: Lock,
  },
};

export function OnboardingAndAsyncStatesDemo() {
  const [steps, setSteps] = useState<DemoStep[]>(INITIAL_STEPS);
  const [variant, setVariant] = useState<AsyncVariant>('error');
  const [isRetrying, setIsRetrying] = useState(false);

  const completedCount = steps.filter((s) => s.completed).length;
  const percent = Math.round((completedCount / steps.length) * 100);
  const activeState = ASYNC_COPY[variant];
  const ActiveIcon = activeState.Icon;

  function toggleStep(id: string) {
    setSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, completed: !step.completed } : step))
    );
  }

  function triggerRetry() {
    setIsRetrying(true);
    window.setTimeout(() => setIsRetrying(false), 700);
  }

  return (
    <div className="min-w-0 space-y-6">
      <section
        data-slot="onboarding-checklist-card"
        data-state={completedCount === steps.length ? 'complete' : 'in-progress'}
        className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2.5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Workspace setup
              </h4>
              <span className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {completedCount}/{steps.length}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Toggle steps below to test live progressbar and completion state updates.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSteps(INITIAL_STEPS)}
            className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Completion</span>
            <span className="font-mono tabular-nums text-[var(--text-primary)]">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Workspace setup progress"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={completedCount}
            className="h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
          >
            <div
              className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <ol className="mt-4 space-y-2.5">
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
                onClick={() => toggleStep(step.id)}
                className={
                  step.completed
                    ? 'inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-canvas)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none'
                    : 'inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none'
                }
              >
                <span>{step.completed ? 'Undo' : step.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </section>

      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Async surface state variant"
          className="flex flex-wrap gap-2"
        >
          {(['empty', 'error', 'offline', 'restricted'] as const).map((item) => {
            const active = variant === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVariant(item)}
                className={
                  active
                    ? 'inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-3.5 font-mono text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]'
                    : 'inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-canvas)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]'
                }
              >
                {item}
              </button>
            );
          })}
        </div>

        <div
          role={activeState.role}
          aria-live={activeState.role === 'alert' ? 'assertive' : 'polite'}
          data-slot="async-surface-state"
          data-state={variant}
          className="flex min-w-0 flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]"
            >
              <ActiveIcon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {activeState.label}
                </span>
                {activeState.errorCode && (
                  <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {activeState.errorCode}
                  </span>
                )}
              </div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                {activeState.title}
              </h4>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {activeState.description}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => setVariant('empty')}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none sm:flex-initial"
            >
              {activeState.secondaryLabel}
            </button>
            <button
              type="button"
              onClick={triggerRetry}
              disabled={isRetrying}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none sm:flex-initial"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin motion-reduce:animate-none' : ''}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{isRetrying ? 'Retrying...' : activeState.primaryLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
