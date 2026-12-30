import { Parallax25DStage } from '@/components/parallax/Parallax25DStage';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

export function ParallaxDepthStageDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].parallaxStage;

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--brand-primary)]">
            {copy.stageEyebrow}
          </span>
          <h3 className="mt-0.5 font-site-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            {copy.stageTitle}
          </h3>
        </div>
        <p className="max-w-md text-xs text-[var(--text-muted)] sm:text-right sm:text-sm">
          {copy.stageBody}
        </p>
      </header>

      <Parallax25DStage variant="recipe" defaultPreset="figure8_loop" />
    </div>
  );
}
