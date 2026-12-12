import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Magnet, MousePointerClick, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  const motion = document.documentElement.dataset.motion;
  if (motion === 'full') return false;
  if (motion === 'reduced') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function observeMotionPreference(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  reduced?.addEventListener?.('change', onChange);
  return () => {
    mo.disconnect();
    reduced?.removeEventListener?.('change', onChange);
  };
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
    if (!canHover.matches) return;

    let rect = el.getBoundingClientRect();
    let rafId = 0;
    let isVisible = true;
    let isPageVisible = !document.hidden;

    const updateRect = () => {
      rect = el.getBoundingClientRect();
    };
    const ro = new ResizeObserver(updateRect);
    ro.observe(el);
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (!isPageVisible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect, { passive: true });

    const onPointerMove = (event: PointerEvent) => {
      if (!isVisible || !isPageVisible || isMotionReduced()) return;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        el.dataset.spotlightActive = 'true';
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
      });
    };

    const onPointerLeave = () => {
      el.dataset.spotlightActive = 'false';
    };

    const unobserveMotion = observeMotionPreference(() => {
      if (isMotionReduced()) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        el.dataset.spotlightActive = 'false';
      }
    });

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      unobserveMotion();
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div ref={gridRef} className={`group/grid relative ${className}`}>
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
      className={`border-beam-card rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function Tilt3DCard({
  children,
  className = '',
  maxDeg = 5,
  withGlare = true,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
  withGlare?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!canHover.matches) return;

    const onMove = (event: PointerEvent) => {
      if (isMotionReduced()) return;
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

    const unobserveMotion = observeMotionPreference(() => {
      if (isMotionReduced()) onLeave();
    });

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      unobserveMotion();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxDeg, withGlare]);

  return (
    <div
      ref={cardRef}
      className={`lab-card tilt-3d-root rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 transition-[translate,border-color] duration-200 hover:border-[var(--brand-primary)] ${className}`}
    >
      {withGlare && <div aria-hidden="true" className="tilt-3d-glare" />}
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
    if (!canHover.matches) return;

    const onMove = (event: PointerEvent) => {
      if (isMotionReduced()) return;
      const rect = el.getBoundingClientRect();
      const dx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * maxOffset * 2;
      const dy = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * maxOffset * 2;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    };
    const onLeave = () => {
      el.style.translate = '0px 0px';
    };

    const unobserveMotion = observeMotionPreference(() => {
      if (isMotionReduced()) onLeave();
    });

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      unobserveMotion();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxOffset]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-[translate] duration-200 [transition-timing-function:var(--ease-spring-bounce,ease-out)] ${className}`}
    >
      {children}
    </button>
  );
}

export function CopyMorphButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied'>('idle');
  const [tick, setTick] = useState(0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Ignore clipboard errors in restricted environments
    }
    setStatus('copied');
    setTick((n) => n + 1);
    window.setTimeout(() => setStatus('idle'), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
    >
      {status === 'copied' ? (
        <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
      ) : (
        <Copy className="h-4 w-4" strokeWidth={1.75} />
      )}
      <span>{status === 'copied' ? copiedLabel : label}</span>
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? `Copied to clipboard${tick % 2 === 0 ? '\u00A0' : ''}` : ''}
      </span>
    </button>
  );
}

export function MotionPrimitivesDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].motionPrimitives;
  const copiedText = RECIPES_COPY[locale].page.copiedSource;
  const [clicks, setClicks] = useState(0);
  const [beamActive, setBeamActive] = useState(true);

  return (
    <div className="space-y-5">
      <p className="font-mono text-xs text-[var(--text-muted)]">
        {copy.pointerNote}
      </p>

      <SpotlightGrid className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Tilt3DCard>
          <Tilt3DLayer depth="sm" className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
              {copy.spotlightTitle}
            </span>
            <Sparkles className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
          </Tilt3DLayer>
          <Tilt3DLayer depth="md">
            <h3 className="mt-3 font-site-display text-base font-semibold text-[var(--text-primary)]">
              {copy.tiltTitle}
            </h3>
          </Tilt3DLayer>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {copy.tiltBody}
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="flex flex-col justify-between">
          <div>
            <Tilt3DLayer depth="sm" className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--brand-secondary)]">
                MagneticButton
              </span>
              <Magnet className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
            </Tilt3DLayer>
            <p className="mt-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {copy.magneticClicks} {clicks}
            </p>
          </div>
          <Tilt3DLayer depth="md" className="mt-4">
            <MagneticButton
              onClick={() => setClicks((c) => c + 1)}
              className="bg-[var(--brand-primary)] text-[var(--brand-foreground)] hover:opacity-95"
            >
              <MousePointerClick className="h-4 w-4" strokeWidth={1.75} />
              <span>{copy.magneticLabel}</span>
            </MagneticButton>
          </Tilt3DLayer>
        </Tilt3DCard>

        <Tilt3DCard className="flex flex-col justify-between">
          <div>
            <Tilt3DLayer depth="sm">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {copy.copySnippetLabel}
              </span>
            </Tilt3DLayer>
            <p className="mt-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]">
              npx skills add manhquydev/precision-lab-ui
            </p>
          </div>
          <Tilt3DLayer depth="md" className="mt-4">
            <CopyMorphButton
              value="npx skills add manhquydev/precision-lab-ui"
              label={copy.copySnippetButton}
              copiedLabel={copiedText}
            />
          </Tilt3DLayer>
        </Tilt3DCard>

        <BorderBeamCard active={beamActive} className="flex flex-col justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
              BorderBeamCard
            </span>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              {copy.borderBeamBody}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setBeamActive((prev) => !prev)}
              aria-pressed={beamActive}
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              <span>{beamActive ? copy.borderBeamOn : copy.borderBeamOff}</span>
            </button>
          </div>
        </BorderBeamCard>
      </SpotlightGrid>
    </div>
  );
}
