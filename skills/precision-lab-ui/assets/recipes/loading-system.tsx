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
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-white text-neutral-950 dark:bg-[#09090B] dark:text-neutral-50"
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] dark:border-white/10 dark:bg-[#111115]">
        <span
          className="h-5 w-5 rounded-full motion-safe:animate-pulse"
          style={{
            backgroundImage:
              'linear-gradient(135deg, var(--brand-primary, #0069FF), var(--brand-secondary, #10B981))',
          }}
        />
      </div>
      <span className="font-mono text-xs tracking-wider uppercase text-neutral-500 dark:text-neutral-400">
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
        stroke="var(--brand-primary, #0069FF)"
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
      className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 font-mono text-xs text-neutral-600 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300"
    >
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary,#0069FF)] motion-safe:animate-pulse" />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-secondary,#10B981)] motion-safe:animate-pulse [animation-delay:150ms]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary,#0069FF)] motion-safe:animate-pulse [animation-delay:300ms]" />
      </span>
      <span>{label}</span>
    </div>
  );
}

export function ContextualCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[#E4E4E7] bg-white p-5 dark:border-white/10 dark:bg-[#111115]"
    >
      <div className="h-3 w-24 rounded bg-neutral-200/80 motion-safe:animate-pulse dark:bg-white/10" />
      <div className="mt-3 h-7 w-32 rounded bg-neutral-200/80 motion-safe:animate-pulse dark:bg-white/10" />
      <div className="mt-4 h-3 w-full rounded bg-neutral-100 motion-safe:animate-pulse dark:bg-white/5" />
    </div>
  );
}
