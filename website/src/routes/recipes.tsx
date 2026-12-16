import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Search, X } from 'lucide-react';
import { PAGE_BLOCKS, RECIPES, type ComponentRecipe } from '@/generated/content';
import { normalizeVietnamese, useI18n } from '@/lib/i18n';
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
import { AiAgentSurfaceDemo } from '@/components/recipes/AiAgentSurfaceDemo';
import { TactileControlsDemo } from '@/components/recipes/TactileControlsDemo';
import { AdaptiveBentoGridDemo } from '@/components/recipes/AdaptiveBentoGridDemo';
import { FooterArchitecturesDemo } from '@/components/recipes/FooterArchitecturesDemo';
import { NavigationChromeDemo } from '@/components/recipes/NavigationChromeDemo';
import { FeedbackPrimitivesDemo } from '@/components/recipes/FeedbackPrimitivesDemo';
import { AccessibleComboboxDemo } from '@/components/recipes/AccessibleComboboxDemo';
import { AdminDataTableDemo } from '@/components/recipes/AdminDataTableDemo';
import { TabsAndAccordionDemo } from '@/components/recipes/TabsAndAccordionDemo';
import { BottomSheetDemo } from '@/components/recipes/BottomSheetDemo';
import { FormValidationKitDemo } from '@/components/recipes/FormValidationKitDemo';
import { AuthAndSettingsFlowDemo } from '@/components/recipes/AuthAndSettingsFlowDemo';
import { PricingAndBookingTrustDemo } from '@/components/recipes/PricingAndBookingTrustDemo';
import { OnboardingAndAsyncStatesDemo } from '@/components/recipes/OnboardingAndAsyncStatesDemo';
import { UploadAndMediaDropzoneDemo } from '@/components/recipes/UploadAndMediaDropzoneDemo';
import { ResponsiveAppShellDemo } from '@/components/recipes/ResponsiveAppShellDemo';
import { KpiAndSparklineTelemetryDemo } from '@/components/recipes/KpiAndSparklineTelemetryDemo';
import { AiApprovalAndDiffReviewDemo } from '@/components/recipes/AiApprovalAndDiffReviewDemo';
import { FacetedFilterAndWizardDemo } from '@/components/recipes/FacetedFilterAndWizardDemo';
import { AiPromptComposerDemo } from '@/components/recipes/AiPromptComposerDemo';
import { BillingAndQuotaPlansDemo } from '@/components/recipes/BillingAndQuotaPlansDemo';
import {
  RECIPES_COPY,
  type AestheticArchetypeId,
  type RecipeCategory,
  type RecipeSlug,
} from '@/components/recipes/recipes-copy';

export const Route = createFileRoute('/recipes')({
  head: () => ({
    meta: [
      { title: 'Component Recipes — Precision Lab UI' },
      { property: 'og:title', content: 'Component Recipes — Precision Lab UI' },
    ],
  }),
  component: RecipesWorkbenchPage,
});

interface RecipeCatalogEntry {
  slug: RecipeSlug;
  fallbackCategory: Exclude<RecipeCategory, 'All'>;
  fallbackTags: string[];
  renderDemo: () => ReactNode;
}

