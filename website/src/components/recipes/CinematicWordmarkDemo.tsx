import { useEffect, useRef, useState } from 'react';
import { Type } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

export function CinematicWordmarkDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].cinematicWordmark;
  const [wordmark, setWordmark] = useState('PRECISION');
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

  const displayText = wordmark.trim() || 'PRECISION';
  const baseTextClass =
    'select-none font-site-display text-[clamp(2.4rem,9vw,6.5rem)] font-bold leading-[0.9] tracking-[-0.04em] uppercase break-all text-center';
  const spotMask =
    'radial-gradient(ellipse 30% 135% at var(--spot-x, 50%) var(--spot-y, 50%), #000 0%, rgba(0,0,0,0.55) 45%, transparent 78%)';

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
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base md:text-sm font-mono uppercase text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
          />
        </div>
        <p className="text-xs text-[var(--text-muted)]">{copy.presetNote}</p>
      </div>

      {/* 4-Layer Optical Spotlight Monolith Stage */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="bg-precision-grid relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-10 [--rim-ink:rgba(9,9,11,0.42)] sm:py-14 dark:[--rim-ink:rgba(255,255,255,0.78)]"
      >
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

        <div className="relative mx-auto max-w-full">
          {/* Layer 1: Etched outline */}
          <div
            data-wordmark-layer="etched"
            className={`${baseTextClass} text-neutral-300/60 [-webkit-text-stroke:1px_rgba(9,9,11,0.14)] dark:text-white/[0.05] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.14)]`}
          >
            {displayText}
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
              {displayText}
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
              {displayText}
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
            {displayText}
          </div>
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
