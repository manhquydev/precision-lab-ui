import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Activity, Cpu, Zap } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

const TELEMETRY_PULSE_EVENT = 'pl:telemetry-pulse';
const NODE_COUNT = 26;

interface TelemetryPulseDetail {
  source: string;
  tone?: 'primary' | 'secondary';
  intensity?: number;
  timestamp?: number;
}

function emitTelemetryPulse(detail: TelemetryPulseDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<TelemetryPulseDetail>(TELEMETRY_PULSE_EVENT, {
      detail: { tone: 'primary', intensity: 1, timestamp: Date.now(), ...detail },
    })
  );
}

interface CanvasFrameState {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  dt: number;
  isDark: boolean;
  isReducedMotion: boolean;
}

function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: {
    onThemeChange?: () => void;
    onFrame: (state: CanvasFrameState) => void;
  }
) {
  const onFrameRef = useRef(options.onFrame);
  const onThemeRef = useRef(options.onThemeChange);

  useEffect(() => {
    onFrameRef.current = options.onFrame;
    onThemeRef.current = options.onThemeChange;
  }, [options.onFrame, options.onThemeChange]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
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

    const computeDpr = () => {
      const cap = isCoarsePointer ? 1.25 : 2;
      return Math.min(window.devicePixelRatio || 1, cap);
    };

    const drawStaticFrame = () => {
      if (width <= 0 || height <= 0) return;
      onFrameRef.current({ ctx, width, height, dpr, dt: 0, isDark, isReducedMotion });
    };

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
      if (width > 0 && height > 0) {
        onFrameRef.current({ ctx, width, height, dpr, dt, isDark, isReducedMotion });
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
      const nextH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 220));
      const nextDpr = computeDpr();
      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      const backingW = Math.min(1280, Math.round(width * dpr));
      const backingH = Math.min(720, Math.round(height * dpr));
      canvas.width = backingW;
      canvas.height = backingH;
      ctx.setTransform(backingW / Math.max(1, width), 0, 0, backingH / Math.max(1, height), 0, 0);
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
            { threshold: 0.05 }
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
    window.addEventListener(TELEMETRY_PULSE_EVENT, onPulseBurst);

    document.addEventListener('visibilitychange', onVisibility);
    reducedMq?.addEventListener?.('change', onReduced);
    coarseMq?.addEventListener?.('change', onCoarse);
    syncPlayback();

    return () => {
      stopLoop();
      window.removeEventListener(TELEMETRY_PULSE_EVENT, onPulseBurst);
      ro?.disconnect();
      io?.disconnect();
      mo?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMq?.removeEventListener?.('change', onReduced);
      coarseMq?.removeEventListener?.('change', onCoarse);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [canvasRef]);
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

export function Tactical3DCanvasDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].tactical3d;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef({ primary: '51, 135, 255', secondary: '52, 211, 153' });
  const [pulseCount, setPulseCount] = useState(0);
  const [lastTone, setLastTone] = useState<'primary' | 'secondary'>('primary');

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
    pulseBoost: number;
    pulseTone: 'primary' | 'secondary';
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
      pulseBoost: 0,
      pulseTone: 'primary',
    };
  }

  useEffect(() => {
    syncPalette();
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<TelemetryPulseDetail>).detail;
      if (detail && stateRef.current) {
        stateRef.current.pulseBoost = Math.min(1.5, detail.intensity ?? 1);
        stateRef.current.pulseTone = detail.tone ?? 'primary';
      }
    };
    window.addEventListener(TELEMETRY_PULSE_EVENT, handler);
    return () => window.removeEventListener(TELEMETRY_PULSE_EVENT, handler);
  }, [syncPalette]);

  useCanvasLoop(canvasRef, {
    onThemeChange: syncPalette,
    onFrame: ({ ctx, width, height, dpr, dt, isDark, isReducedMotion }) => {
      const s = stateRef.current;
      if (!s) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!isReducedMotion) {
        s.yaw += dt * (0.18 + s.pulseBoost * 0.45);
        s.pulseBoost = s.pulseBoost > 0.01 ? s.pulseBoost * Math.exp(-2.8 * dt) : 0;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusPx = Math.min(width, height) * 0.36;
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
      const activeRgb = s.pulseTone === 'secondary' && s.pulseBoost > 0.05 ? secondary : primary;

      ctx.strokeStyle = `rgba(${activeRgb}, ${(isDark ? 0.26 : 0.18) + s.pulseBoost * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < s.edgeA.length; i++) {
        const a = s.edgeA[i];
        const b = s.edgeB[i];
        ctx.moveTo(s.projX[a], s.projY[a]);
        ctx.lineTo(s.projX[b], s.projY[b]);
      }
      ctx.stroke();

      if (s.pulseBoost > 0.05) {
        ctx.strokeStyle = `rgba(${activeRgb}, ${(s.pulseBoost * 0.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, radiusPx * (1.05 + (1.5 - s.pulseBoost) * 0.22), 0, Math.PI * 2);
        ctx.stroke();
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
        const depthAlpha = Math.max(0.28, Math.min(0.95, 0.72 - s.projZ[idx] * 0.35));
        const rgb = idx >= 16 ? secondary : primary;
        ctx.fillStyle = `rgba(${rgb}, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.projX[idx], s.projY[idx], idx >= 16 ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  const triggerPulse = (tone: 'primary' | 'secondary', intensity: number) => {
    setLastTone(tone);
    setPulseCount((c) => c + 1);
    emitTelemetryPulse({ source: 'recipes-demo', tone, intensity });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => triggerPulse('primary', 1.25)}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] hover:opacity-95"
          >
            <Zap className="h-4 w-4" strokeWidth={1.75} />
            <span>{copy.pulsePrimary}</span>
          </button>
          <button
            type="button"
            onClick={() => triggerPulse('secondary', 1.4)}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
          >
            <Activity className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <span>{copy.pulseSecondary}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-muted)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5" strokeWidth={1.75} />
            {copy.nodesLabel}
          </span>
          <span>
            {copy.pulsesLabel}: {pulseCount} ({lastTone})
          </span>
        </div>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] bg-precision-grid">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)]/90 px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)]">
          {copy.runtimeNote}
        </div>
      </div>
    </div>
  );
}
