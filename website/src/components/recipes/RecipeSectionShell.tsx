import { useEffect, useState, type ReactNode } from 'react';
import { Check, Code2, Copy, ExternalLink, Eye, EyeOff, Sparkles } from 'lucide-react';
import { ADAPTED_RECIPES_DATA, type ComponentRecipe } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import type { PreviewFramework } from '@/routes/recipes';
import { RECIPES_COPY, type RecipeCategory, type RecipeSlug } from './recipes-copy';

type StageWidth = 'full' | 'tablet' | 'mobile';

const INSPECTOR_FRAMEWORKS: Array<{ id: PreviewFramework; label: string }> = [
  { id: 'react', label: 'React 19' },
  { id: 'vue', label: 'Vue 3' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'web-components', label: 'Web Components' },
];

interface RecipeSectionShellProps {
  slug: RecipeSlug;
  recipe?: ComponentRecipe;
  framework?: PreviewFramework;
  fallbackCategory?: Exclude<RecipeCategory, 'All'>;
  fallbackTags?: string[];
  children: ReactNode;
}

export function RecipeSectionShell({
  slug,
  recipe,
  framework = 'react',
  fallbackCategory,
  fallbackTags,
  children,
}: RecipeSectionShellProps) {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale];
  const meta = copy.sections[slug];
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedRegistry, setCopiedRegistry] = useState(false);
  const [localFramework, setLocalFramework] = useState<PreviewFramework | null>(null);
  const [stageWidth, setStageWidth] = useState<StageWidth>('full');

  useEffect(() => {
    setLocalFramework(null);
  }, [framework]);

  const activeFramework: PreviewFramework = localFramework ?? framework;
  const adapted = ADAPTED_RECIPES_DATA[slug]?.[activeFramework];
  const activeCode = adapted?.code ?? recipe?.code ?? '';
  const activeFilename = adapted?.filename ?? recipe?.filename ?? '';
  const activeDeps = adapted?.dependencies ?? recipe?.dependencies ?? [];

  const category = recipe?.category ?? fallbackCategory ?? 'Editorial & Ops';
  const categoryLabel =
    copy.categories[category as Exclude<RecipeCategory, 'All'>] ?? category;
  const tags = recipe?.tags?.length ? recipe.tags : (fallbackTags ?? []);

  const agentPromptText =
    recipe?.agentPrompt ??
    `Implement the "${meta.title}" (${slug}) Precision Lab UI recipe.\n\nRequirements:\n- Use Obsidian Dark / Crisp Light OKLCH tokens\n- Compositor-only motion (transform, opacity) with prefers-reduced-motion support\n- Minimum 44px touch targets and WCAG AA >= 4.5:1 contrast\n- Summary: ${meta.summary}`;

  const activePrompt = adapted?.promptAddendum
    ? `${agentPromptText}\n\n${adapted.promptAddendum}`
    : agentPromptText;

  const registryJsonPath =
    activeFramework === 'react'
      ? `/r/${slug}.json`
      : `/r/${slug}.json?framework=${activeFramework}`;
  const registryCli =
    activeFramework === 'react'
      ? `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${slug}.json`
      : `https://precision-lab-ui.manhquydev.workers.dev/r/${slug}.json?framework=${activeFramework}`;

  const handleCopySource = async () => {
    if (!activeCode) return;
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const handleCopyRegistry = async () => {
    try {
      await navigator.clipboard.writeText(registryCli);
      setCopiedRegistry(true);
      window.setTimeout(() => setCopiedRegistry(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const stageStyle =
    stageWidth === 'mobile'
      ? { maxWidth: '375px', marginInline: 'auto' as const }
      : stageWidth === 'tablet'
        ? { maxWidth: '768px', marginInline: 'auto' as const }
        : undefined;

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-heading`}
      className="min-w-0 scroll-mt-24 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs font-medium text-[var(--brand-primary)] tabular-nums">
              {meta.index}
            </span>
            <span className="inline-flex items-center rounded-md border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--brand-primary)]">
              {categoryLabel}
            </span>
            <h2
              id={`${slug}-heading`}
              className="font-site-display text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {meta.title}
            </h2>
            {activeFilename && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-muted)]">
                <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                {activeFilename}
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
            {meta.summary}
          </p>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {tags.slice(0, 5).map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--brand-primary)]/40 bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copiedPrompt ? (
              <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
            ) : (
              <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            )}
            <span>{copiedPrompt ? copy.page.copiedPrompt : copy.page.copyPrompt}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyRegistry}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copiedRegistry ? (
              <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
            ) : (
              <Copy className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{copiedRegistry ? copy.page.copiedRegistry : copy.page.copyRegistry}</span>
          </button>

          {activeCode && (
            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              aria-expanded={showSource}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              {showSource ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{showSource ? copy.page.hideSource : copy.page.viewSource}</span>
            </button>
          )}

          {activeCode && (
            <button
              type="button"
              onClick={handleCopySource}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{copied ? copy.page.copiedSource : copy.page.copyCode}</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop/Tablet Interactive Stage Width Bar */}
      <div className="mt-4 hidden md:flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {copy.page.viewportLabel}
        </span>
        <div role="group" aria-label={copy.page.viewportLabel} className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'full', label: copy.page.viewportFull },
              { id: 'tablet', label: copy.page.viewportTablet },
              { id: 'mobile', label: copy.page.viewportMobile },
            ] as Array<{ id: StageWidth; label: string }>
          ).map((mode) => {
            const active = stageWidth === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStageWidth(mode.id)}
                className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border px-3 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        data-stage-width={stageWidth}
        style={stageStyle}
        className="mt-5 w-full min-w-0 max-w-full transition-[max-width] duration-200"
      >
        {children}
      </div>

      {showSource && activeCode && (
        <div className="mt-5 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-muted)] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label={copy.page.frameworkLabel} className="flex flex-wrap gap-1.5">
                {INSPECTOR_FRAMEWORKS.map((fw) => {
                  const active = activeFramework === fw.id;
                  return (
                    <button
                      key={fw.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setLocalFramework(fw.id)}
                      className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {fw.label}
                    </button>
                  );
                })}
              </div>
              <a
                href={registryJsonPath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                <span>{copy.page.openRegistryJson}</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[var(--text-muted)]">
                {copy.page.sourceFileLabel}: {activeFilename}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.page.dependenciesLabel}:
                </span>
                {activeDeps.length > 0 ? (
                  activeDeps.map((dep) => (
                    <span
                      key={dep}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                    >
                      {dep}
                    </span>
                  ))
                ) : (
                  <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {copy.page.zeroDepsLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <pre className="max-h-96 overflow-x-auto overflow-y-auto overscroll-contain p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            <code>{activeCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
