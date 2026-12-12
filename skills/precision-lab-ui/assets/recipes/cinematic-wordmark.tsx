/**
 * Precision Lab Recipe: Viewport-Gated 4-Layer Cinematic Wordmark
 * Framework-port notes:
 * - Vue / Svelte / Vanilla: attach an IntersectionObserver to the root element,
 *   toggle the rAF sweep only when `isIntersecting` is true and
 *   `prefers-reduced-motion: reduce` is false, and update `--spot-x` / `--spot-y`.
 * - Layer 2 soft bloom (`blur-[18px]`) is desktop-only (`hidden md:block`); coarse/mobile
 *   runs a throttled ~20fps ambient sweep with zero mobile blur.
 */
'use client';

import { useEffect, useRef } from 'react';

interface CinematicWordmarkProps {
  wordmark?: string;
  variant?: 'monolith' | 'inline';
  className?: string;
}

export function CinematicWordmark({
  wordmark = 'PRECISION LAB',
  variant = 'monolith',
  className = '',
}: CinematicWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    const isReducedMotion = () => {
      const motion = document.documentElement.dataset.motion;
      if (motion === 'full') return false;
      if (motion === 'reduced') return true;
      return reducedMotion.matches;
    };

    let rafId = 0;
    let isVisible = false;
    let isPageVisible = !document.hidden;
    let isHovering = false;
    let lastDraw = 0;
    let currentX = 50;
    let currentY = 50;
    let pointerX = 50;
    let pointerY = 50;

    if (isReducedMotion()) {
      el.style.setProperty('--spot-x', '50%');
      el.style.setProperty('--spot-y', '50%');
    }

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible || !isPageVisible || isReducedMotion()) return;

      const isFine = finePointer.matches;
      const minInterval = isFine ? 0 : 50; // uncapped desktop damped rAF, ~20fps iOS-safe coarse sweep
      if (minInterval > 0 && lastDraw !== 0 && now - lastDraw < minInterval) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;

      const phase = ((now % 9000) / 9000) * Math.PI * 2;
      const ambientX = 50 + Math.cos(phase) * 34;
      const ambientY = 50 + Math.sin(phase * 0.7) * 20;

      const targetX = isFine && isHovering ? pointerX : ambientX;
      const targetY = isFine && isHovering ? pointerY : ambientY;

      if (isFine) {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
      } else {
        currentX = ambientX;
        currentY = ambientY;
      }

      el.style.setProperty('--spot-x', `${currentX.toFixed(2)}%`);
      el.style.setProperty('--spot-y', `${currentY.toFixed(2)}%`);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      const reduced = isReducedMotion();
      if (reduced) {
        el.style.setProperty('--spot-x', '50%');
        el.style.setProperty('--spot-y', '50%');
      }
      const shouldRun = isVisible && isPageVisible && !reduced;
      if (shouldRun && !rafId) {
        lastDraw = 0;
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = Boolean(entry?.isIntersecting);
              syncLoop();
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(el);

    const motionObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(syncLoop)
        : null;
    motionObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      syncLoop();
    };
    const onReducedChange = () => {
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotion.addEventListener?.('change', onReducedChange);

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      const rect = el.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      pointerY = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    };

    const onPointerEnter = () => {
      if (finePointer.matches) isHovering = true;
    };
    const onPointerLeave = () => {
      isHovering = false;
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerenter', onPointerEnter, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      observer?.disconnect();
      motionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotion.removeEventListener?.('change', onReducedChange);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerenter', onPointerEnter);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const baseTextClass =
    'select-none font-site-display text-[clamp(3.25rem,13vw,11rem)] font-bold leading-[0.88] tracking-[-0.04em] uppercase';

  const spotlightMask =
    'radial-gradient(ellipse 30% 135% at var(--spot-x, 50%) var(--spot-y, 50%), #000 0%, rgba(0,0,0,0.45) 40%, transparent 68%)';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative overflow-hidden py-6 ${className}`}
    >
      {variant === 'monolith' && (
        <>
          {/* Top travelling 1.5px hairline laser beam */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
            style={{
              backgroundImage:
                'linear-gradient(90deg, transparent calc(var(--spot-x, 50%) - 18%), var(--brand-primary, #0069FF) calc(var(--spot-x, 50%) - 4%), var(--brand-secondary, #10B981) calc(var(--spot-x, 50%) + 4%), transparent calc(var(--spot-x, 50%) + 18%))',
            }}
          />

          {/* Top ambient spotlight cone wash */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(36rem circle at var(--spot-x, 50%) 0%, rgb(var(--spot-rgb, 0 105 255) / 0.14), transparent 68%)',
            }}
          />
        </>
      )}

      <div className="relative">
        {/* Layer 1: Etched outline base */}
        <div
          className={`${baseTextClass} text-transparent [-webkit-text-stroke:1px_rgba(15,23,42,0.16)] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.12)]`}
        >
          {wordmark}
        </div>

        {/* Layer 2: Desktop-only soft bloom (mask on outer wrapper, bg-clip-text on inner span) */}
        <div
          className="pointer-events-none absolute inset-0 hidden select-none opacity-55 blur-[18px] md:block"
          style={{
            WebkitMaskImage: spotlightMask,
            maskImage: spotlightMask,
          }}
        >
          <span
            className={`block ${baseTextClass} bg-clip-text text-transparent`}
            style={{
              backgroundImage: 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
            }}
          >
            {wordmark}
          </span>
        </div>

        {/* Layer 3: Crisp masked brand gradient fill (mask on outer wrapper, bg-clip-text on inner span) */}
        <div
          className="pointer-events-none absolute inset-0 select-none"
          style={{
            WebkitMaskImage: spotlightMask,
            maskImage: spotlightMask,
          }}
        >
          <span
            className={`block ${baseTextClass} bg-clip-text text-transparent`}
            style={{
              backgroundImage: 'var(--brand-gradient, linear-gradient(135deg, #0069FF, #10B981))',
            }}
          >
            {wordmark}
          </span>
        </div>

        {/* Layer 4: Brand-tinted specular rim stroke */}
        <div
          className="pointer-events-none absolute inset-0 select-none"
          style={{
            WebkitMaskImage: spotlightMask,
            maskImage: spotlightMask,
          }}
        >
          <span
            className={`block ${baseTextClass} text-transparent [-webkit-text-stroke:1px_rgb(var(--spot-rgb,0_105_255)/0.55)] dark:[-webkit-text-stroke:1px_rgb(var(--spot-rgb,51_135_255)/0.7)]`}
          >
            {wordmark}
          </span>
        </div>
      </div>
    </div>
  );
}
