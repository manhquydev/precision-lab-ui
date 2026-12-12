import { useEffect, useRef, useState } from 'react';
import { Type } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

export function CinematicWordmarkDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].cinematicWordmark;
  const [wordmark, setWordmark] = useState('PRECISION');
  const [finePointerCapable, setFinePointerCapable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const displayText = wordmark.trim() || 'PRECISION';
  const baseTextClass =
    'select-none font-site-display text-[clamp(2.5rem,9vw,6.5rem)] font-bold leading-[0.9] tracking-[-0.04em] uppercase break-all text-center';

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full max-w-sm space-y-1.5">
          <label
            htmlFor="cinematic-wordmark-input"
            className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
          >
            <Type className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{copy.inputLabel}</span>
          </label>
          <input
            id="cinematic-wordmark-input"
            type="text"
            maxLength={24}
            value={wordmark}
            onChange={(e) => setWordmark(e.target.value)}
            placeholder={copy.inputPlaceholder}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base md:text-sm font-mono uppercase text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)]"
          />
        </div>
        <p className="text-xs text-[var(--text-muted)]">{copy.presetNote}</p>
      </div>

      {/* 4-Layer Optical Spotlight Stage */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="bg-precision-grid relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-10 sm:py-14"
        style={{ '--spot-x': '50%', '--spot-y': '50%' } as React.CSSProperties}
      >
        <div className="relative mx-auto max-w-full">
          {/* Layer 1: Base structural ink */}
          <div className={`${baseTextClass} text-neutral-300/60 dark:text-white/[0.06]`}>
            {displayText}
          </div>

          {/* Layer 2: Dim ambient brand wash */}
          <div
            className={`${baseTextClass} pointer-events-none absolute inset-0 bg-clip-text text-transparent opacity-35`}
            style={{
              backgroundImage:
                'radial-gradient(42rem circle at 50% 50%, var(--brand-primary), transparent 72%)',
            }}
          >
            {displayText}
          </div>

          {/* Layer 3: Optical torchlight following pointer / rAF sweep (desktop) or static gradient (mobile) */}
          <div
            className={`${baseTextClass} pointer-events-none absolute inset-0 bg-clip-text text-transparent`}
            style={{
              backgroundImage: finePointerCapable
                ? 'radial-gradient(22rem circle at var(--spot-x) var(--spot-y), var(--brand-primary), var(--brand-secondary) 45%, transparent 74%)'
                : 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
            }}
          >
            {displayText}
          </div>

          {/* Layer 4: Specular edge highlight (fine pointer only) */}
          {finePointerCapable && (
            <div
              className={`${baseTextClass} pointer-events-none absolute inset-0 bg-clip-text text-transparent opacity-80`}
              style={{
                backgroundImage:
                  'radial-gradient(9rem circle at var(--spot-x) var(--spot-y), rgba(255, 255, 255, 0.72), transparent 70%)',
              }}
            >
              {displayText}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {copy.layerBadges.map((badge) => (
          <span
            key={badge}
            className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)]"
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
