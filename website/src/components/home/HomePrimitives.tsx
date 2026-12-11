import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  isValidPreset,
  useThemeState,
  type PresetId,
  type ThemePolarity,
} from '@/lib/theme';

/**
 * Syncs local home studio controls with documentElement attributes updated by LayoutShell.
 */
export function useSyncedTheme() {
  const state = useThemeState();
  const [domTheme, setDomTheme] = useState<ThemePolarity>(state.theme);
  const [domPreset, setDomPreset] = useState<PresetId>(state.preset);

  useEffect(() => {
    setDomTheme(state.theme);
  }, [state.theme]);

  useEffect(() => {
    setDomPreset(state.preset);
  }, [state.preset]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    const syncFromDom = () => {
      const attrTheme = root.getAttribute('data-theme');
      if (attrTheme === 'dark' || attrTheme === 'light') {
        setDomTheme(attrTheme);
      }
      const attrPreset = root.getAttribute('data-preset');
      if (isValidPreset(attrPreset)) {
        setDomPreset(attrPreset);
      }
    };

    syncFromDom();
    const observer = new MutationObserver(syncFromDom);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-preset'],
    });
    return () => observer.disconnect();
  }, []);

  return {
    mounted: state.mounted,
    theme: domTheme,
    preset: domPreset,
    setTheme: (next: ThemePolarity) => {
      setDomTheme(next);
      state.setTheme(next);
    },
    setPreset: (next: PresetId) => {
      setDomPreset(next);
      state.setPreset(next);
    },
  };
}

export function CinematicWordmark({
  wordmark = 'PRECISION',
  className = '',
}: {
  wordmark?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [finePointerCapable, setFinePointerCapable] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (reducedMotion.matches || !finePointer.matches) {
      setFinePointerCapable(false);
      return;
    }
    setFinePointerCapable(true);

    let rafId = 0;
    let isVisible = false;
    let isPageVisible = !document.hidden;
    let isHovering = false;
    let angle = 0;
    let lastDraw = 0;

    const tick = (now: number) => {
      if (!isVisible || !isPageVisible) {
        rafId = 0;
        return;
      }
      if (!isHovering && now - lastDraw >= 40) {
        lastDraw = now;
        angle += 0.028;
        const x = 50 + Math.cos(angle) * 34;
        const y = 50 + Math.sin(angle * 0.7) * 20;
        el.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
        el.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      const shouldRun = isVisible && isPageVisible;
      if (shouldRun && !rafId) {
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

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      const rect = el.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      const y = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
      el.style.setProperty('--spot-x', `${x.toFixed(2)}%`);
      el.style.setProperty('--spot-y', `${y.toFixed(2)}%`);
    };

    const onPointerEnter = () => {
      if (finePointer.matches) isHovering = true;
    };
    const onPointerLeave = () => {
      isHovering = false;
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerenter', onPointerEnter);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerenter', onPointerEnter);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const baseTextClass =
    'select-none font-site-display text-[clamp(2.75rem,9vw,5.25rem)] font-bold leading-[0.9] tracking-[-0.04em] uppercase';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative overflow-hidden py-2 ${className}`}
      style={{ '--spot-x': '50%', '--spot-y': '50%' } as CSSProperties}
    >
      <div className={`${baseTextClass} text-neutral-300/75 dark:text-white/[0.08]`}>
        {wordmark}
      </div>
      <div
        className={`${baseTextClass} pointer-events-none absolute inset-x-0 top-2 bg-clip-text text-transparent`}
        style={{
          backgroundImage: finePointerCapable
            ? 'radial-gradient(24rem circle at var(--spot-x) var(--spot-y), var(--brand-primary, #0069FF), var(--brand-secondary, #10B981) 44%, transparent 74%)'
            : 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
        }}
      >
        {wordmark}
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
