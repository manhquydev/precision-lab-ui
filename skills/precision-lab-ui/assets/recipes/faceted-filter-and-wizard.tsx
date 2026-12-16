/**
 * Precision Lab Recipe: Faceted Filter & Multi-Step Wizard
 * Includes: FacetedFilterToolbar, MultiStepWizard, FacetedFilterAndWizard
 *
 * Guidelines:
 * - Zero UI emojis; crisp 1.75px Lucide stroke icons only.
 * - Zero hardcoded polarity hexes; token-pure CSS variables only.
 * - Search inputs use text-base md:text-sm, autoComplete="off", associated <label>, and IME-safe Enter guard.
 * - Multi-facet filter pills use aria-pressed, tabular-nums count, clear-all, and 375px-safe mobile drawer toggle.
 * - MultiStepWizard uses aria-current="step", validation gate, draft-saved status badge, and safe-area sticky bottom bar.
 */
'use client';

import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Filter, Search, X } from 'lucide-react';

export interface FacetOption {
  id: string;
  label: string;
}

export interface FacetedFilterToolbarProps {
  query: string;
  onQueryChange: (next: string) => void;
  facets: FacetOption[];
  selectedFacets: string[];
  onToggleFacet: (id: string) => void;
  onClearAll: () => void;
  searchLabel?: string;
  searchPlaceholder?: string;
}

export function FacetedFilterToolbar({
  query,
  onQueryChange,
  facets,
  selectedFacets,
  onToggleFacet,
  onClearAll,
  searchLabel = 'Filter items',
  searchPlaceholder = 'Search by keyword...',
}: FacetedFilterToolbarProps) {
  const searchId = useId();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const activeCount = selectedFacets.length + (query.trim() ? 1 : 0);

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      onQueryChange('');
    }
  }

  return (
    <div
      data-slot="faceted-filter-toolbar"
      className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
    >
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <label htmlFor={searchId} className="block text-xs font-medium text-[var(--text-muted)]">
            {searchLabel}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={searchPlaceholder}
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
          </div>
        </div>

        <button
          type="button"
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:hidden"
        >
          <Filter className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Filters</span>
          <span className="rounded-md bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
            {activeCount}
          </span>
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
          >
            <X className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Clear all</span>
            <span className="font-mono tabular-nums">({activeCount})</span>
          </button>
        )}
      </div>

      <div
        className={`${mobileFiltersOpen ? 'flex' : 'hidden'} flex-wrap items-center gap-2 md:flex`}
        role="group"
        aria-label="Facet filters"
      >
        {facets.map((facet) => {
          const pressed = selectedFacets.includes(facet.id);
          return (
            <button
              key={facet.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onToggleFacet(facet.id)}
              className={`inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                pressed
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
              }`}
            >
              {facet.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  isValid?: () => boolean;
  validationMessage?: string;
  renderContent: () => ReactNode;
}

export interface MultiStepWizardProps {
  steps: WizardStep[];
  draftStatus?: string;
  onComplete?: () => void;
}

export function MultiStepWizard({
  steps,
  draftStatus = 'Draft saved',
  onComplete,
}: MultiStepWizardProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentStep = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  function handleNext() {
    if (!currentStep) return;
    if (currentStep.isValid && !currentStep.isValid()) {
      setErrorMsg(currentStep.validationMessage ?? 'Complete the required fields before continuing.');
      return;
    }
    setErrorMsg(null);
    if (isLast) {
      setCompleted(true);
      onComplete?.();
    } else {
      setStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
    }
  }

  function handleBack() {
    setErrorMsg(null);
    setCompleted(false);
    setStepIndex((idx) => Math.max(0, idx - 1));
  }

  return (
    <section
      data-slot="multi-step-wizard"
      className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
        <ol className="flex min-w-0 flex-wrap items-center gap-2" aria-label="Wizard steps">
          {steps.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            const isDone = idx < stepIndex || completed;
            return (
              <li key={step.id} className="min-w-0">
                <button
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    if (idx <= stepIndex) {
                      setErrorMsg(null);
                      setCompleted(false);
                      setStepIndex(idx);
                    }
                  }}
                  className={`inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                    isCurrent
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-mono tabular-nums">
                    {isDone ? <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> : `${idx + 1}.`}
                  </span>
                  <span className="truncate">{step.title}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs tabular-nums text-[var(--text-muted)]"
        >
          {draftStatus}
        </span>
      </div>

      <div className="min-w-0 space-y-4 p-4">
        {currentStep && (
          <>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{currentStep.title}</h3>
              <p className="text-sm text-[var(--text-muted)]">{currentStep.description}</p>
            </div>
            <div className="min-w-0">{currentStep.renderContent()}</div>
          </>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--text-primary)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            {errorMsg}
          </div>
        )}

        {completed && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-[var(--brand-primary)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            Setup complete. Configuration is ready for deployment.
          </div>
        )}
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        <button
          type="button"
          disabled={isFirst}
          onClick={handleBack}
          className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <span>{isLast ? 'Finish setup' : 'Continue'}</span>
          <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

const DEFAULT_FACETS: FacetOption[] = [
  { id: 'edge', label: 'Edge Runtime' },
  { id: 'strict-a11y', label: 'WCAG AA' },
  { id: 'zero-deps', label: 'Zero Deps' },
];

export function FacetedFilterAndWizard() {
  const workspaceInputId = useId();
  const [query, setQuery] = useState('');
  const [selectedFacets, setSelectedFacets] = useState<string[]>(['strict-a11y']);
  const [workspaceName, setWorkspaceName] = useState('precision-ops');

  const filteredPreview = useMemo(() => {
    const tokens = DEFAULT_FACETS.filter((f) => selectedFacets.includes(f.id)).map((f) => f.label);
    return tokens.length > 0 ? tokens.join(', ') : 'All capabilities';
  }, [selectedFacets]);

  const steps: WizardStep[] = [
    {
      id: 'scope',
      title: 'Workspace identity',
      description: 'Name the target environment before applying capability filters.',
      isValid: () => workspaceName.trim().length >= 3,
      validationMessage: 'Workspace name must be at least 3 characters.',
      renderContent: () => (
        <div className="space-y-1.5">
          <label htmlFor={workspaceInputId} className="block text-xs font-medium text-[var(--text-muted)]">
            Workspace slug
          </label>
          <input
            id={workspaceInputId}
            type="text"
            autoComplete="off"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
        </div>
      ),
    },
    {
      id: 'review',
      title: 'Review selection',
      description: 'Confirm active facets and workspace configuration.',
      renderContent: () => (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-muted)]">
          Workspace: <strong className="text-[var(--text-primary)]">{workspaceName}</strong> — Capabilities:{' '}
          <strong className="text-[var(--text-primary)]">{filteredPreview}</strong>
        </div>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <FacetedFilterToolbar
        query={query}
        onQueryChange={setQuery}
        facets={DEFAULT_FACETS}
        selectedFacets={selectedFacets}
        onToggleFacet={(id) =>
          setSelectedFacets((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
        }
        onClearAll={() => {
          setQuery('');
          setSelectedFacets([]);
        }}
      />
      <MultiStepWizard steps={steps} draftStatus="Draft saved" />
    </div>
  );
}
