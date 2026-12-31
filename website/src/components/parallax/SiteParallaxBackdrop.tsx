import { useEffect, useRef } from 'react';

interface SiteParallaxLayer {
  id: 'l1' | 'l2' | 'l3' | 'l4';
  src: string;
  z: number;
  baseScale: number;
  scrollFactor: number;
  pointerX: number;
  pointerY: number;
  driftX: number;
  driftY: number;
}

const FOCAL_LENGTH = 1400;

const PARALLAX_LAYERS: readonly SiteParallaxLayer[] = [
  {
    id: 'l1',
    src: '/parallax/l1-bg.png',
    z: 2400,
    baseScale: 1.16,
    scrollFactor: -0.025,
    pointerX: -10,
    pointerY: -7,
    driftX: 8,
    driftY: 5,
  },
  {
    id: 'l2',
    src: '/parallax/l2-mid.png',
    z: 1500,
    baseScale: 1.14,
    scrollFactor: -0.055,
    pointerX: -20,
    pointerY: -12,
    driftX: 12,
    driftY: 7,
  },
  {
    id: 'l3',
    src: '/parallax/l3-hero.png',
    z: 960,
    baseScale: 1.12,
    scrollFactor: -0.085,
    pointerX: -32,
    pointerY: -18,
    driftX: 16,
    driftY: 9,
  },
  {
    id: 'l4',
    src: '/parallax/l4-fg.png',
    z: 600,
    baseScale: 1.15,
    scrollFactor: -0.125,
    pointerX: -48,
    pointerY: -26,
    driftX: 22,
    driftY: 12,
  },
] as const;

function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  const datasetMotion = document.documentElement.dataset.motion;
  if (datasetMotion === 'reduced') return true;
  if (datasetMotion === 'full') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

export function SiteParallaxBackdrop({ theme }: { theme: 'dark' | 'light' }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLImageElement | null)[]>([]);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const canHover =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover)').matches
        : false;
    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let reduced = isMotionReduced();
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothScroll = window.scrollY || 0;

    const applyNeutral = () => {
      PARALLAX_LAYERS.forEach((layer, idx) => {
        const el = layerRefs.current[idx];
        if (!el) return;
        el.style.transform = `translate3d(0px, 0px, 0px) scale(${layer.baseScale})`;
      });
    };

    const applyFrame = () => {
      const clampedScroll = Math.min(Math.max(smoothScroll, 0), 2200);
      const scrollNorm = clampedScroll / 1000;
      const driftTheta = elapsedSec * 0.34;
      const driftSin = Math.sin(driftTheta);
      const driftCos = Math.cos(driftTheta * 0.72);

      PARALLAX_LAYERS.forEach((layer, idx) => {
        const el = layerRefs.current[idx];
        if (!el) return;
        const depthWeight = FOCAL_LENGTH / layer.z;
        const tx =
          smoothPointerX * layer.pointerX + driftSin * layer.driftX * Math.min(depthWeight, 1.35);
        const ty =
          Math.max(Math.min(clampedScroll * layer.scrollFactor, 48), -72) +
          smoothPointerY * layer.pointerY +
          driftCos * layer.driftY;
        const depthZoom = 1 + scrollNorm * 0.018 * Math.min(depthWeight, 1.4);
        const scale = layer.baseScale * depthZoom;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) scale(${scale.toFixed(4)})`;
      });
    };

    const tick = (now: number) => {
      if (document.hidden || reduced || !isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedSec += dt;

      const lerpFactor = 1 - Math.exp(-dt * 5.2);
      smoothPointerX += (targetPointerX - smoothPointerX) * lerpFactor;
      smoothPointerY += (targetPointerY - smoothPointerY) * lerpFactor;
      smoothScroll += ((window.scrollY || 0) - smoothScroll) * lerpFactor;

      applyFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (document.hidden || reduced || !isVisible || rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncMotionState = () => {
      reduced = isMotionReduced();
      if (reduced) {
        stopLoop();
        applyNeutral();
      } else if (!document.hidden) {
        startLoop();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!canHover || reduced) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetPointerX = (e.clientX / w - 0.5) * 2;
      targetPointerY = (e.clientY / h - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reduced && isVisible) {
        startLoop();
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver === 'function' && containerRef.current
        ? new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            isVisible = entry.isIntersecting;
            if (!isVisible) {
              stopLoop();
            } else if (!reduced && !document.hidden) {
              startLoop();
            }
          })
        : null;
    if (intersectionObserver && containerRef.current) {
      intersectionObserver.observe(containerRef.current);
    }

    const mutationObserver = new MutationObserver(() => {
      syncMotionState();
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    if (motionQuery) {
      motionQuery.addEventListener('change', syncMotionState);
    }
    if (canHover) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (reduced) {
      applyNeutral();
    } else {
      applyFrame();
      startLoop();
    }

    return () => {
      stopLoop();
      intersectionObserver?.disconnect();
      mutationObserver.disconnect();
      if (motionQuery) {
        motionQuery.removeEventListener('change', syncMotionState);
      }
      if (canHover) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none bg-[var(--surface-canvas)]"
    >
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isDark ? 'opacity-60' : 'opacity-[0.18]'
        }`}
      >
        {PARALLAX_LAYERS.map((layer, index) => (
          <img
            key={layer.id}
            ref={(el) => {
              layerRefs.current[index] = el;
            }}
            src={layer.src}
            alt=""
            aria-hidden="true"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover will-change-transform"
            style={{
              transform: `translate3d(0px, 0px, 0px) scale(${layer.baseScale})`,
            }}
          />
        ))}
      </div>

      {isDark ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(9,9,11,0.18) 0%, rgba(9,9,11,0.58) 72%, rgba(9,9,11,0.88) 100%)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-white/80" />
      )}
    </div>
  );
}
