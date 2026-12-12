import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isSystemMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  const motion = document.documentElement.dataset.motion;
  if (motion === 'full') return false;
  if (motion === 'reduced') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function ParallaxDepthStageDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].parallaxStage;
  const [progress, setProgress] = useState(0.35);
  const [reducedOverride, setReducedOverride] = useState(false);
  const [motionTick, setMotionTick] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const trigger = () => setMotionTick((t) => t + 1);
    const mo = new MutationObserver(trigger);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mq?.addEventListener?.('change', trigger);
    return () => {
      mo.disconnect();
      mq?.removeEventListener?.('change', trigger);
    };
  }, []);

  const isReduced = reducedOverride || isSystemMotionReduced();

  useEffect(() => {
    if (isReduced) {
      if (sceneRef.current) sceneRef.current.style.transform = 'translate3d(0,0,0) scale(1.04)';
      if (titleRef.current) titleRef.current.style.transform = 'translate3d(0,0,0)';
      if (midRef.current) midRef.current.style.transform = 'translate3d(0,0,0) scale(1.06)';
      if (nearRef.current) nearRef.current.style.transform = 'translate3d(0,0,0) scale(1.08)';
      return;
    }

    const c = progress - 0.5;
    const { x, y } = pointerRef.current;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `translate3d(${(x * 6).toFixed(2)}px, ${(c * 24 + y * 4).toFixed(2)}px, 0) scale(1.08)`;
    }
    if (titleRef.current) {
      titleRef.current.style.transform = `translate3d(${(x * 3).toFixed(2)}px, ${(c * 36).toFixed(2)}px, 0)`;
    }
    if (midRef.current) {
      midRef.current.style.transform = `translate3d(${(x * -12).toFixed(2)}px, ${(c * -42 + y * -7).toFixed(2)}px, 0) scale(1.10)`;
    }
    if (nearRef.current) {
      nearRef.current.style.transform = `translate3d(${(x * -22).toFixed(2)}px, ${(c * -68 + y * -12).toFixed(2)}px, 0) scale(1.12)`;
    }
  }, [progress, isReduced, motionTick]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (isReduced || !stageRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = clamp(((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2, -1, 1);
    const py = clamp(((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2, -1, 1);
    pointerRef.current = { x: px, y: py };

    const c = progress - 0.5;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `translate3d(${(px * 6).toFixed(2)}px, ${(c * 24 + py * 4).toFixed(2)}px, 0) scale(1.08)`;
    }
    if (titleRef.current) {
      titleRef.current.style.transform = `translate3d(${(px * 3).toFixed(2)}px, ${(c * 36).toFixed(2)}px, 0)`;
    }
    if (midRef.current) {
      midRef.current.style.transform = `translate3d(${(px * -12).toFixed(2)}px, ${(c * -42 + py * -7).toFixed(2)}px, 0) scale(1.10)`;
    }
    if (nearRef.current) {
      nearRef.current.style.transform = `translate3d(${(px * -22).toFixed(2)}px, ${(c * -68 + py * -12).toFixed(2)}px, 0) scale(1.12)`;
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
    if (isReduced) return;
    const c = progress - 0.5;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `translate3d(0px, ${(c * 24).toFixed(2)}px, 0) scale(1.08)`;
    }
    if (titleRef.current) {
      titleRef.current.style.transform = `translate3d(0px, ${(c * 36).toFixed(2)}px, 0)`;
    }
    if (midRef.current) {
      midRef.current.style.transform = `translate3d(0px, ${(c * -42).toFixed(2)}px, 0) scale(1.10)`;
    }
    if (nearRef.current) {
      nearRef.current.style.transform = `translate3d(0px, ${(c * -68).toFixed(2)}px, 0) scale(1.12)`;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <label
            htmlFor="parallax-progress-slider"
            className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums"
          >
            {copy.progressLabel}: {progress.toFixed(2)}
          </label>
          <input
            id="parallax-progress-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={progress}
            onChange={(e) => setProgress(Number.parseFloat(e.target.value))}
            className="min-h-11 w-full max-w-xs accent-[var(--brand-primary)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReducedOverride((prev) => !prev)}
            aria-pressed={reducedOverride}
            className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-3.5 font-mono text-xs transition-colors ${
              reducedOverride
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
            }`}
          >
            <Layers className="h-4 w-4" strokeWidth={1.75} />
            <span>{reducedOverride ? copy.reducedOn : copy.reducedOff}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setProgress(0.35);
              setReducedOverride(false);
            }}
            className="inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{copy.resetLabel}</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-64 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#09090B] text-white select-none"
      >
        {/* Layer 1: Scene */}
        <div
          ref={sceneRef}
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-precision-grid opacity-80 transition-transform duration-75"
        />

        {/* Layer 2: Midground geometric planes */}
        <div
          ref={midRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-around transition-transform duration-75"
        >
          <div className="h-32 w-32 rounded-2xl border border-white/15 bg-white/[0.03]" />
          <div className="h-40 w-40 rounded-full border border-[var(--brand-primary)]/35 bg-[var(--brand-primary)]/10" />
        </div>

        {/* Layer 3: Editorial Title */}
        <div
          ref={titleRef}
          className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center transition-transform duration-75"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            {copy.stageEyebrow}
          </span>
          <h3 className="mt-2 font-site-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {copy.stageTitle}
          </h3>
          <p className="mt-2 max-w-md text-xs text-zinc-300 sm:text-sm">
            {copy.stageBody}
          </p>
        </div>

        {/* Layer 4: Near foreground hairline frame */}
        <div
          ref={nearRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 z-40 rounded-lg border border-white/10 transition-transform duration-75"
        />
      </div>
    </div>
  );
}
