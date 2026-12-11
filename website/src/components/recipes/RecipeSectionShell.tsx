import { useState, type ReactNode } from 'react';
import { Check, Code2, Copy, Eye, EyeOff } from 'lucide-react';
import type { ComponentRecipe } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY, type RecipeSlug } from './recipes-copy';

interface RecipeSectionShellProps {
  slug: RecipeSlug;
  recipe?: ComponentRecipe;
  children: ReactNode;
}

export function RecipeSectionShell({
  slug,
  recipe,
  children,
}: RecipeSectionShellProps) {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale];
  const meta = copy.sections[slug];
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopySource = async () => {
    if (!recipe?.code) return;
    try {
      await navigator.clipboard.writeText(recipe.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-heading`}
      className="scroll-mt-24 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs font-medium text-[var(--brand-primary)] tabular-nums">
              {meta.index}
            </span>
            <h2
              id={`${slug}-heading`}
              className="font-site-display text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {meta.title}
            </h2>
            {recipe?.filename && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {recipe.filename}
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
            {meta.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            aria-expanded={showSource}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {showSource ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{showSource ? copy.page.hideSource : copy.page.viewSource}</span>
          </button>

          {recipe?.code && (
            <button
              type="button"
              onClick={handleCopySource}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{copied ? copy.page.copiedSource : copy.page.copySource}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5">{children}</div>

      {showSource && recipe?.code && (
        <div className="mt-5 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <div className="flex min-w-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--surface-muted)] px-4 py-2">
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {copy.page.sourceFileLabel}: skills/precision-lab-ui/assets/recipes/{recipe.filename}
            </span>
          </div>
          <pre className="max-h-96 overflow-auto overscroll-contain p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            <code>{recipe.code}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
