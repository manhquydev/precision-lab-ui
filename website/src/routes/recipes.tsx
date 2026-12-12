import { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { RECIPES, type ComponentRecipe } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import { RecipeSectionShell } from '@/components/recipes/RecipeSectionShell';
import { CommandPaletteDemo } from '@/components/recipes/CommandPaletteDemo';
import { CinematicWordmarkDemo } from '@/components/recipes/CinematicWordmarkDemo';
import { MotionPrimitivesDemo } from '@/components/recipes/MotionPrimitivesDemo';
import { AdminSurfacePatternsDemo } from '@/components/recipes/AdminSurfacePatternsDemo';
import { LoadingSystemDemo } from '@/components/recipes/LoadingSystemDemo';
import { Tactical3DCanvasDemo } from '@/components/recipes/Tactical3DCanvasDemo';
import { ParallaxDepthStageDemo } from '@/components/recipes/ParallaxDepthStageDemo';
import { ThemeViewTransitionDemo } from '@/components/recipes/ThemeViewTransitionDemo';
import { EditorialOverlaysDemo } from '@/components/recipes/EditorialOverlaysDemo';
import { RECIPES_COPY, type RecipeSlug } from '@/components/recipes/recipes-copy';

export const Route = createFileRoute('/recipes')({
  component: RecipesWorkbenchPage,
});

const RECIPE_ORDER: RecipeSlug[] = [
  'command-palette',
  'cinematic-wordmark',
  'motion-primitives',
  'admin-surface-patterns',
  'loading-system',
  'tactical-3d-canvas',
  'parallax-depth-stage',
  'theme-view-transition',
  'editorial-overlays',
];

function RecipesWorkbenchPage() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale];
  const [activeSlug, setActiveSlug] = useState<RecipeSlug>('command-palette');

  const recipeBySlug = useMemo(() => {
    const map = new Map<string, ComponentRecipe>();
    for (const r of RECIPES) {
      map.set(r.slug, r);
    }
    return map;
  }, []);

  const handleJump = (slug: RecipeSlug) => {
    setActiveSlug(slug);
    const el = document.getElementById(slug);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Swiss Editorial Page Header */}
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--brand-primary)]">
          {copy.page.eyebrow}
        </div>
        <h1 className="font-site-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {copy.page.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {copy.page.subtitle}
        </p>

        {/* Section Jump Tabs */}
        <nav aria-label={copy.page.jumpLabel} className="pt-3">
          <div
            role="tablist"
            aria-label={copy.page.jumpLabel}
            className="flex flex-wrap gap-2"
          >
            {RECIPE_ORDER.map((slug) => {
              const meta = copy.sections[slug];
              const isSelected = activeSlug === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleJump(slug)}
                  className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">{meta.index}</span>
                  <span>{meta.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* 5 Interactive Recipe Sections */}
      <div className="space-y-8">
        <RecipeSectionShell
          slug="command-palette"
          recipe={recipeBySlug.get('command-palette')}
        >
          <CommandPaletteDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="cinematic-wordmark"
          recipe={recipeBySlug.get('cinematic-wordmark')}
        >
          <CinematicWordmarkDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="motion-primitives"
          recipe={recipeBySlug.get('motion-primitives')}
        >
          <MotionPrimitivesDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="admin-surface-patterns"
          recipe={recipeBySlug.get('admin-surface-patterns')}
        >
          <AdminSurfacePatternsDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="loading-system"
          recipe={recipeBySlug.get('loading-system')}
        >
          <LoadingSystemDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="tactical-3d-canvas"
          recipe={recipeBySlug.get('tactical-3d-canvas')}
        >
          <Tactical3DCanvasDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="parallax-depth-stage"
          recipe={recipeBySlug.get('parallax-depth-stage')}
        >
          <ParallaxDepthStageDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="theme-view-transition"
          recipe={recipeBySlug.get('theme-view-transition')}
        >
          <ThemeViewTransitionDemo />
        </RecipeSectionShell>

        <RecipeSectionShell
          slug="editorial-overlays"
          recipe={recipeBySlug.get('editorial-overlays')}
        >
          <EditorialOverlaysDemo />
        </RecipeSectionShell>
      </div>
    </div>
  );
}
