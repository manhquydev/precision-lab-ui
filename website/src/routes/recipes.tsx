import { createFileRoute } from '@tanstack/react-router';
import { RECIPES } from '@/generated/content';

export const Route = createFileRoute('/recipes')({
  component: RecipesStubPage,
});

function RecipesStubPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-site-display text-2xl font-bold">Component Recipes</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Synced from skills/precision-lab-ui/assets/recipes.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {RECIPES.map((recipe) => (
          <article
            key={recipe.slug}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
          >
            <h2 className="font-site-display text-base font-semibold">{recipe.name}</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{recipe.description}</p>
            <p className="mt-3 font-mono text-xs text-[var(--text-muted)]">{recipe.filename}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
