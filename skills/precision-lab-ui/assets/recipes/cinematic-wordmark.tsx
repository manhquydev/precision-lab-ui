/**
 * Precision Lab Recipe: Viewport-Gated 4-Layer Cinematic Wordmark
 * Framework-port notes:
 * - Vue / Svelte / Vanilla: attach an IntersectionObserver to the root element,
 *   toggle the rAF sweep only when `isIntersecting` is true and
 *   `prefers-reduced-motion: reduce` is false, and update `--spot-x` / `--spot-y`.
 */
'use client';

import { useEffect, useRef } from 'react';

interface CinematicWordmarkProps {
  wordmark?: string;
  className?: string;
}

export function CinematicWordmark({
  wordmark = 'PRECISION',
  className = '',
}: CinematicWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (reducedMotion.matches) {
      el.style.setProperty('--spot-x', '50%');
      el.style.setProperty('--spot-y', '50%');
      return;
    }

    let rafId = 0;
    let isVisible = false;
    let isHovering = false;
    let angle = 0;

    const tick = () => {
      if (!isVisible) return;
      if (!isHovering) {
        angle += 0.012;
        const x = 50 + Math.cos(angle) * 34;
        const y = 50 + Math.sin(angle * 0.7) * 20;
        el.style.setProperty('--spot-x', `${x.toFixed(2)}%`);
        el.style.setProperty('--spot-y', `${y.toFixed(2)}%`);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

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
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerenter', onPointerEnter);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const baseTextClass =
    'select-none font-site-display text-[clamp(3.25rem,13vw,11rem)] font-bold leading-[0.88] tracking-[-0.04em] uppercase';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative overflow-hidden py-6 ${className}`}
      style={{ '--spot-x': '50%', '--spot-y': '50%' } as React.CSSProperties}
    >
      <div className={`${baseTextClass} text-neutral-200/70 dark:text-white/[0.04]`}>
        {wordmark}
      </div>

      <div
        className={`${baseTextClass} pointer-events-none absolute inset-x-0 top-6 bg-clip-text text-transparent`}
        style={{
          backgroundImage:
            'radial-gradient(28rem circle at var(--spot-x) var(--spot-y), var(--brand-primary, #0069FF), var(--brand-secondary, #10B981) 42%, transparent 72%)',
        }}
      >
        {wordmark}
      </div>
    </div>
  );
}
