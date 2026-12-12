/**
 * Precision Lab Recipe: Compositor-Only 3-Tier Loading System
 * Includes: BrandLogoSplash, BrandSpinner, AiThinkingLoader, ContextualCardSkeleton
 * Framework-port notes:
 * - All animations use compositor-only properties (`transform`, `opacity`) and
 *   respect `prefers-reduced-motion: reduce`.
 */
'use client';

export function BrandLogoSplash({
  label = 'Loading workspace',
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="brand-logo-splash"
      data-state="loading"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[var(--surface-canvas)] text-[var(--text-primary)]"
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

export function BrandSpinner({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      data-slot="brand-spinner"
      data-state="loading"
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
      data-slot="ai-thinking-loader"
      data-state="loading"
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)]"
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

export function ContextualCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-slot="contextual-card-skeleton"
      data-state="loading"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
    >
      <div className="h-3 w-24 rounded bg-[var(--surface-muted)] motion-safe:animate-pulse" />
      <div className="mt-3 h-7 w-32 rounded bg-[var(--surface-muted)] motion-safe:animate-pulse" />
      <div className="mt-4 h-3 w-full rounded bg-[var(--surface-muted)] motion-safe:animate-pulse" />
    </div>
  );
}
