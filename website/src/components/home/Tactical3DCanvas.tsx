import { useCallback, useEffect, useRef, type RefObject } from 'react';

export const TELEMETRY_PULSE_EVENT = 'pl:telemetry-pulse';

export type TelemetryPulseTone = 'primary' | 'secondary';

export interface TelemetryPulseDetail {
  source: string;
  tone?: TelemetryPulseTone;
  x?: number;
  y?: number;
  intensity?: number;
  timestamp?: number;
}

export function emitTelemetryPulse(detail: TelemetryPulseDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<TelemetryPulseDetail>(TELEMETRY_PULSE_EVENT, {
      detail: { tone: 'primary', intensity: 1, timestamp: Date.now(), ...detail },
    })
  );
}

export function onTelemetryPulse(
  handler: (detail: TelemetryPulseDetail) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (event: Event) => {
    const customEvent = event as CustomEvent<TelemetryPulseDetail>;
    if (customEvent.detail) handler(customEvent.detail);
  };
  window.addEventListener(TELEMETRY_PULSE_EVENT, listener);
  return () => window.removeEventListener(TELEMETRY_PULSE_EVENT, listener);
}

export interface CanvasFrameState {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  dt: number;
  elapsed: number;
  isDark: boolean;
  isCoarsePointer: boolean;
  isReducedMotion: boolean;
}

export interface UseCanvasLoopOptions {
  maxDpr?: number;
  visibilityThreshold?: number;
  enabled?: boolean;
  onResize?: (width: number, height: number, dpr: number) => void;
  onThemeChange?: () => void;
  onFrame: (state: CanvasFrameState) => void;
}

export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: UseCanvasLoopOptions
): { requestStaticFrame: () => void } {
  const {
    maxDpr = 2,
    visibilityThreshold = 0.05,
    enabled = true,
    onResize,
    onThemeChange,
    onFrame,
  } = options;

  const onFrameRef = useRef(onFrame);
  const onResizeRef = useRef(onResize);
  const onThemeRef = useRef(onThemeChange);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onResizeRef.current = onResize;
    onThemeRef.current = onThemeChange;
  }, [onFrame, onResize, onThemeChange]);

  const staticDrawRef = useRef<(() => void) | null>(null);
  const requestStaticFrame = useCallback(() => {
    staticDrawRef.current?.();
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const coarseMq = window.matchMedia?.('(pointer: coarse)');

    let isReducedMotion = reducedMq?.matches ?? false;
    let isCoarsePointer = coarseMq?.matches ?? false;
    let isDark = document.documentElement.classList.contains('dark');
    let isIntersecting = true;
    let isHidden = document.hidden;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;

    const computeDpr = () => {
      const cap = isCoarsePointer ? Math.min(maxDpr, 1.25) : maxDpr;
      return Math.min(window.devicePixelRatio || 1, Math.max(1, cap));
    };

    const drawStaticFrame = () => {
      if (width <= 0 || height <= 0) return;
      onFrameRef.current({
        ctx,
        width,
        height,
        dpr,
        dt: 0,
        elapsed,
        isDark,
        isCoarsePointer,
        isReducedMotion,
      });
    };
    staticDrawRef.current = drawStaticFrame;

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
    };

    let coarseBurstUntil = 0;

    const tick = (now: number) => {
      rafId = 0;
      if (isReducedMotion || !isIntersecting || isHidden) return;
      if (isCoarsePointer && now > coarseBurstUntil) {
        drawStaticFrame();
        return;
      }
      const rawDt = lastTs === 0 ? 0.016 : (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      elapsed += dt;
      if (width > 0 && height > 0) {
        onFrameRef.current({
          ctx,
          width,
          height,
          dpr,
          dt,
          elapsed,
          isDark,
          isCoarsePointer,
          isReducedMotion,
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      if (isReducedMotion || (isCoarsePointer && performance.now() > coarseBurstUntil)) {
        stopLoop();
        drawStaticFrame();
        return;
      }
      if (isIntersecting && !isHidden) {
        if (rafId === 0) {
          lastTs = 0;
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    const updateSize = () => {
      const host = canvas.parentElement ?? canvas;
      const rect = host.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 300));
      const nextH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 150));
      const nextDpr = computeDpr();
      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      const backingW = Math.min(1280, Math.round(width * dpr));
      const backingH = Math.min(720, Math.round(height * dpr));
      canvas.width = backingW;
      canvas.height = backingH;
      const scaleX = backingW / Math.max(1, width);
      const scaleY = backingH / Math.max(1, height);
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      onResizeRef.current?.(width, height, dpr);
      if (isReducedMotion || isCoarsePointer) drawStaticFrame();
    };

    updateSize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    ro?.observe(canvas.parentElement ?? canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              if (!entry) return;
              isIntersecting = entry.isIntersecting;
              syncPlayback();
            },
            { threshold: visibilityThreshold }
          )
        : null;
    io?.observe(canvas);

    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            isDark = document.documentElement.classList.contains('dark');
            onThemeRef.current?.();
            if (isReducedMotion || !isIntersecting || isHidden) drawStaticFrame();
          })
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-preset', 'data-theme'],
    });

    const onVisibility = () => {
      isHidden = document.hidden;
      syncPlayback();
    };
    const onReduced = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      syncPlayback();
    };
    const onCoarse = (e: MediaQueryListEvent) => {
      isCoarsePointer = e.matches;
      updateSize();
    };

    const onPulseBurst = () => {
      if (isCoarsePointer && !isReducedMotion) {
        coarseBurstUntil = performance.now() + 650;
        syncPlayback();
      }
    };
    const unsubPulse = onTelemetryPulse(onPulseBurst);

    document.addEventListener('visibilitychange', onVisibility);
    reducedMq?.addEventListener?.('change', onReduced);
    coarseMq?.addEventListener?.('change', onCoarse);
    syncPlayback();

    return () => {
      staticDrawRef.current = null;
      stopLoop();
      unsubPulse();
      ro?.disconnect();
      io?.disconnect();
      mo?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMq?.removeEventListener?.('change', onReduced);
      coarseMq?.removeEventListener?.('change', onCoarse);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [canvasRef, enabled, maxDpr, visibilityThreshold]);

  return { requestStaticFrame };
}

