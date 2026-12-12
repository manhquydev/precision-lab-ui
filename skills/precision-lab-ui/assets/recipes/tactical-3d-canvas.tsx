/**
 * Precision Lab Recipe: Zero-WebGL 3D Fibonacci Perspective Lattice + Canvas Loop
 * Includes: useCanvasLoop, emitTelemetryPulse, onTelemetryPulse, Tactical3DCanvas
 * Framework-port notes:
 * - Zero Three.js/WebGL: projects a 26-node Fibonacci dual-shell sphere in Float32Array
 *   buffers with insertion-sorted depth order, dual 3D orbital equatorial rings,
 *   7 travelling data packets, expanding double-ring sonar waves, and top-3 pointer tethers.
 * - `useCanvasLoop` gates rAF via IntersectionObserver, document.hidden, and
 *   prefers-reduced-motion; runs a throttled 30fps loop on `(pointer: coarse)`
 *   with strict backing cap (<= 640x400, < 1 MB VRAM; desktop <= 1280x720).
 * - Reads `--brand-primary` and `--brand-secondary` from computed styles and
 *   re-syncs via MutationObserver on `.dark` or `[data-preset]` changes.
 */
'use client';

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

function isDarkTheme(): boolean {
  const root = document.documentElement;
  return root.classList.contains('dark') || root.dataset.theme === 'dark';
}

function resolveReducedMotion(reducedMq?: MediaQueryList): boolean {
  const motion = document.documentElement.dataset.motion;
  if (motion === 'full') return false;
  if (motion === 'reduced') return true;
  return reducedMq?.matches ?? false;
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

    let isReducedMotion = resolveReducedMotion(reducedMq);
    let isCoarsePointer = coarseMq?.matches ?? false;
    let isDark = isDarkTheme();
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

    const tick = (now: number) => {
      rafId = 0;
      if (isReducedMotion || !isIntersecting || isHidden) return;
      if (isCoarsePointer && lastTs !== 0 && now - lastTs < 32) {
        rafId = requestAnimationFrame(tick);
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
      if (isReducedMotion) {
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
      const maxBackingW = isCoarsePointer ? 640 : 1280;
      const maxBackingH = isCoarsePointer ? 400 : 720;
      const backingW = Math.min(maxBackingW, Math.round(nextW * nextDpr));
      const backingH = Math.min(maxBackingH, Math.round(nextH * nextDpr));
      if (
        nextW === width &&
        nextH === height &&
        nextDpr === dpr &&
        canvas.width === backingW &&
        canvas.height === backingH
      ) {
        return;
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = backingW;
      canvas.height = backingH;
      ctx.setTransform(backingW / Math.max(1, width), 0, 0, backingH / Math.max(1, height), 0, 0);
      onResizeRef.current?.(width, height, dpr);
      if (isReducedMotion) drawStaticFrame();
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
            isDark = isDarkTheme();
            const nextReduced = resolveReducedMotion(reducedMq);
            if (nextReduced !== isReducedMotion) {
              isReducedMotion = nextReduced;
              syncPlayback();
            }
            onThemeRef.current?.();
            if (isReducedMotion || !isIntersecting || isHidden) drawStaticFrame();
          })
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-preset', 'data-theme', 'data-motion'],
    });

    const onVisibility = () => {
      isHidden = document.hidden;
      syncPlayback();
    };
    const onReduced = () => {
      isReducedMotion = resolveReducedMotion(reducedMq);
      syncPlayback();
    };
    const onCoarse = (e: MediaQueryListEvent) => {
      isCoarsePointer = e.matches;
      updateSize();
    };

    document.addEventListener('visibilitychange', onVisibility);
    reducedMq?.addEventListener?.('change', onReduced);
    coarseMq?.addEventListener?.('change', onCoarse);
    syncPlayback();

    return () => {
      staticDrawRef.current = null;
      stopLoop();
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
  if (!val) return fallback;
  const hex = val.startsWith('#') ? val.slice(1) : '';
  if (hex.length === 3 || hex.length === 4) {
    const r = Number.parseInt(hex[0] + hex[0], 16);
    const g = Number.parseInt(hex[1] + hex[1], 16);
    const b = Number.parseInt(hex[2] + hex[2], 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return `${r}, ${g}, ${b}`;
    }
  }
  if (hex.length === 6 || hex.length === 8) {
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return `${r}, ${g}, ${b}`;
    }
  }
  const rgbMatch = /rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)/i.exec(val);
  if (rgbMatch) {
    return `${Math.round(Number(rgbMatch[1]))}, ${Math.round(Number(rgbMatch[2]))}, ${Math.round(Number(rgbMatch[3]))}`;
  }
  const tupleMatch = /^(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})$/.exec(val);
  if (tupleMatch) {
    return `${tupleMatch[1]}, ${tupleMatch[2]}, ${tupleMatch[3]}`;
  }
  return fallback;
}

