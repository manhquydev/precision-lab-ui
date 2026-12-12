import { useState } from 'react';
import { Activity, Layers } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

export function BrandLogoSplash({ label = 'Loading workspace' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-[var(--text-primary)]"
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <span
          className="h-5 w-5 rounded-full motion-safe:animate-pulse"
          style={{
            backgroundImage:
              'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
          }}
        />
      </div>
      <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </span>
    </div>
  );
}

export function BrandTopProgress({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading progress"
      aria-busy="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent"
    >
      <div
        className="pl-progress-indeterminate h-full w-1/3"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
        }}
      />
    </div>
  );
}

export function BrandSpinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="motion-safe:animate-spin"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="var(--brand-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AiThinkingLoader({ label = 'Processing' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
    >
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)] motion-safe:animate-pulse" />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-secondary)] motion-safe:animate-pulse [animation-delay:150ms]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)] motion-safe:animate-pulse [animation-delay:300ms]" />
      </span>
      <span>{label}</span>
    </div>
  );
}

export function ContextualSkeletons() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5"
    >
      <div className="h-3 w-28 rounded bg-neutral-200/80 motion-safe:animate-pulse dark:bg-white/10" />
      <div className="mt-3 h-7 w-24 rounded bg-neutral-200/80 motion-safe:animate-pulse dark:bg-white/10" />
      <div className="mt-3 h-3 w-full rounded bg-neutral-100 motion-safe:animate-pulse dark:bg-white/5" />
    </div>
  );
}

export function LoadingSystemDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].loadingSystem;
  const [topProgressActive, setTopProgressActive] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);

  return (
    <div className="space-y-5">
      <BrandTopProgress active={topProgressActive} />

      <p className="font-mono text-xs text-[var(--text-muted)]">
        {copy.compositorNote}
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Tier 1: BrandLogoSplash */}
        <div className="space-y-2">
          <span className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {copy.splashTitle}
          </span>
          <BrandLogoSplash label={copy.splashLabel} />
        </div>

        {/* Tier 2: BrandTopProgress + BrandSpinner + AiThinkingLoader */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
          <div className="space-y-2">
            <span className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.topProgressLabel}
            </span>
            <button
              type="button"
              onClick={() => setTopProgressActive((prev) => !prev)}
              aria-pressed={topProgressActive}
              className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                topProgressActive
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <Activity className="h-4 w-4" strokeWidth={1.75} />
              <span>{topProgressActive ? copy.topProgressOn : copy.topProgressOff}</span>
            </button>
          </div>

          <div className="grid gap-4 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block font-mono text-xs text-[var(--text-muted)]">
                {copy.spinnerLabel}
              </span>
              <div className="flex items-center gap-3">
                <BrandSpinner size={22} />
                <BrandSpinner size={16} />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block font-mono text-xs text-[var(--text-muted)]">
                {copy.aiThinkingLabel}
              </span>
              <AiThinkingLoader label={copy.aiThinkingText} />
            </div>
          </div>
        </div>
      </div>

      {/* Tier 3: ContextualSkeletons */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {copy.skeletonTitle}
          </span>
          <button
            type="button"
            onClick={() => setShowSkeleton((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <Layers className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {showSkeleton ? copy.toggleSkeletonLoaded : copy.toggleSkeletonLoading}
            </span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {showSkeleton ? (
            <>
              <ContextualSkeletons />
              <ContextualSkeletons />
            </>
          ) : (
            <>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.loadedCardTitle}
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {copy.loadedCardMetric}
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {copy.loadedCardBody}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.loadedCardTitle}
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  14.2 ms
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {copy.loadedCardBody}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
