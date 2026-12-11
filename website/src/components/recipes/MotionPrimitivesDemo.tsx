import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Magnet, MousePointerClick, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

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
    if (!canHover.matches || reduced.matches) return;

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

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      ro.disconnect();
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

export function Tilt3DCard({
  children,
  className = '',
  maxDeg = 5,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!canHover.matches || reduced.matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const py = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      el.style.setProperty('--tilt-x', `${(-py * maxDeg * 2).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(px * maxDeg * 2).toFixed(2)}deg`);
    };
    const onLeave = () => {
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxDeg]);

  return (
    <div
      ref={cardRef}
      className={`lab-card tilt-3d-root rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 transition-[translate,border-color] duration-200 hover:border-[var(--brand-primary)] ${className}`}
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
    if (!canHover.matches || reduced.matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * maxOffset * 2;
      const dy = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * maxOffset * 2;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    };
    const onLeave = () => {
      el.style.translate = '0px 0px';
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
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

  return (
    <div className="space-y-5">
      <p className="font-mono text-xs text-[var(--text-muted)]">
        {copy.pointerNote}
      </p>

      <SpotlightGrid className="grid gap-4 md:grid-cols-3">
        <Tilt3DCard>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
              {copy.spotlightTitle}
            </span>
            <Sparkles className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
          </div>
          <h3 className="mt-3 font-site-display text-base font-semibold text-[var(--text-primary)]">
            {copy.tiltTitle}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {copy.tiltBody}
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--brand-secondary)]">
                MagneticButton
              </span>
              <Magnet className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
            </div>
            <p className="mt-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {copy.magneticClicks} {clicks}
            </p>
          </div>
          <div className="mt-4">
            <MagneticButton
              onClick={() => setClicks((c) => c + 1)}
              className="bg-[var(--brand-primary)] text-white hover:opacity-95"
            >
              <MousePointerClick className="h-4 w-4" strokeWidth={1.75} />
              <span>{copy.magneticLabel}</span>
            </MagneticButton>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="flex flex-col justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.copySnippetLabel}
            </span>
            <p className="mt-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]">
              npx precision-lab-ui init
            </p>
          </div>
          <div className="mt-4">
            <CopyMorphButton
              value="npx precision-lab-ui init"
              label={copy.copySnippetButton}
              copiedLabel={copiedText}
            />
          </div>
        </Tilt3DCard>
      </SpotlightGrid>
    </div>
  );
}