const NODE_COUNT = 26;
const PACKET_COUNT = 7;
const RING_SEGMENTS = 40;
const MAX_SONARS = 4;

interface SonarWave {
  active: boolean;
  nx: number;
  ny: number;
  age: number;
  maxAge: number;
  tone: TelemetryPulseTone;
}

export function Tactical3DCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef({ primary: '51, 135, 255', secondary: '52, 211, 153' });

  const syncPalette = useCallback(() => {
    if (typeof window === 'undefined') return;
    const cs = getComputedStyle(document.documentElement);
    const isDark = isDarkTheme();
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
    packetEdge: Uint16Array;
    packetT: Float32Array;
    packetSpeed: Float32Array;
    sonars: SonarWave[];
    sonarCursor: number;
    pointerActive: boolean;
    pointerNx: number;
    pointerNy: number;
    yaw: number;
    pitch: number;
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

    const edgeCount = Math.max(1, pairsA.length);
    const packetEdge = new Uint16Array(PACKET_COUNT);
    const packetT = new Float32Array(PACKET_COUNT);
    const packetSpeed = new Float32Array(PACKET_COUNT);
    for (let p = 0; p < PACKET_COUNT; p++) {
      packetEdge[p] = (p * 5) % edgeCount;
      packetT[p] = (p / PACKET_COUNT) % 1;
      packetSpeed[p] = 0.36 + (p % 4) * 0.11;
    }

    const sonars: SonarWave[] = Array.from({ length: MAX_SONARS }, () => ({
      active: false,
      nx: 0.5,
      ny: 0.5,
      age: 0,
      maxAge: 1.15,
      tone: 'primary',
    }));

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
      packetEdge,
      packetT,
      packetSpeed,
      sonars,
      sonarCursor: 0,
      pointerActive: false,
      pointerNx: 0.5,
      pointerNy: 0.5,
      yaw: 0.42,
      pitch: 0.24,
      pulseBoost: 0,
    };
  }

  const spawnSonar = useCallback((nx: number, ny: number, tone: TelemetryPulseTone = 'primary') => {
    const s = stateRef.current;
    if (!s) return;
    const slot = s.sonars[s.sonarCursor % MAX_SONARS];
    slot.active = true;
    slot.nx = Math.max(0, Math.min(1, nx));
    slot.ny = Math.max(0, Math.min(1, ny));
    slot.age = 0;
    slot.maxAge = 1.15;
    slot.tone = tone;
    s.sonarCursor = (s.sonarCursor + 1) % MAX_SONARS;
  }, []);

  useEffect(() => {
    syncPalette();
    return onTelemetryPulse((detail) => {
      if (stateRef.current) {
        stateRef.current.pulseBoost = Math.min(1.5, detail.intensity ?? 1);
        const host = canvasRef.current?.parentElement ?? canvasRef.current;
        const rect = host?.getBoundingClientRect();
        const resolveCoord = (val: number | undefined, start: number, size: number) => {
          if (typeof val !== 'number' || !Number.isFinite(val)) return 0.5;
          if (val >= 0 && val <= 1) return val;
          return size > 0 ? (val - start) / size : 0.5;
        };
        const nx = resolveCoord(detail.x, rect?.left ?? 0, rect?.width ?? 0);
        const ny = resolveCoord(detail.y, rect?.top ?? 0, rect?.height ?? 0);
        spawnSonar(nx, ny, detail.tone ?? 'primary');
      }
    });
  }, [syncPalette, spawnSonar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement ?? canvas;
    if (!host || typeof window === 'undefined') return;

    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s || e.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        s.pointerActive = false;
        return;
      }
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        s.pointerActive = false;
        return;
      }
      s.pointerActive = true;
      s.pointerNx = (e.clientX - rect.left) / rect.width;
      s.pointerNy = (e.clientY - rect.top) / rect.height;
    };

    const onPointerLeave = () => {
      if (stateRef.current) stateRef.current.pointerActive = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      s.pulseBoost = Math.min(1.5, s.pulseBoost + 0.85);
      spawnSonar(nx, ny, 'secondary');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [spawnSonar]);

  useCanvasLoop(canvasRef, {
    onThemeChange: syncPalette,
    onFrame: ({ ctx, width, height, dt, elapsed, isDark, isCoarsePointer, isReducedMotion }) => {
      const s = stateRef.current;
      if (!s) return;

      ctx.setTransform(
        ctx.canvas.width / Math.max(1, width),
        0,
        0,
        ctx.canvas.height / Math.max(1, height),
        0,
        0
      );
      ctx.clearRect(0, 0, width, height);

      if (!isReducedMotion) {
        s.yaw += dt * (0.4 + s.pulseBoost * 0.48);
        const basePitch = 0.24 + Math.sin(elapsed * 0.85) * 0.06;
        const targetPitch =
          !isCoarsePointer && s.pointerActive ? basePitch + (s.pointerNy - 0.5) * 0.35 : basePitch;
        s.pitch += (targetPitch - s.pitch) * Math.min(1, dt * 4);
        s.pulseBoost = s.pulseBoost > 0.01 ? s.pulseBoost * Math.exp(-2.8 * dt) : 0;

        const edgeCount = s.edgeA.length;
        if (edgeCount > 0) {
          for (let p = 0; p < PACKET_COUNT; p++) {
            s.packetT[p] += dt * s.packetSpeed[p] * (1 + s.pulseBoost * 0.55);
            if (s.packetT[p] >= 1) {
              s.packetT[p] %= 1;
              s.packetEdge[p] = (s.packetEdge[p] + 3) % edgeCount;
            }
          }
        }

        for (let i = 0; i < MAX_SONARS; i++) {
          const wave = s.sonars[i];
          if (!wave.active) continue;
          wave.age += dt;
          if (wave.age >= wave.maxAge) wave.active = false;
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusPx = Math.min(width, height) * 0.34;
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

      // Dual 3D orbital equatorial rings
      const drawOrbitalRing = (ringRadius: number, tiltX: number, tiltZ: number, rgb: string, alpha: number) => {
        const cosTx = Math.cos(tiltX);
        const sinTx = Math.sin(tiltX);
        const cosTz = Math.cos(tiltZ);
        const sinTz = Math.sin(tiltZ);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= RING_SEGMENTS; i++) {
          const a = (i / RING_SEGMENTS) * Math.PI * 2;
          const rx = Math.cos(a) * ringRadius;
          const rz = Math.sin(a) * ringRadius;
          const ry1 = -rz * sinTx;
          const rz1 = rz * cosTx;
          const rx2 = rx * cosTz - ry1 * sinTz;
          const ry2 = rx * sinTz + ry1 * cosTz;

          const x1 = rx2 * cosY - rz1 * sinY;
          const z1 = rx2 * sinY + rz1 * cosY;
          const y2 = ry2 * cosX - z1 * sinX;
          const z2 = ry2 * sinX + z1 * cosX;
          const scale = fov / (fov + z2 * radiusPx + radiusPx * 0.6);
          const px = cx + x1 * radiusPx * scale;
          const py = cy + y2 * radiusPx * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };

      drawOrbitalRing(1.18, 0.38, -0.22, primary, isDark ? 0.38 : 0.3);
      drawOrbitalRing(0.86, -0.52, 0.34, secondary, isDark ? 0.32 : 0.25);

      // Lattice edges
      ctx.strokeStyle = `rgba(${primary}, ${isDark ? 0.34 : 0.26})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < s.edgeA.length; i++) {
        const a = s.edgeA[i];
        const b = s.edgeB[i];
        ctx.moveTo(s.projX[a], s.projY[a]);
        ctx.lineTo(s.projX[b], s.projY[b]);
      }
      ctx.stroke();

      // 7 live glowing data packets travelling along edges
      if (s.edgeA.length > 0) {
        for (let p = 0; p < PACKET_COUNT; p++) {
          const edgeIdx = s.packetEdge[p];
          const a = s.edgeA[edgeIdx];
          const b = s.edgeB[edgeIdx];
          const t = s.packetT[p];
          const px = s.projX[a] + (s.projX[b] - s.projX[a]) * t;
          const py = s.projY[a] + (s.projY[b] - s.projY[a]) * t;
          const pz = s.projZ[a] + (s.projZ[b] - s.projZ[a]) * t;
          const pAlpha = Math.max(0.45, Math.min(1, 0.88 - pz * 0.28));
          const rgb = p % 2 === 0 ? secondary : primary;

          ctx.fillStyle = `rgba(${rgb}, ${(pAlpha * 0.36).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 5.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${rgb}, ${pAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Top-3 pointer tethers (fine pointer only)
      if (!isCoarsePointer && s.pointerActive && !isReducedMotion) {
        const px = s.pointerNx * width;
        const py = s.pointerNy * height;
        let i0 = -1;
        let i1 = -1;
        let i2 = -1;
        let d0 = Number.POSITIVE_INFINITY;
        let d1 = Number.POSITIVE_INFINITY;
        let d2 = Number.POSITIVE_INFINITY;

        for (let i = 0; i < NODE_COUNT; i++) {
          const dx = s.projX[i] - px;
          const dy = s.projY[i] - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < d0) {
            d2 = d1;
            i2 = i1;
            d1 = d0;
            i1 = i0;
            d0 = distSq;
            i0 = i;
          } else if (distSq < d1) {
            d2 = d1;
            i2 = i1;
            d1 = distSq;
            i1 = i;
          } else if (distSq < d2) {
            d2 = distSq;
            i2 = i;
          }
        }

        const maxTetherDist = radiusPx * 1.65;
        const drawTether = (idx: number, distSq: number) => {
          if (idx < 0) return;
          const dist = Math.sqrt(distSq);
          if (dist > maxTetherDist) return;
          const alpha = (1 - dist / maxTetherDist) * (isDark ? 0.45 : 0.34);
          ctx.strokeStyle = `rgba(${secondary}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(s.projX[idx], s.projY[idx]);
          ctx.stroke();
        };

        drawTether(i0, d0);
        drawTether(i1, d1);
        drawTether(i2, d2);
      }

      // Depth-sorted lattice nodes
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
        const depthAlpha = Math.max(0.32, Math.min(0.95, 0.74 - s.projZ[idx] * 0.34));
        const rgb = idx >= 16 ? secondary : primary;
        ctx.fillStyle = `rgba(${rgb}, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.projX[idx], s.projY[idx], idx >= 16 ? 3 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding double-ring sonar pulse waves
      for (let i = 0; i < MAX_SONARS; i++) {
        const wave = s.sonars[i];
        if (!wave.active) continue;
        const p = wave.age / wave.maxAge;
        const sx = wave.nx * width;
        const sy = wave.ny * height;
        const rgb = wave.tone === 'secondary' ? secondary : primary;

        const r1 = 10 + p * radiusPx * 0.95;
        const a1 = (1 - p) * (isDark ? 0.55 : 0.42);
        ctx.strokeStyle = `rgba(${rgb}, ${a1.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, r1, 0, Math.PI * 2);
        ctx.stroke();

        if (p > 0.14) {
          const p2 = (p - 0.14) / 0.86;
          const r2 = 6 + p2 * radiusPx * 0.72;
          const a2 = (1 - p2) * (isDark ? 0.36 : 0.28);
          ctx.strokeStyle = `rgba(${rgb}, ${a2.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, r2, 0, Math.PI * 2);
          ctx.stroke();
        }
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
