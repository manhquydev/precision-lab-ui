import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Moon, ShieldCheck, Sun, Terminal } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';
import { PRESET_OPTIONS } from '@/lib/theme';
import { CinematicWordmark, CopyMorphButton, useSyncedTheme } from './HomePrimitives';
import { emitTelemetryPulse } from './Tactical3DCanvas';
import { PARALLAX_URLS } from '@/components/parallax/parallax-assets';
import { HOME_COPY } from './home-copy';

const SKILL_INSTALL_CMD = 'npx skills add manhquydev/precision-lab-ui';

interface HeroParallaxLayer {
  id: 'l1' | 'l2' | 'l3' | 'l4';
  src: string;
  z: number;
  baseScale: number;
  pointerX: number;
  pointerY: number;
  scrollY: number;
  translateZ: number;
  tiltFactor: number;
}

const HERO_PARALLAX_LAYERS: readonly HeroParallaxLayer[] = [
  { id: 'l1', src: PARALLAX_URLS.l1, z: 2400, baseScale: 1.16, pointerX: -12, pointerY: -7, scrollY: 22, translateZ: -95, tiltFactor: 0.45 },
  { id: 'l2', src: PARALLAX_URLS.l2, z: 1500, baseScale: 1.14, pointerX: -26, pointerY: -14, scrollY: 40, translateZ: -30, tiltFactor: 0.78 },
  { id: 'l3', src: PARALLAX_URLS.l3, z: 960, baseScale: 1.12, pointerX: -42, pointerY: -22, scrollY: 60, translateZ: 34, tiltFactor: 1.1 },
  { id: 'l4', src: PARALLAX_URLS.l4, z: 600, baseScale: 1.14, pointerX: -62, pointerY: -32, scrollY: 82, translateZ: 88, tiltFactor: 1.45 },
] as const;

function isHeroMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  const datasetMotion = document.documentElement.dataset.motion;
  if (datasetMotion === 'reduced') return true;
  if (datasetMotion === 'full') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

const HERO_EXTRA_COPY: Record<
  Locale,
  {
    motionLabel: string;
    motionSystem: string;
    motionFull: string;
    motionReduced: string;
    reducedHint: string;
    copiedCss: string;
  }
> = {
  en: {
    motionLabel: 'Motion',
    motionSystem: 'System',
    motionFull: 'Full FX',
    motionReduced: 'Reduced',
    reducedHint: 'Browser/OS reduced-motion is active — click Full FX to enable 3D & View Transitions.',
    copiedCss: 'Copied CSS',
  },
  vi: {
    motionLabel: 'Chuyển động',
    motionSystem: 'Hệ thống',
    motionFull: 'Đầy đủ',
    motionReduced: 'Giảm',
    reducedHint: 'Trình duyệt đang bật giảm chuyển động — nhấn Đầy đủ để bật 3D & View Transitions.',
    copiedCss: 'Đã chép CSS',
  },
  zh: {
    motionLabel: '动效',
    motionSystem: '跟随系统',
    motionFull: '完整特效',
    motionReduced: '减弱',
    reducedHint: '浏览器/系统已开启减弱动效 — 点击“完整特效”以启用 3D 与视图过渡。',
    copiedCss: '已复制 CSS',
  },
  ja: {
    motionLabel: 'モーション',
    motionSystem: 'システム',
    motionFull: 'フル FX',
    motionReduced: '低減',
    reducedHint: 'ブラウザ/OS のモーション低減が有効です — 「フル FX」で 3D と View Transitions を有効化できます。',
    copiedCss: 'CSS をコピー済み',
  },
  ko: {
    motionLabel: '모션',
    motionSystem: '시스템',
    motionFull: '전체 효과',
    motionReduced: '축소',
    reducedHint: '브라우저/OS 모션 축소가 활성화됨 — 3D 및 View Transitions를 켜려면 전체 효과를 클릭하세요.',
    copiedCss: 'CSS 복사됨',
  },
  es: {
    motionLabel: 'Movimiento',
    motionSystem: 'Sistema',
    motionFull: 'FX completo',
    motionReduced: 'Reducido',
    reducedHint: 'El movimiento reducido del navegador/SO está activo — pulsa FX completo para activar 3D y View Transitions.',
    copiedCss: 'CSS copiado',
  },
};

