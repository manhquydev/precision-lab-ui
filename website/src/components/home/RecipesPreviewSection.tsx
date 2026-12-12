import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, Code2, Layers } from 'lucide-react';
import { RECIPES } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from '@/components/recipes/recipes-copy';
import { CopyMorphButton, SectionHeader } from './HomePrimitives';
import { HOME_COPY } from './home-copy';

export function RecipesPreviewSection() {
  const { locale, t } = useI18n();
  const copy = HOME_COPY[locale].recipes;
  const recipesPageCopy = RECIPES_COPY[locale].page;
  const [activeId, setActiveId] = useState(copy.items[0].id);

  const activeItem =
    copy.items.find((item) => item.id === activeId) ?? copy.items[0];
  const activeRecipe = RECIPES.find((recipe) => recipe.slug === activeItem.id);
  const agentPrompt = activeRecipe?.agentPrompt ?? activeItem.snippet;

  return (
    <section aria-labelledby="recipes-heading" className="space-y-6">
      <SectionHeader
        index={copy.index}
        title={copy.title}
        subtitle={copy.subtitle}
        action={
          <Link
            to="/recipes"
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            <span>{copy.cta}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div
          role="tablist"
          aria-label={copy.title}
          className="flex min-w-0 flex-col gap-2 lg:col-span-5"
        >
          {copy.items.map((item, idx) => {
            const selected = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`recipe-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`recipe-panel-${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`flex min-h-11 min-w-11 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  selected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:border-neutral-400/50 hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs tabular-nums text-[var(--brand-primary)]">
                      0{idx + 1}
                    </span>
                    <span className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-muted)]">
                    {item.filename}
                  </p>
                </div>
                <span className="shrink-0 rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {item.tag}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`recipe-panel-${activeItem.id}`}
          aria-labelledby={`recipe-tab-${activeItem.id}`}
          className="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 lg:col-span-7"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <h3
                  id="recipes-heading"
                  className="font-site-display text-lg font-semibold text-[var(--text-primary)]"
                >
                  {activeItem.name}
                </h3>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {activeItem.filename}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              {activeItem.summary}
            </p>

            <ul className="space-y-2">
              {activeItem.highlights.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-secondary)]"
                    strokeWidth={1.75}
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {copy.previewLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <CopyMorphButton
                  value={agentPrompt}
                  label={recipesPageCopy.copyPrompt}
                  copiedLabel={t.footer.copiedInstall}
                  className="min-h-[44px]"
                />
                <CopyMorphButton
                  value={activeItem.snippet}
                  label={t.footer.copyInstall}
                  copiedLabel={t.footer.copiedInstall}
                />
              </div>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{activeItem.snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
