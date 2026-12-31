import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { PARALLAX_URLS } from './parallax-assets';
import {
  PARALLAX_COPY,
  type CameraPreset,
  type DepthIntensity,
  type ParallaxLayerId,
} from './parallax-copy';

export type { CameraPreset, DepthIntensity, ParallaxLayerId };

export interface Parallax25DStageProps {
  variant?: 'showcase' | 'recipe';
  defaultPreset?: CameraPreset;
  defaultIntensity?: DepthIntensity;
  className?: string;
}

interface LayerSpec {
  id: ParallaxLayerId;
  code: 'L1' | 'L2' | 'L3' | 'L4';
  src: string;
  z: number;
}

const FOCAL_LENGTH = 1400;
const HERO_LOCK_Z = 960;
const LOOP_DURATION_MS = 9000;

const LAYERS: readonly LayerSpec[] = [
  { id: 'l1', code: 'L1', src: PARALLAX_URLS.l1, z: 2400 },
  { id: 'l2', code: 'L2', src: PARALLAX_URLS.l2, z: 1500 },
  { id: 'l3', code: 'L3', src: PARALLAX_URLS.l3, z: HERO_LOCK_Z },
  { id: 'l4', code: 'L4', src: PARALLAX_URLS.l4, z: 600 },
] as const;

const PRESET_ORDER: readonly CameraPreset[] = [
  'figure8_loop',
  'dolly_zoom',
  'push_in',
  'pull_out',
  'pan_drift',
  'aerial_roll',
] as const;

const INTENSITY_ORDER: readonly DepthIntensity[] = ['low', 'medium', 'high'] as const;

const INTENSITY_CONFIG: Record<
  DepthIntensity,
  { baseZoom: number; blurPx: number; amp: number }
> = {
  low: { baseZoom: 1.1, blurPx: 0.6, amp: 0.65 },
  medium: { baseZoom: 1.14, blurPx: 1.0, amp: 1.0 },
  high: { baseZoom: 1.22, blurPx: 1.5, amp: 1.35 },
};

interface CameraPose {
  camX: number;
  camY: number;
  camZ: number;
  yawDeg: number;
  pitchDeg: number;
  rollDeg: number;
  zoomFactor: number;
  extraSafeZoom: number;
}

function evaluateCameraPose(
  preset: CameraPreset,
  progress: number,
  amp: number,
): CameraPose {
  const t = ((progress % 1) + 1) % 1;
  const theta = t * Math.PI * 2;
  const smoothWave = 0.5 - 0.5 * Math.cos(theta);

  switch (preset) {
    case 'figure8_loop': {
      return {
        camX: Math.sin(theta) * 34 * amp,
        camY: Math.sin(theta * 2) * 14 * amp,
        camZ: Math.cos(theta) * 65 * amp,
        yawDeg: -Math.sin(theta) * 1.4 * amp,
        pitchDeg: Math.sin(theta * 2) * 0.7 * amp,
        rollDeg: Math.sin(theta) * 0.45 * amp,
        zoomFactor: 1,
        extraSafeZoom: 1,
      };
    }
    case 'dolly_zoom': {
      // Hitchcock Vertigo: dolly backward along Z while compensating telephoto zoom
      // so the hero lock plane (Z=960) stays constant size and L1 (Z=2400) expands.
      const camZ = -195 * amp * smoothWave;
      const zoomFactor = (HERO_LOCK_Z - camZ) / HERO_LOCK_Z;
      return {
        camX: Math.sin(theta) * 8 * amp,
        camY: 0,
        camZ,
        yawDeg: -Math.sin(theta) * 0.4 * amp,
        pitchDeg: 0,
        rollDeg: 0,
        zoomFactor,
        extraSafeZoom: 1,
      };
    }
    case 'push_in': {
      const camZ = 185 * amp * smoothWave;
      return {
        camX: 0,
        camY: -6 * amp * smoothWave,
        camZ,
        yawDeg: 0,
        pitchDeg: 0.5 * amp * smoothWave,
        rollDeg: 0,
        zoomFactor: 1,
        extraSafeZoom: 1,
      };
    }
    case 'pull_out': {
      const camZ = -165 * amp * smoothWave;
      return {
        camX: 0,
        camY: 5 * amp * smoothWave,
        camZ,
        yawDeg: 0,
        pitchDeg: -0.4 * amp * smoothWave,
        rollDeg: 0,
        zoomFactor: 1,
        extraSafeZoom: 1.04,
      };
    }
    case 'pan_drift': {
      const pan = Math.sin(theta);
      return {
        camX: pan * 44 * amp,
        camY: Math.cos(theta) * 7 * amp,
        camZ: Math.cos(theta) * 35 * amp,
        yawDeg: -pan * 2.2 * amp,
        pitchDeg: 0,
        rollDeg: 0,
        zoomFactor: 1,
        extraSafeZoom: 1.03,
      };
    }
    case 'aerial_roll': {
      const bank = Math.sin(theta);
      return {
        camX: bank * 26 * amp,
        camY: Math.sin(theta * 2) * 10 * amp,
        camZ: Math.sin(theta) * 55 * amp,
        yawDeg: -bank * 1.1 * amp,
        pitchDeg: Math.cos(theta) * 0.9 * amp,
        rollDeg: bank * 3.8 * amp,
        zoomFactor: 1,
        extraSafeZoom: 1.12,
      };
    }
  }
}

function readSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const datasetMotion = document.documentElement.dataset.motion;
  if (datasetMotion === 'reduced') return true;
  if (datasetMotion === 'full') return false;
  if (typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setTextNode(el: HTMLElement | null, value: string): void {
  if (!el) return;
  const first = el.firstChild;
  if (first && first.nodeType === 3) {
    first.nodeValue = value;
  } else {
    el.textContent = value;
  }
}

export function Parallax25DStage({
  variant = 'showcase',
  defaultPreset = 'dolly_zoom',
  defaultIntensity = 'medium',
  className = '',
}: Parallax25DStageProps) {
  const { locale } = useI18n();
  const copy = PARALLAX_COPY[locale];
  const scrubberId = useId();
  const titleId = useId();

  const [preset, setPreset] = useState<CameraPreset>(defaultPreset);
  const [intensity, setIntensity] = useState<DepthIntensity>(defaultIntensity);
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [manualReduced, setManualReduced] = useState<boolean>(false);
  const [systemReduced, setSystemReduced] = useState<boolean>(false);
  const [canHover, setCanHover] = useState<boolean>(false);
  const [visibleLayers, setVisibleLayers] = useState<Record<ParallaxLayerId, boolean>>({
    l1: true,
    l2: true,
    l3: true,
    l4: true,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(progress);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastFrameRef = useRef<number | null>(null);
  const isInViewRef = useRef<boolean>(true);
  const layerElsRef = useRef<Partial<Record<ParallaxLayerId, HTMLDivElement | null>>>({});
  const zoomReadoutRef = useRef<HTMLElement>(null);
  const offsetReadoutRef = useRef<HTMLElement>(null);
  const pctReadoutRef = useRef<HTMLSpanElement>(null);
  const scrubberReadoutRef = useRef<HTMLSpanElement>(null);
  const scrubberInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Monitor system prefers-reduced-motion, document.documentElement.dataset.motion, and (hover: hover)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hasMatchMedia = typeof window.matchMedia === 'function';
    const reducedMq = hasMatchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const hoverMq = hasMatchMedia ? window.matchMedia('(hover: hover)') : null;

    const syncMotion = () => {
      setSystemReduced(readSystemReducedMotion());
    };
    const syncHover = () => {
      setCanHover(Boolean(hoverMq?.matches));
    };

    syncMotion();
    syncHover();

    const observer = new MutationObserver(syncMotion);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    reducedMq?.addEventListener('change', syncMotion);
    hoverMq?.addEventListener('change', syncHover);

    return () => {
      observer.disconnect();
      reducedMq?.removeEventListener('change', syncMotion);
      hoverMq?.removeEventListener('change', syncHover);
    };
  }, []);

  const effectiveReduced = manualReduced || systemReduced;
  const config = INTENSITY_CONFIG[intensity];

  const applyFrameToDom = useCallback(
    (nextProgress: number, px: number, py: number) => {
      const pose = effectiveReduced
        ? evaluateCameraPose(preset, nextProgress, 0)
        : evaluateCameraPose(preset, nextProgress, config.amp);
      const pointerAmp = canHover && !effectiveReduced ? 18 * config.amp : 0;
      const pointerX = px * pointerAmp;
      const pointerY = py * pointerAmp * 0.7;

      for (const layer of LAYERS) {
        const el = layerElsRef.current[layer.id];
        if (!el) continue;
        if (effectiveReduced) {
          el.style.transform = `scale(${config.baseZoom})`;
          continue;
        }
        const dist = Math.max(120, layer.z - pose.camZ);
        const perspScale = layer.z / dist;
        const parallaxGain = FOCAL_LENGTH / dist;
        const translateX = -(pose.camX + pointerX) * parallaxGain * 0.48;
        const translateY = -(pose.camY + pointerY) * parallaxGain * 0.42;
        const scale = Math.max(
          1.01,
          config.baseZoom * pose.extraSafeZoom * pose.zoomFactor * perspScale,
        );
        el.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0px) rotateX(${pose.pitchDeg.toFixed(2)}deg) rotateY(${pose.yawDeg.toFixed(2)}deg) rotateZ(${pose.rollDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      setTextNode(
        zoomReadoutRef.current,
        `${(config.baseZoom * pose.zoomFactor * pose.extraSafeZoom).toFixed(2)}x`,
      );
      setTextNode(
        offsetReadoutRef.current,
        `${pose.camZ >= 0 ? '+' : ''}${Math.round(pose.camZ)}`,
      );
      setTextNode(pctReadoutRef.current, `${Math.round(nextProgress * 100)}%`);
      setTextNode(scrubberReadoutRef.current, nextProgress.toFixed(2));
      if (scrubberInputRef.current) {
        scrubberInputRef.current.value = nextProgress.toFixed(2);
      }
    },
    [canHover, config.amp, config.baseZoom, effectiveReduced, preset],
  );

  // Sync DOM immediately whenever camera parameters, intensity, or reduced-motion change
  useEffect(() => {
    applyFrameToDom(progressRef.current, pointerRef.current.x, pointerRef.current.y);
  }, [applyFrameToDom, progress]);

  // Pause rAF loop when scrolled offscreen or tab is backgrounded
  useEffect(() => {
    if (typeof window === 'undefined' || !isPlaying || effectiveReduced) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    let isTabVisible = typeof document === 'undefined' ? true : !document.hidden;

    const startLoop = () => {
      if (rafId || !isInViewRef.current || !isTabVisible) return;
      lastFrameRef.current = null;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameRef.current = null;
    };

    const tick = (now: number) => {
      if (!isInViewRef.current || !isTabVisible) {
        stopLoop();
        return;
      }
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      const next = (progressRef.current + delta / LOOP_DURATION_MS) % 1;
      progressRef.current = next;
      applyFrameToDom(next, pointerRef.current.x, pointerRef.current.y);

      rafId = window.requestAnimationFrame(tick);
    };

    const stageEl = stageRef.current;
    const io =
      stageEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              isInViewRef.current = visible;
              if (visible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;

    if (io && stageEl) {
      io.observe(stageEl);
    }

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [applyFrameToDom, isPlaying, effectiveReduced]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!canHover || effectiveReduced || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerRef.current = { x: nx, y: ny };
      if (!isPlaying) {
        applyFrameToDom(progressRef.current, nx, ny);
      }
    },
    [applyFrameToDom, canHover, effectiveReduced, isPlaying],
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current = { x: 0, y: 0 };
    if (!isPlaying) {
      applyFrameToDom(progressRef.current, 0, 0);
    }
  }, [applyFrameToDom, isPlaying]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (prev) {
        setProgress(progressRef.current);
      }
      return !prev;
    });
  }, []);

  const handleReset = useCallback(() => {
    setPreset(defaultPreset);
    setIntensity(defaultIntensity);
    setProgress(0);
    progressRef.current = 0;
    pointerRef.current = { x: 0, y: 0 };
    setManualReduced(false);
    setIsPlaying(true);
    setVisibleLayers({ l1: true, l2: true, l3: true, l4: true });
  }, [defaultPreset, defaultIntensity]);

  const toggleLayer = useCallback((id: ParallaxLayerId) => {
    setVisibleLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const activePose = useMemo(
    () =>
      effectiveReduced
        ? evaluateCameraPose(preset, progress, 0)
        : evaluateCameraPose(preset, progress, config.amp),
    [preset, progress, config.amp, effectiveReduced],
  );

  const pointerAmp = canHover && !effectiveReduced ? 18 * config.amp : 0;
  const pointerX = pointerRef.current.x * pointerAmp;
  const pointerY = pointerRef.current.y * pointerAmp * 0.7;

  const isCompact = variant === 'recipe';

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] ${isCompact ? 'p-4 md:p-5' : 'p-5 md:p-7'} ${className}`}
    >
      {/* Header & Telemetry Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-muted)] text-[var(--brand-primary)]"
          >
            <Camera className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <h3
              id={titleId}
              className="font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] md:text-base"
            >
              {copy.presets[preset].label}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {copy.presets[preset].caption}
            </p>
          </div>
        </div>

        <dl className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1">
            <dt className="uppercase tracking-wider">{copy.telemetry.focalLabel}</dt>
            <dd className="text-[var(--text-primary)]">{FOCAL_LENGTH}px</dd>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1">
            <dt className="uppercase tracking-wider">{copy.telemetry.zoomLabel}</dt>
            <dd ref={zoomReadoutRef} className="text-[var(--text-primary)]">
              {`${(config.baseZoom * activePose.zoomFactor * activePose.extraSafeZoom).toFixed(2)}x`}
            </dd>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1">
            <dt className="uppercase tracking-wider">{copy.telemetry.offsetLabel}</dt>
            <dd ref={offsetReadoutRef} className="text-[var(--text-primary)]">
              {`${activePose.camZ >= 0 ? '+' : ''}${Math.round(activePose.camZ)}`}
            </dd>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1">
            <dt className="uppercase tracking-wider">{copy.telemetry.modeLabel}</dt>
            <dd
              className={
                effectiveReduced
                  ? 'text-[var(--text-muted)]'
                  : 'text-[var(--brand-secondary)]'
              }
            >
              {effectiveReduced ? copy.telemetry.modeReduced : copy.telemetry.modeFull}
            </dd>
          </div>
        </dl>
      </div>

      {/* 2.5D Optical Viewport */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`relative w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] ${isCompact ? 'aspect-[16/9]' : 'aspect-[16/9] min-h-[260px] md:min-h-[380px]'}`}
        style={{ perspective: `${FOCAL_LENGTH}px` }}
      >
        {LAYERS.map((layer) => {
          const isVisible = visibleLayers[layer.id];
          const dist = Math.max(120, layer.z - activePose.camZ);
          const perspScale = layer.z / dist;
          const parallaxGain = FOCAL_LENGTH / dist;

          const translateX = -(activePose.camX + pointerX) * parallaxGain * 0.48;
          const translateY = -(activePose.camY + pointerY) * parallaxGain * 0.42;
          const rawScale =
            config.baseZoom *
            activePose.extraSafeZoom *
            activePose.zoomFactor *
            perspScale;
          const scale = Math.max(1.01, rawScale);

          const blurFilter =
            layer.id === 'l1' ? `blur(${config.blurPx}px)` : 'none';

          const transform = effectiveReduced
            ? `scale(${config.baseZoom})`
            : `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0px) rotateX(${activePose.pitchDeg.toFixed(2)}deg) rotateY(${activePose.yawDeg.toFixed(2)}deg) rotateZ(${activePose.rollDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

          return (
            <div
              key={layer.id}
              ref={(el) => {
                layerElsRef.current[layer.id] = el;
              }}
              data-layer={layer.code}
              data-layer-z={layer.z}
              aria-hidden={!isVisible}
              className="pointer-events-none absolute inset-0 origin-center transition-opacity duration-300 will-change-transform"
              style={{
                opacity: isVisible ? 1 : 0,
                transform,
              }}
            >
              <img
                src={layer.src}
                alt={`${layer.code} ${copy.layers[layer.id].name} — ${copy.layers[layer.id].role}`}
                decoding="async"
                draggable={false}
                className="h-full w-full select-none object-cover"
                style={blurFilter !== 'none' ? { filter: blurFilter } : undefined}
              />
            </div>
          );
        })}

        {/* Subtle bottom-left depth readout overlay */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/80 px-2.5 py-1 font-mono text-[11px] tabular-nums text-[var(--text-primary)] backdrop-blur-sm">
          <Layers className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
          <span ref={pctReadoutRef}>{`${Math.round(progress * 100)}%`}</span>
          <span className="text-[var(--text-muted)]">|</span>
          <span>Z={HERO_LOCK_Z}</span>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="mt-4 space-y-4">
        {/* Camera Preset Selector */}
        <div>
          <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {copy.controls.cameraLabel}
          </p>
          <div
            role="group"
            aria-label={copy.controls.cameraLabel}
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
          >
            {PRESET_ORDER.map((key) => {
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-camera-preset={key}
                  aria-pressed={active}
                  onClick={() => setPreset(key)}
                  className={`min-h-11 min-w-11 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {copy.presets[key].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Transport + Intensity + Reduced Motion Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Play/Pause + Scrubber + Reset */}
          <div className="flex flex-1 flex-wrap items-center gap-2 sm:flex-nowrap">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-pressed={isPlaying && !effectiveReduced}
              aria-label={
                isPlaying && !effectiveReduced
                  ? copy.controls.pauseLabel
                  : copy.controls.playLabel
              }
              disabled={effectiveReduced}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPlaying && !effectiveReduced ? (
                <Pause className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Play className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span className="hidden sm:inline">
                {isPlaying && !effectiveReduced
                  ? copy.controls.pauseLabel
                  : copy.controls.playLabel}
              </span>
            </button>

            <div className="flex min-w-[180px] flex-1 flex-col gap-1">
              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                <label htmlFor={scrubberId}>{copy.controls.progressLabel}</label>
                <span ref={scrubberReadoutRef} className="text-[var(--text-primary)]">
                  {progress.toFixed(2)}
                </span>
              </div>
              <input
                ref={scrubberInputRef}
                id={scrubberId}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={Number(progress.toFixed(2))}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (isPlaying) {
                    setIsPlaying(false);
                  }
                  progressRef.current = next;
                  setProgress(next);
                  applyFrameToDom(next, pointerRef.current.x, pointerRef.current.y);
                }}
                className="min-h-11 w-full cursor-pointer accent-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              />
            </div>

            <button
              type="button"
              onClick={handleReset}
              aria-label={copy.controls.resetLabel}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">{copy.controls.resetLabel}</span>
            </button>
          </div>

          {/* Depth Intensity + Reduced Motion Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={copy.controls.depthLabel}
              className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5"
            >
              {INTENSITY_ORDER.map((tier) => {
                const active = intensity === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setIntensity(tier)}
                    className={`min-h-11 min-w-11 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                      active
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {copy.intensity[tier]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={effectiveReduced}
              disabled={systemReduced}
              onClick={() => setManualReduced((prev) => !prev)}
              className={`inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-70 ${
                effectiveReduced
                  ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)]/12 text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>
                {effectiveReduced
                  ? copy.controls.reducedOn
                  : copy.controls.reducedOff}
              </span>
            </button>
          </div>
        </div>

        {/* Exploded 4-Layer Inspector */}
        <div className="border-t border-[var(--border-hairline)] pt-3">
          <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {copy.controls.inspectorTitle}
          </p>
          <div
            role="group"
            aria-label={copy.controls.layersLabel}
            className="grid grid-cols-2 gap-2 md:grid-cols-4"
          >
            {LAYERS.map((layer) => {
              const active = visibleLayers[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLayer(layer.id)}
                  className={`flex min-h-11 min-w-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                    active
                      ? 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-muted)]/50 text-[var(--text-muted)] opacity-65'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
                        {layer.code}
                      </span>
                      <span className="truncate text-xs font-medium">
                        {copy.layers[layer.id].name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                      Z={layer.z}
                    </span>
                  </div>
                  {active ? (
                    <Eye className="h-4 w-4 shrink-0 text-[var(--brand-secondary)]" strokeWidth={1.75} />
                  ) : (
                    <EyeOff className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