const RECIPE_CATALOG: RecipeCatalogEntry[] = [
  {
    slug: 'command-palette',
    fallbackCategory: 'Controls',
    fallbackTags: ['command-k', 'search', 'ime-safe'],
    renderDemo: () => <CommandPaletteDemo />,
  },
  {
    slug: 'cinematic-wordmark',
    fallbackCategory: 'Motion & 3D',
    fallbackTags: ['wordmark', 'typography', 'compositor'],
    renderDemo: () => <CinematicWordmarkDemo />,
  },
  {
    slug: 'motion-primitives',
    fallbackCategory: 'Motion & 3D',
    fallbackTags: ['motion', 'spring', 'reduced-motion'],
    renderDemo: () => <MotionPrimitivesDemo />,
  },
  {
    slug: 'admin-surface-patterns',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['admin', 'ops', 'table', 'sticky-save-bar'],
    renderDemo: () => <AdminSurfacePatternsDemo />,
  },
  {
    slug: 'loading-system',
    fallbackCategory: 'Controls',
    fallbackTags: ['loading', 'progress', 'skeleton'],
    renderDemo: () => <LoadingSystemDemo />,
  },
  {
    slug: 'tactical-3d-canvas',
    fallbackCategory: 'Motion & 3D',
    fallbackTags: ['3d', 'canvas', 'fibonacci'],
    renderDemo: () => <Tactical3DCanvasDemo />,
  },
  {
    slug: 'parallax-depth-stage',
    fallbackCategory: 'Motion & 3D',
    fallbackTags: ['parallax', '2.5d', 'scroll'],
    renderDemo: () => <ParallaxDepthStageDemo />,
  },
  {
    slug: 'theme-view-transition',
    fallbackCategory: 'Controls',
    fallbackTags: ['theme', 'view-transition', 'oklch'],
    renderDemo: () => <ThemeViewTransitionDemo />,
  },
  {
    slug: 'editorial-overlays',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['dialog', 'popover', 'overlay'],
    renderDemo: () => <EditorialOverlaysDemo />,
  },
  {
    slug: 'ai-agent-surface',
    fallbackCategory: 'AI & Agent',
    fallbackTags: ['ai', 'streaming', 'thinking-trace', 'citations'],
    renderDemo: () => <AiAgentSurfaceDemo />,
  },
  {
    slug: 'tactile-controls',
    fallbackCategory: 'Controls',
    fallbackTags: ['segmented-control', 'switch', 'confidence'],
    renderDemo: () => <TactileControlsDemo />,
  },
  {
    slug: 'adaptive-bento-grid',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['bento', 'grid', 'asymmetric', 'responsive'],
    renderDemo: () => <AdaptiveBentoGridDemo />,
  },
  {
    slug: 'footer-architectures',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['footer', 'status-pill', 'health-probe', 'archetypes'],
    renderDemo: () => <FooterArchitecturesDemo />,
  },
  {
    slug: 'navigation-chrome',
    fallbackCategory: 'Controls',
    fallbackTags: ['skip-to-content', 'back-to-top', 'breadcrumbs', 'scroll-spy'],
    renderDemo: () => <NavigationChromeDemo />,
  },
  {
    slug: 'feedback-primitives',
    fallbackCategory: 'Controls',
    fallbackTags: ['toast', 'popover', 'empty-state', 'copy-code'],
    renderDemo: () => <FeedbackPrimitivesDemo />,
  },
  {
    slug: 'accessible-combobox',
    fallbackCategory: 'Controls',
    fallbackTags: ['combobox', 'select', 'autocomplete', 'ime', 'a11y'],
    renderDemo: () => <AccessibleComboboxDemo />,
  },
  {
    slug: 'admin-data-table',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['data-table', 'sorting', 'selection', 'responsive', 'admin'],
    renderDemo: () => <AdminDataTableDemo />,
  },
  {
    slug: 'tabs-and-accordion',
    fallbackCategory: 'Controls',
    fallbackTags: ['tabs', 'accordion', 'roving-tabindex', 'disclosure', 'a11y'],
    renderDemo: () => <TabsAndAccordionDemo />,
  },
  {
    slug: 'bottom-sheet',
    fallbackCategory: 'Controls',
    fallbackTags: ['bottom-sheet', 'dialog', 'mobile', 'visual-viewport', 'overscroll'],
    renderDemo: () => <BottomSheetDemo />,
  },
  {
    slug: 'form-validation-kit',
    fallbackCategory: 'Controls',
    fallbackTags: ['form', 'validation', 'checkbox', 'radio-group', 'alert-dialog'],
    renderDemo: () => <FormValidationKitDemo />,
  },
  {
    slug: 'auth-and-settings-flow',
    fallbackCategory: 'Controls',
    fallbackTags: ['auth', 'login', 'otp', 'passkey', 'api-key', 'settings'],
    renderDemo: () => <AuthAndSettingsFlowDemo />,
  },
  {
    slug: 'pricing-and-booking-trust',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['pricing', 'booking', 'checkout', 'vietqr', 'trust'],
    renderDemo: () => <PricingAndBookingTrustDemo />,
  },
  {
    slug: 'onboarding-and-async-states',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['onboarding', 'checklist', 'empty-state', 'error', 'offline', 'async'],
    renderDemo: () => <OnboardingAndAsyncStatesDemo />,
  },
  {
    slug: 'upload-and-media-dropzone',
    fallbackCategory: 'Controls',
    fallbackTags: ['upload', 'dropzone', 'file-input', 'validation', 'progress'],
    renderDemo: () => <UploadAndMediaDropzoneDemo />,
  },
  {
    slug: 'responsive-app-shell',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['app-shell', 'sidebar', 'sticky', 'drawer', 'workspace'],
    renderDemo: () => <ResponsiveAppShellDemo />,
  },
  {
    slug: 'kpi-and-sparkline-telemetry',
    fallbackCategory: 'Editorial & Ops',
    fallbackTags: ['kpi', 'sparkline', 'svg', 'telemetry', 'a11y'],
    renderDemo: () => <KpiAndSparklineTelemetryDemo />,
  },
  {
    slug: 'ai-approval-and-diff-review',
    fallbackCategory: 'AI & Agent',
    fallbackTags: ['approval', 'diff', 'hitl', 'rollback', 'shortcuts'],
    renderDemo: () => <AiApprovalAndDiffReviewDemo />,
  },
  {
    slug: 'faceted-filter-and-wizard',
    fallbackCategory: 'Controls',
    fallbackTags: ['filter', 'facets', 'wizard', 'stepper', 'validation'],
    renderDemo: () => <FacetedFilterAndWizardDemo />,
  },
  {
    slug: 'ai-prompt-composer',
    fallbackCategory: 'AI & Agent',
    fallbackTags: ['prompt', 'composer', 'attachments', 'context-budget', 'ime'],
    renderDemo: () => <AiPromptComposerDemo />,
  },
  {
    slug: 'billing-and-quota-plans',
    fallbackCategory: 'Controls',
    fallbackTags: ['billing', 'quota', 'plans', 'invoices', 'dialog'],
    renderDemo: () => <BillingAndQuotaPlansDemo />,
  },
];

