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

    const computeReducedMotion = () => {
      const motionAttr = document.documentElement.dataset.motion;
      if (motionAttr === 'full') return false;
      if (motionAttr === 'reduced') return true;
      return reducedMq?.matches ?? false;
    };

    const computeIsDark = () =>
      document.documentElement.classList.contains('dark') ||
      document.documentElement.dataset.theme === 'dark';

    let isReducedMotion = computeReducedMotion();
    let isCoarsePointer = coarseMq?.matches ?? false;
    let isDark = computeIsDark();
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
      if (isCoarsePointer && lastTs !== 0 && now - lastTs < 33) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const rawDt = lastTs === 0 ? 0.016 : (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(Math.max(rawDt, 0), isCoarsePointer ? 0.08 : 0.05);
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
      const scaleX = backingW / Math.max(1, width);
      const scaleY = backingH / Math.max(1, height);
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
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
            const prevReduced = isReducedMotion;
            isReducedMotion = computeReducedMotion();
            isDark = computeIsDark();
            onThemeRef.current?.();
            if (prevReduced !== isReducedMotion) {
              syncPlayback();
            } else if (isReducedMotion || !isIntersecting || isHidden) {
              drawStaticFrame();
            }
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
      isReducedMotion = computeReducedMotion();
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
const PACKET_COUNT = 7;

interface DataPacket {
  edgeIdx: number;
  progress: number;
  speed: number;
  tone: TelemetryPulseTone;
}

interface SonarPulse {
  nx: number;
  ny: number;
  age: number;
  duration: number;
  tone: TelemetryPulseTone;
  intensity: number;
}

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
    const isDark =
      document.documentElement.classList.contains('dark') ||
      document.documentElement.dataset.theme === 'dark';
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
    packets: DataPacket[];
    sonars: SonarPulse[];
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

    const packets: DataPacket[] = [];
    const edgeTotal = Math.max(1, pairsA.length);
    for (let k = 0; k < PACKET_COUNT; k++) {
      packets.push({
        edgeIdx: (k * 7) % edgeTotal,
        progress: (k * 0.14) % 1,
        speed: 0.36 + (k % 3) * 0.14,
        tone: k % 2 === 0 ? 'primary' : 'secondary',
      });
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
      packets,
      sonars: [],
    };
  }

  useEffect(() => {
    syncPalette();
    const unsub = onTelemetryPulse((detail) => {
      const s = stateRef.current;
      if (!s) return;
      s.pulseBoost = Math.min(1.5, detail.intensity ?? 1);
      s.sonars.push({
        nx: typeof detail.x === 'number' ? detail.x : 0.5,
        ny: typeof detail.y === 'number' ? detail.y : 0.5,
        age: 0,
        duration: 1.15,
        tone: detail.tone ?? 'primary',
        intensity: Math.min(1.5, detail.intensity ?? 1),
      });
      if (s.sonars.length > 8) s.sonars.shift();
    });

    if (typeof window === 'undefined') return unsub;
    const coarseMq = window.matchMedia?.('(pointer: coarse)');
    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    const isMotionDisabled = () => {
      const motionAttr = document.documentElement.dataset.motion;
      if (motionAttr === 'full') return false;
      if (motionAttr === 'reduced') return true;
      return reducedMq?.matches ?? false;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (isMotionDisabled()) return;
      const canvas = canvasRef.current;
      const s = stateRef.current;
      if (!canvas || !s) return;
      const rect = canvas.getBoundingClientRect();
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom &&
        rect.width > 0 &&
        rect.height > 0
      ) {
        s.sonars.push({
          nx: (event.clientX - rect.left) / rect.width,
          ny: (event.clientY - rect.top) / rect.height,
          age: 0,
          duration: 1.1,
          tone: 'secondary',
          intensity: 1.15,
        });
        if (s.sonars.length > 8) s.sonars.shift();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    if (coarseMq?.matches) {
      return () => {
        unsub();
        window.removeEventListener('pointerdown', handlePointerDown);
      };
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (isMotionDisabled()) return;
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
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [syncPalette]);

  useCanvasLoop(canvasRef, {
    onThemeChange: syncPalette,
    onFrame: ({ ctx, width, height, dt, elapsed, isDark, isCoarsePointer, isReducedMotion }) => {
      const s = stateRef.current;
      if (!s) return;

      const scaleX = ctx.canvas.width / Math.max(1, width);
      const scaleY = ctx.canvas.height / Math.max(1, height);
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!isReducedMotion) {
        s.yaw += dt * (0.40 + s.pulseBoost * 0.35);
        const breathingTarget = s.targetPitch + Math.sin(elapsed * 0.85) * 0.06;
        s.pitch += (breathingTarget - s.pitch) * Math.min(1, dt * 4);
        s.pulseBoost = s.pulseBoost > 0.01 ? s.pulseBoost * Math.exp(-2.8 * dt) : 0;
      }

      const cx = width >= 960 ? width * 0.48 : width * 0.52;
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

      // Dual 3D orbital equatorial rings
      const drawOrbitalRing = (
        ringRadius: number,
        tiltX: number,
        tiltZ: number,
        rgb: string,
        alpha: number
      ) => {
        const segments = 48;
        const ctxTiltX = Math.cos(tiltX);
        const stx = Math.sin(tiltX);
        const ctz = Math.cos(tiltZ);
        const stz = Math.sin(tiltZ);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const a = (i / segments) * Math.PI * 2;
          const rx = Math.cos(a) * ringRadius;
          const rz = Math.sin(a) * ringRadius;
          // Tilt around X then Z
          const ry1 = -rz * stx;
          const rz1 = rz * ctxTiltX;
          const rx2 = rx * ctz - ry1 * stz;
          const ry2 = rx * stz + ry1 * ctz;
          // Apply lattice yaw/pitch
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

      drawOrbitalRing(1.18, 0.34, 0.14, primary, (isDark ? 0.28 : 0.34) + s.pulseBoost * 0.12);
      drawOrbitalRing(1.06, -0.58, 0.48, secondary, (isDark ? 0.24 : 0.28) + s.pulseBoost * 0.1);

      const edgeAlpha = (isDark ? 0.32 : 0.36) + s.pulseBoost * 0.16;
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

      // 7 glowing travelling data packets along lattice edges
      if (s.edgeA.length > 0) {
        for (let k = 0; k < s.packets.length; k++) {
          const p = s.packets[k];
          if (!isReducedMotion) {
            p.progress += dt * (p.speed + s.pulseBoost * 0.35);
            if (p.progress >= 1) {
              p.progress %= 1;
              p.edgeIdx = (p.edgeIdx + 5) % s.edgeA.length;
            }
          }
          const a = s.edgeA[p.edgeIdx];
          const b = s.edgeB[p.edgeIdx];
          const px = s.projX[a] + (s.projX[b] - s.projX[a]) * p.progress;
          const py = s.projY[a] + (s.projY[b] - s.projY[a]) * p.progress;
          const rgb = p.tone === 'secondary' ? secondary : primary;
          ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.26 : 0.30})`;
          ctx.beginPath();
          ctx.arc(px, py, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.95 : 0.92})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Desktop pointer tethers to top-3 nearest lattice nodes
      if (!isCoarsePointer && !isReducedMotion && pointerRef.current.active) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        const maxDistSq = radiusPx * radiusPx * 1.5;
        const topIdx = [-1, -1, -1];
        const topDist = [Infinity, Infinity, Infinity];
        for (let i = 0; i < NODE_COUNT; i++) {
          const dx = s.projX[i] - px;
          const dy = s.projY[i] - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < topDist[0]) {
            topDist[2] = topDist[1];
            topIdx[2] = topIdx[1];
            topDist[1] = topDist[0];
            topIdx[1] = topIdx[0];
            topDist[0] = distSq;
            topIdx[0] = i;
          } else if (distSq < topDist[1]) {
            topDist[2] = topDist[1];
            topIdx[2] = topIdx[1];
            topDist[1] = distSq;
            topIdx[1] = i;
          } else if (distSq < topDist[2]) {
            topDist[2] = distSq;
            topIdx[2] = i;
          }
        }
        for (let k = 0; k < 3; k++) {
          const idx = topIdx[k];
          if (idx >= 0 && topDist[k] < maxDistSq) {
            const fade = 1 - Math.sqrt(topDist[k] / maxDistSq);
            const alpha = (isDark ? 0.42 : 0.3) * fade;
            ctx.strokeStyle = `rgba(${secondary}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = k === 0 ? 1.25 : 0.9;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(s.projX[idx], s.projY[idx]);
            ctx.stroke();
          }
        }
      }

      // Expanding double-ring sonar pulses
      for (let i = s.sonars.length - 1; i >= 0; i--) {
        const sonar = s.sonars[i];
        if (!isReducedMotion) {
          sonar.age += dt;
        }
        if (sonar.age >= sonar.duration) {
          s.sonars.splice(i, 1);
          continue;
        }
        const t = sonar.age / sonar.duration;
        const sx = sonar.nx * width;
        const sy = sonar.ny * height;
        const rgb = sonar.tone === 'secondary' ? secondary : primary;
        const outerR = Math.max(4, radiusPx * 1.15 * t * sonar.intensity);
        const outerAlpha = (1 - t) * (isDark ? 0.55 : 0.42);
        ctx.strokeStyle = `rgba(${rgb}, ${outerAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, outerR, 0, Math.PI * 2);
        ctx.stroke();

        if (t > 0.14) {
          const innerT = (t - 0.14) / 0.86;
          const innerR = Math.max(2, radiusPx * 0.82 * innerT * sonar.intensity);
          const innerAlpha = (1 - innerT) * (isDark ? 0.38 : 0.28);
          ctx.strokeStyle = `rgba(${rgb}, ${innerAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, innerR, 0, Math.PI * 2);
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
