import { Link } from '@tanstack/react-router';
import { ArrowRight, Layers } from 'lucide-react';
import { Parallax25DStage } from '@/components/parallax/Parallax25DStage';
import { PARALLAX_COPY } from '@/components/parallax/parallax-copy';
import { useI18n } from '@/lib/i18n';

export function ParallaxShowcaseSection() {
  const { locale } = useI18n();
  const copy = PARALLAX_COPY[locale].showcase;

  return (
    <section
      aria-labelledby="parallax-showcase-heading"
      className="space-y-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
            <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>
          <h2
            id="parallax-showcase-heading"
            className="font-site-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            {copy.title}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        <Link
          to="/recipes"
          hash="parallax-depth-stage"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
        >
          <span>{copy.ctaRecipes}</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <Parallax25DStage variant="showcase" defaultPreset="dolly_zoom" />
    </section>
  );
}