export function MonographHero() {
  const { locale, t } = useI18n();
  const copy = HOME_COPY[locale].hero;
  const extra = HERO_EXTRA_COPY[locale];
  const {
    mounted,
    theme,
    preset,
    setThemeWithTransition,
    setPreset,
    motionPreference,
    systemReducedMotion,
    setMotionPreference,
  } = useSyncedTheme();

  const heroRef = useRef<HTMLElement | null>(null);
  const parallaxLayerRefs = useRef<(HTMLImageElement | null)[]>([]);

  const activePreset =
    PRESET_OPTIONS.find((item) => item.id === preset) ?? PRESET_OPTIONS[0];
  const isDark = theme === 'dark';

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof window === 'undefined') return;

    const canHover =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover)').matches
        : false;
    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let reduced = isHeroMotionReduced();
    let inView = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    let targetPX = 0;
    let targetPY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let smoothScrollRatio = 0;

    const applyNeutral = () => {
      HERO_PARALLAX_LAYERS.forEach((layer, idx) => {
        const el = parallaxLayerRefs.current[idx];
        if (!el) return;
        el.style.transform = `translate3d(0px, 0px, ${layer.translateZ}px) rotateX(0deg) rotateY(0deg) scale(${layer.baseScale})`;
      });
    };

    const applyFrame = () => {
      const driftX = Math.sin(elapsedSec * 0.42) * 6;
      const driftY = Math.cos(elapsedSec * 0.31) * 4;
      const baseRotateX = -smoothPY * 2.2 + Math.cos(elapsedSec * 0.31) * 0.45 - smoothScrollRatio * 1.1;
      const baseRotateY = smoothPX * 2.6 + Math.sin(elapsedSec * 0.42) * 0.55;

      HERO_PARALLAX_LAYERS.forEach((layer, idx) => {
        const el = parallaxLayerRefs.current[idx];
        if (!el) return;
        const depthFactor = 960 / layer.z;
        const tx = smoothPX * layer.pointerX + driftX * depthFactor;
        const ty =
          smoothPY * layer.pointerY +
          smoothScrollRatio * layer.scrollY +
          driftY * depthFactor;
        const tz = layer.translateZ + smoothScrollRatio * 12 * depthFactor;
        const rx = baseRotateX * layer.tiltFactor;
        const ry = baseRotateY * layer.tiltFactor;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${layer.baseScale})`;
      });
    };

    const tick = (now: number) => {
      if (document.hidden || !inView || reduced) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedSec += dt;

      const rect = heroEl.getBoundingClientRect();
      const targetScroll = Math.max(
        -1,
        Math.min(1, -rect.top / Math.max(rect.height, 1)),
      );
      const lerp = 1 - Math.exp(-dt * 6.0);

      smoothPX += (targetPX - smoothPX) * lerp;
      smoothPY += (targetPY - smoothPY) * lerp;
      smoothScrollRatio += (targetScroll - smoothScrollRatio) * lerp;

      applyFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (document.hidden || !inView || reduced || rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncMotion = () => {
      reduced = isHeroMotionReduced();
      if (reduced) {
        stopLoop();
        applyNeutral();
      } else if (!document.hidden && inView) {
        startLoop();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!canHover || reduced) return;
      const rect = heroEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetPX = Math.max(-1, Math.min(1, nx));
      targetPY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      targetPX = 0;
      targetPY = 0;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reduced && inView) {
        startLoop();
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (inView && !document.hidden && !reduced) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 },
          )
        : null;
    if (io) io.observe(heroEl);

    const mo = new MutationObserver(() => {
      syncMotion();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    if (motionQuery) {
      motionQuery.addEventListener('change', syncMotion);
    }
    if (canHover) {
      heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
      heroEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibility);

    if (reduced) {
      applyNeutral();
    } else {
      applyFrame();
      startLoop();
    }

    return () => {
      stopLoop();
      if (io) io.disconnect();
      mo.disconnect();
      if (motionQuery) {
        motionQuery.removeEventListener('change', syncMotion);
      }
      if (canHover) {
        heroEl.removeEventListener('pointermove', handlePointerMove);
        heroEl.removeEventListener('pointerleave', handlePointerLeave);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const canvasHex = isDark ? '#09090B' : '#FFFFFF';
  const surfaceHex = isDark ? '#111115' : '#FAFAFA';
  const primaryHex = isDark ? activePreset.darkPrimary : activePreset.lightPrimary;
  const secondaryHex = isDark ? activePreset.darkSecondary : activePreset.lightSecondary;

  const generatedTokensCss = `:root[data-preset="${activePreset.id}"] {
  --surface-canvas: ${canvasHex};
  --surface-elevated: ${surfaceHex};
  --brand-primary: ${primaryHex};
  --brand-secondary: ${secondaryHex};
  --brand-gradient: linear-gradient(135deg, ${primaryHex}, ${secondaryHex});
}`;

  return (
    <div className="space-y-5">
      <section
        ref={heroRef}
        aria-labelledby="hero-heading"
        className={`relative flex min-h-[460px] items-center overflow-hidden rounded-2xl border border-[var(--border-hairline)] p-6 sm:p-8 lg:min-h-[540px] lg:p-12 ${
          isDark ? 'bg-[#09090B]' : 'bg-[var(--surface-elevated)]'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden select-none transition-opacity duration-500 ${
            isDark
              ? 'opacity-100'
              : 'opacity-[0.22] invert hue-rotate-180 contrast-[0.9] brightness-[1.15]'
          }`}
          style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        >
          {HERO_PARALLAX_LAYERS.map((layer, index) => (
            <img
              key={layer.id}
              ref={(el) => {
                parallaxLayerRefs.current[index] = el;
              }}
              src={layer.src}
              alt=""
              aria-hidden="true"
              decoding="async"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-[76%_center] will-change-transform"
              style={{
                transform: `translate3d(0px, 0px, ${layer.translateZ}px) rotateX(0deg) rotateY(0deg) scale(${layer.baseScale})`,
                ...(layer.id === 'l1' ? { filter: 'blur(0.8px)' } : {}),
              }}
            />
          ))}
        </div>
        <div className="bg-precision-grid pointer-events-none absolute inset-0 opacity-35" />
        <div
          aria-hidden="true"
          className={
            isDark
              ? 'pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/68 via-55% to-transparent'
              : 'pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/82 via-55% to-white/15'
          }
        />

        <div className="relative grid w-full gap-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 px-2.5 py-1 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                {copy.versionBadge}
              </span>
              <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 px-2.5 py-1 font-mono text-xs text-[var(--brand-primary)]">
                {copy.mcpBadge}
              </span>
            </div>

            <CinematicWordmark wordmark="PRECISION" />

            <div className="space-y-3">
              <h1
                id="hero-heading"
                className="font-site-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]"
              >
                {copy.headlinePrefix}{' '}
                <span className="brand-gradient-text">{copy.headlineAccent}</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
                {copy.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/recipes"
                className="brand-gradient-surface inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg px-5 text-sm font-medium text-[var(--on-brand-gradient)] transition-opacity hover:opacity-95"
              >
                <span>{copy.exploreRecipes}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                to="/audit"
                className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <span>{copy.tryAudit}</span>
              </Link>
            </div>

            <div className="max-w-xl space-y-2 pt-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.installLabel}
              </p>
              <div className="flex flex-col gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 p-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2.5 px-2 py-1">
                  <Terminal className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <code className="truncate font-mono text-xs text-[var(--text-primary)] sm:text-sm">
                    {SKILL_INSTALL_CMD}
                  </code>
                </div>
                <CopyMorphButton
                  value={SKILL_INSTALL_CMD}
                  label={copy.copyCommand}
                  copiedLabel={t.footer.copiedInstall}
                />
              </div>
            </div>
          </div>

          {/* Open right-side 2.5D optical prism stage */}
          <div aria-hidden="true" className="hidden lg:col-span-5 lg:block" />
        </div>
      </section>

      <aside
        aria-label={copy.studioTitle}
        className="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]/88 p-5 md:backdrop-blur-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="min-w-0">
            <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
              {copy.studioTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {copy.studioSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1 font-mono text-[11px] text-[var(--text-muted)]">
              {mounted ? (isDark ? 'DARK' : 'LIGHT') : 'SYNC'}
            </span>
            <CopyMorphButton
              value={generatedTokensCss}
              label={copy.copyTokens}
              copiedLabel={extra.copiedCss}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-2 lg:col-span-2">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.polarityLabel}
            </span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label={copy.polarityLabel}>
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX || rect.left + rect.width / 2;
                  const y = e.clientY || rect.top + rect.height / 2;
                  setThemeWithTransition('dark', { x, y });
                  emitTelemetryPulse({ source: 'polarity-studio', tone: 'primary', intensity: 1.1 });
                }}
                aria-pressed={isDark}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{copy.darkLabel}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX || rect.left + rect.width / 2;
                  const y = e.clientY || rect.top + rect.height / 2;
                  setThemeWithTransition('light', { x, y });
                  emitTelemetryPulse({ source: 'polarity-studio', tone: 'secondary', intensity: 1.1 });
                }}
                aria-pressed={!isDark}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  !isDark
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{copy.lightLabel}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-4">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.presetLabel}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2" role="group" aria-label={copy.presetLabel}>
              {PRESET_OPTIONS.map((opt) => {
                const selected = opt.id === activePreset.id;
                const pHex = isDark ? opt.darkPrimary : opt.lightPrimary;
                const sHex = isDark ? opt.darkSecondary : opt.lightSecondary;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPreset(opt.id);
                      emitTelemetryPulse({ source: 'preset-studio', tone: 'primary', intensity: 1.35 });
                    }}
                    aria-pressed={selected}
                    className={`flex min-h-11 min-w-11 items-center justify-between gap-2 rounded-lg border px-3 text-left text-xs transition-colors ${
                      selected
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="truncate font-mono">{opt.id}</span>
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/20"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${pHex}, ${sHex})`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 lg:col-span-3">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {extra.motionLabel}
            </span>
            <div
              className="grid grid-cols-3 gap-1.5"
              role="group"
              aria-label={extra.motionLabel}
            >
              {(
                [
                  { id: 'system', label: extra.motionSystem },
                  { id: 'full', label: extra.motionFull },
                  { id: 'reduced', label: extra.motionReduced },
                ] as const
              ).map((item) => {
                const selected = motionPreference === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMotionPreference(item.id);
                      emitTelemetryPulse({
                        source: 'motion-studio',
                        tone: item.id === 'full' ? 'secondary' : 'primary',
                        intensity: 1.15,
                      });
                    }}
                    aria-pressed={selected}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-2 font-mono text-[11px] transition-colors ${
                      selected
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {systemReducedMotion && motionPreference === 'system' && (
              <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                {extra.reducedHint}
              </p>
            )}
          </div>

          <div className="space-y-2 lg:col-span-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
              <span>{copy.gradientLabel}</span>
              <span>{activePreset.label}</span>
            </div>
            <div
              aria-hidden="true"
              className="h-6 w-full rounded-lg border border-[var(--border-hairline)]"
              style={{
                backgroundImage: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})`,
              }}
            />
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1 tabular-nums text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-xs border border-[var(--border-hairline)]"
                  style={{ backgroundColor: canvasHex }}
                />
                <span className="truncate">{canvasHex}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1 tabular-nums text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-xs border border-[var(--border-hairline)]"
                  style={{ backgroundColor: surfaceHex }}
                />
                <span className="truncate">{surfaceHex}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1 tabular-nums text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-xs border border-[var(--border-hairline)]"
                  style={{ backgroundColor: primaryHex }}
                />
                <span className="truncate">{primaryHex}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-1 tabular-nums text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-xs border border-[var(--border-hairline)]"
                  style={{ backgroundColor: secondaryHex }}
                />
                <span className="truncate">{secondaryHex}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
