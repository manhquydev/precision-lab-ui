import { Link } from '@tanstack/react-router';
import { ArrowRight, Moon, ShieldCheck, Sun, Terminal } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';
import { PRESET_OPTIONS } from '@/lib/theme';
import { CinematicWordmark, CopyMorphButton, useSyncedTheme } from './HomePrimitives';
import { Tactical3DCanvas, emitTelemetryPulse } from './Tactical3DCanvas';
import { HOME_COPY } from './home-copy';

const SKILL_INSTALL_CMD = 'npx skills add manhquydev/precision-lab-ui';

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

  const activePreset =
    PRESET_OPTIONS.find((item) => item.id === preset) ?? PRESET_OPTIONS[0];
  const isDark = theme === 'dark';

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
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:p-8 lg:p-10"
    >
      <div className="bg-precision-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85 dark:opacity-95"
      >
        <Tactical3DCanvas />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--surface-elevated)]/75 via-[var(--surface-elevated)]/20 to-transparent"
      />

      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs tabular-nums text-[var(--text-primary)]">
              {copy.versionBadge}
            </span>
            <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--brand-primary)]">
              {copy.mcpBadge}
            </span>
          </div>

          <CinematicWordmark wordmark="PRECISION" />

          <div className="space-y-3">
            <h1
              id="hero-heading"
              className="font-site-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
            >
              {copy.headlinePrefix}{' '}
              <span className="brand-gradient-text">{copy.headlineAccent}</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-muted)]">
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
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
              <span>{copy.tryAudit}</span>
            </Link>
          </div>

          <div className="space-y-2 pt-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.installLabel}
            </p>
            <div className="flex flex-col gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-2 sm:flex-row sm:items-center sm:justify-between">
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

        <aside
          aria-label={copy.studioTitle}
          className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)]/92 md:bg-[var(--surface-canvas)]/88 p-5 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.studioTitle}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {copy.studioSubtitle}
              </p>
            </div>
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              {mounted ? (isDark ? 'DARK' : 'LIGHT') : 'SYNC'}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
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
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    isDark
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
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
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    !isDark
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{copy.lightLabel}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.presetLabel}
              </span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label={copy.presetLabel}>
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
                          ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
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

            <div className="space-y-2">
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
                          ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              {systemReducedMotion && motionPreference === 'system' && (
                <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {extra.reducedHint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-4 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
                <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                  {copy.canvasLabel}
                </span>
                <span className="mt-1 flex items-center gap-2 tabular-nums text-[var(--text-primary)]">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-sm border border-[var(--border-hairline)]"
                    style={{ backgroundColor: canvasHex }}
                  />
                  {canvasHex}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
                <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                  {copy.surfaceLabel}
                </span>
                <span className="mt-1 flex items-center gap-2 tabular-nums text-[var(--text-primary)]">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-sm border border-[var(--border-hairline)]"
                    style={{ backgroundColor: surfaceHex }}
                  />
                  {surfaceHex}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
                <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                  {copy.primaryLabel}
                </span>
                <span className="mt-1 flex items-center gap-2 tabular-nums text-[var(--text-primary)]">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-sm border border-[var(--border-hairline)]"
                    style={{ backgroundColor: primaryHex }}
                  />
                  {primaryHex}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
                <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                  {copy.secondaryLabel}
                </span>
                <span className="mt-1 flex items-center gap-2 tabular-nums text-[var(--text-primary)]">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-sm border border-[var(--border-hairline)]"
                    style={{ backgroundColor: secondaryHex }}
                  />
                  {secondaryHex}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span>{copy.gradientLabel}</span>
                <span>{activePreset.label}</span>
              </div>
              <div
                aria-hidden="true"
                className="h-9 w-full rounded-lg border border-[var(--border-hairline)]"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})`,
                }}
              />
            </div>

            <CopyMorphButton
              value={generatedTokensCss}
              label={copy.copyTokens}
              copiedLabel={extra.copiedCss}
              className="w-full"
            />
          </div>
        </aside>
      </div>
    </section>
  );
}
