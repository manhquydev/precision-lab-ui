import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTheme } from '@/lib/theme';

/**
 * Exposes the shared RootComponent ThemeContext so Hero Studio, Header <select>,
 * and Command Palette always reflect the exact same theme and preset.
 */
export function useSyncedTheme() {
  return useTheme();
}

export function CinematicWordmark({
  wordmark = 'PRECISION',
  variant = 'hero',
  className = '',
}: {
  wordmark?: string;
  variant?: 'hero' | 'monolith';
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    const computeReduced = () => {
      const motionAttr = document.documentElement.dataset.motion;
      if (motionAttr === 'full') return false;
      if (motionAttr === 'reduced') return true;
      return reducedMotion.matches;
    };

    let isReduced = computeReduced();
    let isCoarse = !finePointer.matches;
    let rafId = 0;
    let isVisible = false;
    let isPageVisible = !document.hidden;
    let isHovering = false;
    let angle = 0;
    let lastTick = 0;
    let lastDraw = 0;
    let curX = 50;
    let curY = 50;
    let targetX = 50;
    let targetY = 50;

    if (isReduced) {
      el.style.setProperty('--spot-x', '50%');
      el.style.setProperty('--spot-y', '50%');
    }

    const tick = (now: number) => {
      if (!isVisible || !isPageVisible || isReduced) {
        rafId = 0;
        lastTick = 0;
        return;
      }
      const minInterval = isCoarse ? 50 : 0;
      if (now - lastDraw >= minInterval) {
        const dt = lastTick === 0 ? 0.016 : Math.min((now - lastTick) / 1000, 0.08);
        lastTick = now;
        lastDraw = now;

        if (!isHovering) {
          angle += dt * ((Math.PI * 2) / 9);
          targetX = 50 + Math.cos(angle) * 36;
          targetY = 50 + Math.sin(angle * 0.7) * 22;
        }

        const damp = isCoarse ? 1 : Math.min(1, dt * 10);
        curX += (targetX - curX) * damp;
        curY += (targetY - curY) * damp;
        el.style.setProperty('--spot-x', `${curX.toFixed(2)}%`);
        el.style.setProperty('--spot-y', `${curY.toFixed(2)}%`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      isReduced = computeReduced();
      if (isReduced) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        el.style.setProperty('--spot-x', '50%');
        el.style.setProperty('--spot-y', '50%');
        return;
      }
      const shouldRun = isVisible && isPageVisible;
      if (shouldRun && !rafId) {
        lastTick = 0;
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    const mo = new MutationObserver(() => {
      syncLoop();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches || isReduced) return;
      const rect = el.getBoundingClientRect();
      targetX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100));
      targetY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100));
    };

    const onPointerEnter = () => {
      if (finePointer.matches && !isReduced) isHovering = true;
    };
    const onPointerLeave = () => {
      isHovering = false;
    };
    const onFineChange = (e: MediaQueryListEvent) => {
      isCoarse = !e.matches;
    };
    const onReducedChange = () => {
      syncLoop();
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerenter', onPointerEnter);
    el.addEventListener('pointerleave', onPointerLeave);
    finePointer.addEventListener?.('change', onFineChange);
    reducedMotion.addEventListener?.('change', onReducedChange);

    return () => {
      observer.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerenter', onPointerEnter);
      el.removeEventListener('pointerleave', onPointerLeave);
      finePointer.removeEventListener?.('change', onFineChange);
      reducedMotion.removeEventListener?.('change', onReducedChange);
    };
  }, []);

  const sizeClass =
    variant === 'monolith'
      ? 'whitespace-nowrap text-[clamp(2.2rem,9.2vw,8.5rem)] text-center'
      : 'text-[clamp(2.75rem,9vw,5.25rem)]';
  const baseTextClass = `select-none font-site-display ${sizeClass} font-bold leading-[0.9] tracking-[-0.04em] uppercase`;
  const spotMask =
    'radial-gradient(ellipse 30% 135% at var(--spot-x, 50%) var(--spot-y, 50%), #000 0%, rgba(0,0,0,0.55) 45%, transparent 78%)';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-wordmark-variant={variant}
      className={`relative overflow-hidden py-3 [--rim-ink:rgba(9,9,11,0.42)] dark:[--rim-ink:rgba(255,255,255,0.78)] ${className}`}
    >
      {variant === 'monolith' && (
        <>
          {/* Top travelling hairline laser beam */}
          <div
            data-wordmark-layer="beam"
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{
              backgroundImage:
                'radial-gradient(14rem circle at var(--spot-x, 50%) 0%, var(--brand-primary, #0069FF), var(--brand-secondary, #10B981) 48%, transparent 80%)',
            }}
          />
          {/* Top ambient spotlight cone wash */}
          <div
            data-wordmark-layer="cone"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(24rem 8rem at var(--spot-x, 50%) 0%, rgb(var(--spot-rgb, 0 105 255) / 0.16), transparent 72%)',
            }}
          />
        </>
      )}

      <div className="relative">
        {/* Layer 1: Etched outline */}
        <div
          data-wordmark-layer="etched"
          className={`${baseTextClass} text-neutral-300/60 [-webkit-text-stroke:1px_rgba(9,9,11,0.14)] dark:text-zinc-300/[0.12] dark:[-webkit-text-stroke:1px_rgba(228,228,231,0.28)]`}
        >
          {wordmark}
        </div>

        {/* Layer 2: Desktop-only soft bloom (outer mask wrapper decoupled from bg-clip-text) */}
        <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            WebkitMaskImage: spotMask,
            maskImage: spotMask,
          }}
        >
          <div
            data-wordmark-layer="bloom"
            className={`${baseTextClass} hidden bg-clip-text text-transparent opacity-45 blur-md md:block`}
            style={{
              backgroundImage: 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
            }}
          >
            {wordmark}
          </div>
        </div>

        {/* Layer 3: Crisp brand-gradient spotlight fill (outer mask wrapper decoupled from bg-clip-text) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            WebkitMaskImage: spotMask,
            maskImage: spotMask,
          }}
        >
          <div
            data-wordmark-layer="fill"
            className={`${baseTextClass} bg-clip-text text-transparent`}
            style={{
              backgroundImage: 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
            }}
          >
            {wordmark}
          </div>
        </div>

        {/* Layer 4: Specular rim stroke */}
        <div
          data-wordmark-layer="rim"
          className={`${baseTextClass} pointer-events-none absolute inset-0 bg-clip-text text-transparent opacity-80`}
          style={{
            backgroundImage:
              'radial-gradient(9rem circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--rim-ink), transparent 70%)',
          }}
        >
          {wordmark}
        </div>
      </div>
    </div>
  );
}

export function CopyMorphButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  className = '',
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied'>('idle');
  const [tick, setTick] = useState(0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
      setTick((n) => n + 1);
      window.setTimeout(() => setStatus('idle'), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-mono text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] ${className}`}
    >
      {status === 'copied' ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{status === 'copied' ? copiedLabel : label}</span>
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? `Copied to clipboard${tick % 2 === 0 ? '\u00A0' : ''}` : ''}
      </span>
    </button>
  );
}

export function SectionHeader({
  index,
  title,
  subtitle,
  action,
}: {
  index: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--brand-primary)]">
            {index}
          </span>
          <h2 className="font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {title}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
          {subtitle}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