const ARCHETYPES: AestheticArchetypeId[] = [
  'swiss-editorial',
  'neo-brutalist',
  'warm-organic',
  'spatial-bento',
  'high-craft-monochrome',
  'kinetic-typographic',
];

export type PreviewFramework = 'react' | 'vue' | 'svelte' | 'web-components';

const FRAMEWORKS: Array<{ id: PreviewFramework; label: string }> = [
  { id: 'react', label: 'React 19' },
  { id: 'vue', label: 'Vue 3' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'web-components', label: 'Web Components' },
];

const CATEGORIES: RecipeCategory[] = [
  'All',
  'AI & Agent',
  'Controls',
  'Motion & 3D',
  'Editorial & Ops',
];

function RecipesWorkbenchPage() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale];
  const [activeSlug, setActiveSlug] = useState<RecipeSlug>('command-palette');
  const [archetype, setArchetype] = useState<AestheticArchetypeId>('swiss-editorial');
  const [framework, setFramework] = useState<PreviewFramework>('react');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('All');
  const [searchInput, setSearchInput] = useState('');
  const [committedQuery, setCommittedQuery] = useState('');
  const isComposingRef = useRef(false);
  const urlSyncedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const categoryParam = params.get('category');
    const aestheticParam = params.get('aesthetic');
    const frameworkParam = params.get('framework');

    if (qParam !== null) {
      setSearchInput(qParam);
      setCommittedQuery(qParam);
    }
    if (categoryParam && CATEGORIES.includes(categoryParam as RecipeCategory)) {
      setSelectedCategory(categoryParam as RecipeCategory);
    }
    if (aestheticParam && ARCHETYPES.includes(aestheticParam as AestheticArchetypeId)) {
      setArchetype(aestheticParam as AestheticArchetypeId);
    }
    if (frameworkParam && FRAMEWORKS.some((f) => f.id === frameworkParam)) {
      setFramework(frameworkParam as PreviewFramework);
    }
    urlSyncedRef.current = true;
  }, []);

  useEffect(() => {
    if (!urlSyncedRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (committedQuery) {
      params.set('q', committedQuery);
    } else {
      params.delete('q');
    }
    if (selectedCategory !== 'All') {
      params.set('category', selectedCategory);
    } else {
      params.delete('category');
    }
    if (archetype !== 'swiss-editorial') {
      params.set('aesthetic', archetype);
    } else {
      params.delete('aesthetic');
    }
    if (framework !== 'react') {
      params.set('framework', framework);
    } else {
      params.delete('framework');
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [committedQuery, selectedCategory, archetype, framework]);

  const recipeBySlug = useMemo(() => {
    const map = new Map<string, ComponentRecipe>();
    for (const r of RECIPES) {
      map.set(r.slug, r);
    }
    return map;
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = normalizeVietnamese(committedQuery);
    return RECIPE_CATALOG.filter((entry) => {
      const recipe = recipeBySlug.get(entry.slug);
      const category = recipe?.category ?? entry.fallbackCategory;
      if (selectedCategory !== 'All' && category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const meta = copy.sections[entry.slug];
      const localizedCategory =
        copy.categories[category as Exclude<RecipeCategory, 'All'>] ?? category;
      const tags = (recipe?.tags ?? entry.fallbackTags).join(' ');
      const haystack = normalizeVietnamese(
        `${entry.slug} ${meta.title} ${meta.summary} ${category} ${localizedCategory} ${tags}`
      );
      return haystack.includes(q);
    });
  }, [selectedCategory, committedQuery, recipeBySlug, copy.sections]);

  const handleJump = (slug: RecipeSlug) => {
    setActiveSlug(slug);
    const el = document.getElementById(slug);
    if (el) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const [copiedBlockSlug, setCopiedBlockSlug] = useState<string | null>(null);

  function handleCopyBlockCli(blockSlug: string) {
    const cmd = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${blockSlug}.json?framework=${framework}`;
    navigator.clipboard?.writeText(cmd).catch(() => undefined);
    setCopiedBlockSlug(blockSlug);
    window.setTimeout(() => setCopiedBlockSlug((prev) => (prev === blockSlug ? null : prev)), 2000);
  }

  return (
    <div className="space-y-8">
      {/* Swiss Editorial Page Header */}
      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--brand-primary)]">
          {copy.page.eyebrow}
        </div>
        <h1 className="font-site-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {copy.page.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {copy.page.subtitle}
        </p>

        {/* Workbench Filter Bar: Category Pills + IME-Safe Search */}
        <div className="flex flex-col gap-3 pt-2 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Recipe categories"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              const label =
                category === 'All' ? copy.page.allCategory : copy.categories[category];
              const [copiedBlockSlug, setCopiedBlockSlug] = useState<string | null>(null);

  function handleCopyBlockCli(blockSlug: string) {
    const cmd = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${blockSlug}.json?framework=${framework}`;
    navigator.clipboard?.writeText(cmd).catch(() => undefined);
    setCopiedBlockSlug(blockSlug);
    window.setTimeout(() => setCopiedBlockSlug((prev) => (prev === blockSlug ? null : prev)), 2000);
  }

  return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex min-h-11 min-w-11 items-center rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:min-w-[300px]">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={searchInput}
                placeholder={copy.page.searchPlaceholder}
                aria-label={copy.page.searchPlaceholder}
                onCompositionStart={() => {
                  isComposingRef.current = true;
                }}
                onCompositionEnd={(e) => {
                  isComposingRef.current = false;
                  const val = e.currentTarget.value;
                  setSearchInput(val);
                  setCommittedQuery(val);
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchInput(val);
                  if (!isComposingRef.current) {
                    setCommittedQuery(val);
                  }
                }}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pr-12 pl-9 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 md:text-sm"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label={copy.page.clearFilters}
                  onClick={() => {
                    setSearchInput('');
                    setCommittedQuery('');
                  }}
                  className="absolute top-1/2 right-1 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
            <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {copy.page.showingLabel} {filteredCatalog.length}/{RECIPE_CATALOG.length}
            </span>
          </div>
        </div>

        {/* Interactive 6-Archetype Live Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.page.archetypeLabel}:
          </span>
          <div role="group" aria-label={copy.page.archetypeLabel} className="flex flex-wrap gap-1.5">
            {ARCHETYPES.map((id) => {
              const isSelected = archetype === id;
              const [copiedBlockSlug, setCopiedBlockSlug] = useState<string | null>(null);

  function handleCopyBlockCli(blockSlug: string) {
    const cmd = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${blockSlug}.json?framework=${framework}`;
    navigator.clipboard?.writeText(cmd).catch(() => undefined);
    setCopiedBlockSlug(blockSlug);
    window.setTimeout(() => setCopiedBlockSlug((prev) => (prev === blockSlug ? null : prev)), 2000);
  }

  return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setArchetype(id)}
                  className={`inline-flex min-h-11 touch-manipulation items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {copy.archetypes[id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Framework Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.page.frameworkLabel}:
          </span>
          <div role="group" aria-label={copy.page.frameworkLabel} className="flex flex-wrap gap-1.5">
            {FRAMEWORKS.map((fw) => {
              const isSelected = framework === fw.id;
              const [copiedBlockSlug, setCopiedBlockSlug] = useState<string | null>(null);

  function handleCopyBlockCli(blockSlug: string) {
    const cmd = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${blockSlug}.json?framework=${framework}`;
    navigator.clipboard?.writeText(cmd).catch(() => undefined);
    setCopiedBlockSlug(blockSlug);
    window.setTimeout(() => setCopiedBlockSlug((prev) => (prev === blockSlug ? null : prev)), 2000);
  }

  return (
                <button
                  key={fw.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setFramework(fw.id)}
                  className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {fw.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Jump Tabs */}
        {filteredCatalog.length > 0 && (
          <nav aria-label={copy.page.jumpLabel} className="pt-1">
            <div
              role="tablist"
              aria-label={copy.page.jumpLabel}
              className="flex flex-wrap gap-2"
            >
              {filteredCatalog.map((entry) => {
                const meta = copy.sections[entry.slug];
                const isSelected = activeSlug === entry.slug;
                const [copiedBlockSlug, setCopiedBlockSlug] = useState<string | null>(null);

  function handleCopyBlockCli(blockSlug: string) {
    const cmd = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev/r/${blockSlug}.json?framework=${framework}`;
    navigator.clipboard?.writeText(cmd).catch(() => undefined);
    setCopiedBlockSlug(blockSlug);
    window.setTimeout(() => setCopiedBlockSlug((prev) => (prev === blockSlug ? null : prev)), 2000);
  }

  return (
                  <button
                    key={entry.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleJump(entry.slug)}
                    className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-80">{meta.index}</span>
                    <span>{meta.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Filtered Interactive Recipe Sections */}
      {filteredCatalog.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">{copy.page.emptyFilter}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchInput('');
              setCommittedQuery('');
            }}
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copy.page.clearFilters}
          </button>
        </div>
      ) : (
        <div
          data-archetype={archetype}
          style={{ '--ui-archetype': archetype } as CSSProperties}
          className="recipes-archetype-scope space-y-8"
        >
          {filteredCatalog.map((entry) => (
            <RecipeSectionShell
              key={entry.slug}
              slug={entry.slug}
              recipe={recipeBySlug.get(entry.slug)}
              framework={framework}
              fallbackCategory={entry.fallbackCategory}
              fallbackTags={entry.fallbackTags}
            >
              {entry.renderDemo()}
            </RecipeSectionShell>
          ))}
        </div>
      )}

      {/* Full-Page registry:block Blueprints */}
      <section aria-labelledby="page-blocks-heading" className="min-w-0 space-y-5 border-t border-[var(--border-hairline)] pt-8">
        <div className="min-w-0 space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
            {copy.blocksSection.eyebrow}
          </p>
          <h2 id="page-blocks-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {copy.blocksSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--text-muted)]">{copy.blocksSection.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {PAGE_BLOCKS.map((block) => (
            <article
              key={block.slug}
              data-block={block.slug}
              className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
            >
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--brand-primary)]">{block.slug}</span>
                  <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {block.type}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{block.name}</h3>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">{block.description}</p>
                <div className="pt-1">
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.blocksSection.depsLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {block.registryDependencies.map((dep) => (
                      <span
                        key={dep}
                        className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
                <button
                  type="button"
                  onClick={() => handleCopyBlockCli(block.slug)}
                  className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
                >
                  {copiedBlockSlug === block.slug ? copy.blocksSection.copiedCliLabel : copy.blocksSection.copyCliLabel}
                </button>
                <a
                  href={`/r/${block.slug}.json?framework=${framework}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                >
                  {copy.blocksSection.openJsonLabel}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
