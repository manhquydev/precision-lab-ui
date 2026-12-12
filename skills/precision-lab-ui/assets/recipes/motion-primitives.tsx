/**
 * Precision Lab Recipe: Tactile Motion Primitives
 * Includes: SpotlightGrid, Tilt3DCard, Tilt3DLayer, BorderBeamCard,
 *           MagneticButton, CopyMorphButton
 * Framework-port notes:
 * - SpotlightGrid caches getBoundingClientRect() via ResizeObserver and sets
 *   `--mx` / `--my` on pointermove using a single rAF for neighbor-bleeding 1px borders.
 * - Hover lift uses individual CSS `translate: 0 -2px` so it never clobbers
 *   Tilt3DCard's `transform: perspective(1000px) rotateX(...) rotateY(...)`.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

function isMotionReduced(reducedMq: MediaQueryList): boolean {
  const pref = document.documentElement.dataset.motion;
  if (pref === 'full') return false;
  if (pref === 'reduced') return true;
  return reducedMq.matches;
}

export function SpotlightGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motionAllowed = canHover.matches && !isMotionReduced(reduced);

    let rect = el.getBoundingClientRect();
    let rafId = 0;

    const updateRect = () => {
      rect = el.getBoundingClientRect();
    };
    const ro = new ResizeObserver(updateRect);
    ro.observe(el);
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect, { passive: true });

    const onPointerMove = (event: PointerEvent) => {
      if (!motionAllowed) return;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        el.dataset.spotlightActive = 'true';
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
      });
    };

    const onPointerLeave = () => {
      el.dataset.spotlightActive = 'false';
    };

    const syncMotion = () => {
      motionAllowed = canHover.matches && !isMotionReduced(reduced);
      if (!motionAllowed) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        el.dataset.spotlightActive = 'false';
      }
    };

    const mo = new MutationObserver(syncMotion);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    canHover.addEventListener('change', syncMotion);
    reduced.addEventListener('change', syncMotion);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      ro.disconnect();
      mo.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
      canHover.removeEventListener('change', syncMotion);
      reduced.removeEventListener('change', syncMotion);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div ref={gridRef} className={`relative ${className}`}>
      {children}
    </div>
  );
}

export function Tilt3DLayer({
  children,
  depth = 'sm',
  className = '',
}: {
  children: ReactNode;
  depth?: 'sm' | 'md';
  className?: string;
}) {
  const depthClass = depth === 'md' ? 'tilt-3d-layer-md' : 'tilt-3d-layer-sm';
  return <div className={`${depthClass} ${className}`}>{children}</div>;
}

export function Tilt3DCard({
  children,
  className = '',
  maxDeg = 5,
  withGlare = true,
  withSpotlightBorder = false,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
  withGlare?: boolean;
  withSpotlightBorder?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motionAllowed = canHover.matches && !isMotionReduced(reduced);

    const onMove = (event: PointerEvent) => {
      if (!motionAllowed) return;
      const rect = el.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / Math.max(rect.width, 1);
      const relY = (event.clientY - rect.top) / Math.max(rect.height, 1);
      const px = relX - 0.5;
      const py = relY - 0.5;
      el.dataset.tilting = 'true';
      el.style.setProperty('--tilt-x', `${(-py * maxDeg * 2).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(px * maxDeg * 2).toFixed(2)}deg`);
      if (withGlare) {
        el.style.setProperty('--glare-x', `${(relX * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-y', `${(relY * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-opacity', '1');
      }
    };

    const onLeave = () => {
      delete el.dataset.tilting;
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
      if (withGlare) {
        el.style.setProperty('--glare-opacity', '0');
      }
    };

    const syncMotion = () => {
      motionAllowed = canHover.matches && !isMotionReduced(reduced);
      if (!motionAllowed) onLeave();
    };

    const mo = new MutationObserver(syncMotion);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    canHover.addEventListener('change', syncMotion);
    reduced.addEventListener('change', syncMotion);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      mo.disconnect();
      canHover.removeEventListener('change', syncMotion);
      reduced.removeEventListener('change', syncMotion);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxDeg, withGlare]);

  return (
    <div
      ref={cardRef}
      className={`tilt-3d-root lab-card ${withSpotlightBorder ? 'spotlight-border' : ''} rounded-xl border border-[#E4E4E7] bg-white dark:border-white/10 dark:bg-[#111115] ${className}`}
    >
      {withGlare && <div aria-hidden="true" className="tilt-3d-glare" />}
      {children}
    </div>
  );
}

export function BorderBeamCard({
  children,
  active = false,
  className = '',
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <div
      data-active={active ? 'true' : undefined}
      className={`border-beam-card rounded-xl border border-[#E4E4E7] bg-white dark:border-white/10 dark:bg-[#111115] ${className}`}
    >
      {children}
    </div>
  );
}

export function MagneticButton({
  children,
  onClick,
  className = '',
  maxOffset = 4,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  maxOffset?: number;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motionAllowed = canHover.matches && !isMotionReduced(reduced);

    const onMove = (event: PointerEvent) => {
      if (!motionAllowed) return;
      const rect = el.getBoundingClientRect();
      const dx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * maxOffset * 2;
      const dy = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * maxOffset * 2;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    };
    const onLeave = () => {
      el.style.translate = '0px 0px';
    };

    const syncMotion = () => {
      motionAllowed = canHover.matches && !isMotionReduced(reduced);
      if (!motionAllowed) onLeave();
    };

    const mo = new MutationObserver(syncMotion);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    canHover.addEventListener('change', syncMotion);
    reduced.addEventListener('change', syncMotion);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      mo.disconnect();
      canHover.removeEventListener('change', syncMotion);
      reduced.removeEventListener('change', syncMotion);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxOffset]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-[translate] duration-200 [transition-timing-function:var(--ease-spring-bounce,ease-out)] ${className}`}
    >
      {children}
    </button>
  );
}

export function CopyMorphButton({
  value,
  label = 'Copy',
}: {
  value: string;
  label?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied'>('idle');
  const [tick, setTick] = useState(0);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setStatus('copied');
    setTick((n) => n + 1);
    window.setTimeout(() => setStatus('idle'), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-xs font-mono text-neutral-700 transition-colors hover:border-neutral-300 dark:border-white/10 dark:text-neutral-200 dark:hover:border-white/20"
    >
      {status === 'copied' ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{status === 'copied' ? 'Copied' : label}</span>
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? `Copied to clipboard${tick % 2 === 0 ? '\u00A0' : ''}` : ''}
      </span>
    </button>
  );
}
