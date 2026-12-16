/**
 * Precision Lab Recipe: 2.5D Multi-Layer Parallax Depth Stage
 * Includes: ParallaxDepthStage
 * Framework-port notes:
 * - Drives 3 depth layers (`scene`, `mid`, `near`) via scroll progress + subtle
 *   `(hover: hover)` pointer shift using compositor-only `translate3d(...) scale(...)`.
 * - Supports `?p=<0..1>` and `?reducedMotion=1` query overrides for deterministic
 *   visual QA, plus graceful fallback when any layer asset fails to load.
 */
'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

type LayerKey = 'scene' | 'mid' | 'near';

export interface ParallaxDepthStageProps {
  eyebrow?: string;
  title: string;
  description: string;
  layers?: Partial<Record<LayerKey, string>>;
  actions?: ReactNode;
  className?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function readQaOverrides(): { forcedProgress: number | null; forcedReduced: boolean } {
  if (typeof window === 'undefined') {
    return { forcedProgress: null, forcedReduced: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawP = params.get('p');
  const parsed = rawP !== null && rawP.trim() !== '' ? Number.parseFloat(rawP) : Number.NaN;
  const forcedProgress = Number.isFinite(parsed) ? clamp(parsed, 0, 1) : null;
  const rm = params.get('reducedMotion');
  return { forcedProgress, forcedReduced: rm === '1' || rm === 'true' };
}

export function ParallaxDepthStage({
  eyebrow = 'SYSTEMS ARCHITECTURE',
  title,
  description,
  layers,
  actions,
  className = '',
}: ParallaxDepthStageProps) {
  const [failedLayers, setFailedLayers] = useState<Record<LayerKey, boolean>>({
    scene: !layers?.scene,
    mid: !layers?.mid,
    near: !layers?.near,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    progress: 0,
    pointerX: 0,
    pointerY: 0,
    pointerEnabled: false,
    reducedMotion: false,
    forcedProgress: null as number | null,
  });
  const rafRef = useRef(0);

  const applyTransforms = useCallback(() => {
    const { progress, pointerX, pointerY, reducedMotion } = stateRef.current;
    if (sectionRef.current) {
      sectionRef.current.dataset.progress = progress.toFixed(3);
      sectionRef.current.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
    }

    if (reducedMotion) {
      if (sceneRef.current) sceneRef.current.style.transform = 'translate3d(0,0,0) scale(1.06)';
      if (titleRef.current) titleRef.current.style.transform = 'translate3d(0,0,0)';
      if (midRef.current) midRef.current.style.transform = 'translate3d(0,0,0) scale(1.08)';
      if (nearRef.current) nearRef.current.style.transform = 'translate3d(0,0,0) scale(1.10)';
      return;
    }

    const c = progress - 0.5;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `translate3d(${(pointerX * 6).toFixed(2)}px, ${(c * 24 + pointerY * 4).toFixed(2)}px, 0) scale(1.08)`;
    }
    if (titleRef.current) {
      titleRef.current.style.transform = `translate3d(${(pointerX * 3).toFixed(2)}px, ${(c * 48).toFixed(2)}px, 0)`;
    }
    if (midRef.current) {
      midRef.current.style.transform = `translate3d(${(pointerX * -12).toFixed(2)}px, ${(c * -42 + pointerY * -7).toFixed(2)}px, 0) scale(1.10)`;
    }
    if (nearRef.current) {
      nearRef.current.style.transform = `translate3d(${(pointerX * -22).toFixed(2)}px, ${(c * -80 + pointerY * -12).toFixed(2)}px, 0) scale(1.12)`;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const { forcedProgress, forcedReduced } = readQaOverrides();
    stateRef.current.forcedProgress = forcedProgress;

    const hoverMq = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    const updateProgress = () => {
      if (stateRef.current.forcedProgress !== null) {
        stateRef.current.progress = stateRef.current.forcedProgress;
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + (window.innerHeight || 1) * 0.35;
      stateRef.current.progress = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
    };

    let inViewport = true;
    const io =
      typeof IntersectionObserver !== 'undefined' && sectionRef.current
        ? new IntersectionObserver((entries) => {
            inViewport = entries.some((entry) => entry.isIntersecting);
            if (!inViewport && rafRef.current) {
              cancelAnimationFrame(rafRef.current);
              rafRef.current = 0;
            }
          })
        : null;
    if (sectionRef.current) io?.observe(sectionRef.current);

    const onVisibilityChange = () => {
      if (document.hidden && rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const schedule = () => {
      if (!inViewport || document.hidden || rafRef.current !== 0) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        updateProgress();
        applyTransforms();
      });
    };

    const syncCapabilities = () => {
      const motionPref = document.documentElement.dataset.motion;
      const reduced =
        forcedReduced ||
        (motionPref === 'full' ? false : motionPref === 'reduced' ? true : Boolean(reducedMq?.matches));
      stateRef.current.reducedMotion = reduced;
      stateRef.current.pointerEnabled = Boolean(hoverMq?.matches) && !reduced;
      if (reduced || !stateRef.current.pointerEnabled) {
        stateRef.current.pointerX = 0;
        stateRef.current.pointerY = 0;
      }
      updateProgress();
      applyTransforms();
    };

    const motionObserver = new MutationObserver(syncCapabilities);
    motionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    syncCapabilities();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    hoverMq?.addEventListener?.('change', syncCapabilities);
    reducedMq?.addEventListener?.('change', syncCapabilities);

    return () => {
      io?.disconnect();
      motionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      hoverMq?.removeEventListener?.('change', syncCapabilities);
      reducedMq?.removeEventListener?.('change', syncCapabilities);
    };
  }, [applyTransforms]);

  const scheduleTransformSync = () => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        applyTransforms();
      });
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!stateRef.current.pointerEnabled || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    stateRef.current.pointerX = clamp(((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2, -1, 1);
    stateRef.current.pointerY = clamp(((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2, -1, 1);
    scheduleTransformSync();
  };

  const handlePointerLeave = () => {
    stateRef.current.pointerX = 0;
    stateRef.current.pointerY = 0;
    if (stateRef.current.reducedMotion) return;
    scheduleTransformSync();
  };

  const markFailed = (key: LayerKey) =>
    setFailedLayers((prev) => ({ ...prev, [key]: true }));

  return (
    <section
      ref={sectionRef}
      data-slot="parallax-depth-stage"
      onPointerMove={onPointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative min-h-[72dvh] overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] ${className}`}
    >
      <div
        ref={sceneRef}
        aria-hidden="true"
        data-slot="parallax-layer-scene"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {layers?.scene && !failedLayers.scene ? (
          <img src={layers.scene} alt="" onError={() => markFailed('scene')} className="h-full w-full object-cover opacity-55" />
        ) : (
          <div className="bg-precision-grid h-full w-full opacity-80" />
        )}
      </div>

      <div
        ref={midRef}
        aria-hidden="true"
        data-slot="parallax-layer-mid"
        className="pointer-events-none absolute inset-0 z-10"
      >
        {layers?.mid && !failedLayers.mid && (
          <img src={layers.mid} alt="" onError={() => markFailed('mid')} className="h-full w-full object-cover opacity-40" />
        )}
      </div>

      <div
        ref={nearRef}
        aria-hidden="true"
        data-slot="parallax-layer-near"
        className="pointer-events-none absolute inset-0 z-20"
      >
        {layers?.near && !failedLayers.near && (
          <img src={layers.near} alt="" onError={() => markFailed('near')} className="h-full w-full object-cover opacity-30" />
        )}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, transparent, color-mix(in srgb, var(--surface-canvas) 50%, transparent), var(--surface-canvas))',
        }}
      />

      <div
        ref={titleRef}
        data-slot="parallax-content"
        className="relative z-40 mx-auto flex min-h-[72dvh] max-w-5xl flex-col justify-end px-6 py-16"
      >
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--brand-primary)]">
          {eyebrow}
        </span>
        <h1 className="font-site-display mt-3 max-w-3xl text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
        {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </section>
  );
}