function parseColorToRgbTuple(raw: string, fallback: string): string {
  const val = raw.trim();
  const hex = val.startsWith('#') ? val.slice(1) : '';
  if (hex.length === 6) {
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return `${r}, ${g}, ${b}`;
    }
  }
  const rgbMatch = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(val);
  if (rgbMatch) return `${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}`;
  return fallback;
}

const NODE_COUNT = 26;

export function Tactical3DCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef({ primary: '51, 135, 255', secondary: '52, 211, 153' });
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const syncPalette = useCallback(() => {
    if (typeof window === 'undefined') return;
    const cs = getComputedStyle(document.documentElement);
    const isDark = document.documentElement.classList.contains('dark');
    paletteRef.current = {
      primary: parseColorToRgbTuple(
        cs.getPropertyValue('--brand-primary'),
        isDark ? '51, 135, 255' : '0, 105, 255'
      ),
      secondary: parseColorToRgbTuple(
        cs.getPropertyValue('--brand-secondary'),
        isDark ? '52, 211, 153' : '16, 185, 129'
      ),
    };
  }, []);

  const stateRef = useRef<{
    nodeX: Float32Array;
    nodeY: Float32Array;
    nodeZ: Float32Array;
    projX: Float32Array;
    projY: Float32Array;
    projZ: Float32Array;
    edgeA: Uint16Array;
    edgeB: Uint16Array;
    depthOrder: Uint8Array;
    yaw: number;
    pitch: number;
    targetPitch: number;
    pulseBoost: number;
  } | null>(null);

  if (!stateRef.current) {
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodeX = new Float32Array(NODE_COUNT);
    const nodeY = new Float32Array(NODE_COUNT);
    const nodeZ = new Float32Array(NODE_COUNT);
    const depthOrder = new Uint8Array(NODE_COUNT);

    for (let i = 0; i < NODE_COUNT; i++) {
      const shellRadius = i < 16 ? 1.0 : 0.62;
      const idx = i < 16 ? i : i - 16;
      const count = i < 16 ? 16 : 10;
      const y = 1 - (idx / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * (i + 1);
      nodeX[i] = Math.cos(theta) * r * shellRadius;
      nodeY[i] = y * shellRadius;
      nodeZ[i] = Math.sin(theta) * r * shellRadius;
      depthOrder[i] = i;
    }

    const pairsA: number[] = [];
    const pairsB: number[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const d = Math.hypot(nodeX[i] - nodeX[j], nodeY[i] - nodeY[j], nodeZ[i] - nodeZ[j]);
        if (d < 0.96) {
          pairsA.push(i);
          pairsB.push(j);
        }
      }
    }

    stateRef.current = {
      nodeX,
      nodeY,
      nodeZ,
      projX: new Float32Array(NODE_COUNT),
      projY: new Float32Array(NODE_COUNT),
      projZ: new Float32Array(NODE_COUNT),
      edgeA: new Uint16Array(pairsA),
      edgeB: new Uint16Array(pairsB),
      depthOrder,
      yaw: 0.42,
      pitch: 0.24,
      targetPitch: 0.24,
      pulseBoost: 0,
    };
  }

  useEffect(() => {
    syncPalette();
    const unsub = onTelemetryPulse((detail) => {
      if (stateRef.current) {
        stateRef.current.pulseBoost = Math.min(1.5, detail.intensity ?? 1);
      }
    });

    if (typeof window === 'undefined') return unsub;
    const coarseMq = window.matchMedia?.('(pointer: coarse)');
    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (coarseMq?.matches || reducedMq?.matches) return unsub;

    const handlePointerMove = (event: PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        pointerRef.current.active = false;
        if (stateRef.current) stateRef.current.targetPitch = 0.24;
        return;
      }
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointerRef.current = { x, y, active: true };
      const ny = rect.height > 0 ? (y / rect.height - 0.5) * 0.45 : 0;
      if (stateRef.current) {
        stateRef.current.targetPitch = 0.24 + ny;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [syncPalette]);

  useCanvasLoop(canvasRef, {
    onThemeChange: syncPalette,
    onFrame: ({ ctx, width, height, dpr, dt, isDark, isCoarsePointer, isReducedMotion }) => {
      const s = stateRef.current;
      if (!s) return;

      const scaleX = ctx.canvas.width / Math.max(1, width);
      const scaleY = ctx.canvas.height / Math.max(1, height);
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!isReducedMotion) {
        s.yaw += dt * (0.16 + s.pulseBoost * 0.35);
        s.pitch += (s.targetPitch - s.pitch) * Math.min(1, dt * 4);
        s.pulseBoost = s.pulseBoost > 0.01 ? s.pulseBoost * Math.exp(-2.8 * dt) : 0;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusPx = Math.min(width, height) * 0.38;
      const fov = radiusPx * 2.6;
      const cosY = Math.cos(s.yaw);
      const sinY = Math.sin(s.yaw);
      const cosX = Math.cos(s.pitch);
      const sinX = Math.sin(s.pitch);

      for (let i = 0; i < NODE_COUNT; i++) {
        const x1 = s.nodeX[i] * cosY - s.nodeZ[i] * sinY;
        const z1 = s.nodeX[i] * sinY + s.nodeZ[i] * cosY;
        const y2 = s.nodeY[i] * cosX - z1 * sinX;
        const z2 = s.nodeY[i] * sinX + z1 * cosX;
        const scale = fov / (fov + z2 * radiusPx + radiusPx * 0.6);
        s.projX[i] = cx + x1 * radiusPx * scale;
        s.projY[i] = cy + y2 * radiusPx * scale;
        s.projZ[i] = z2;
      }

      const { primary, secondary } = paletteRef.current;
      const edgeAlpha = (isDark ? 0.22 : 0.14) + s.pulseBoost * 0.14;
      ctx.strokeStyle = `rgba(${primary}, ${edgeAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < s.edgeA.length; i++) {
        const a = s.edgeA[i];
        const b = s.edgeB[i];
        ctx.moveTo(s.projX[a], s.projY[a]);
        ctx.lineTo(s.projX[b], s.projY[b]);
      }
      ctx.stroke();

      // Desktop pointer tether to nearest lattice node
      if (!isCoarsePointer && !isReducedMotion && pointerRef.current.active) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        let nearestIdx = 0;
        let nearestDistSq = Infinity;
        for (let i = 0; i < NODE_COUNT; i++) {
          const dx = s.projX[i] - px;
          const dy = s.projY[i] - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < nearestDistSq) {
            nearestDistSq = distSq;
            nearestIdx = i;
          }
        }
        if (nearestDistSq < radiusPx * radiusPx * 1.4) {
          ctx.strokeStyle = `rgba(${secondary}, ${isDark ? 0.32 : 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(s.projX[nearestIdx], s.projY[nearestIdx]);
          ctx.stroke();
        }
      }

      for (let i = 1; i < NODE_COUNT; i++) {
        const key = s.depthOrder[i];
        const keyZ = s.projZ[key];
        let j = i - 1;
        while (j >= 0 && s.projZ[s.depthOrder[j]] < keyZ) {
          s.depthOrder[j + 1] = s.depthOrder[j];
          j--;
        }
        s.depthOrder[j + 1] = key;
      }

      for (let i = 0; i < NODE_COUNT; i++) {
        const idx = s.depthOrder[i];
        const depthAlpha = Math.max(
          0.24,
          Math.min(0.95, 0.68 - s.projZ[idx] * 0.35 + s.pulseBoost * 0.15)
        );
        const rgb = idx >= 16 ? secondary : primary;
        ctx.fillStyle = `rgba(${rgb}, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.projX[idx], s.projY[idx], idx >= 16 ? 2.8 : 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
