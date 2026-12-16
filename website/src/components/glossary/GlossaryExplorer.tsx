import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import * as GeneratedContent from '@/generated/content';
import { normalizeVietnamese, useI18n } from '@/lib/i18n';
import { GlossarySpecimens } from './GlossarySpecimens';
import { GLOSSARY_COPY, type GlossaryCategory } from './glossary-copy';

export interface DisciplineItem {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  summaryVi: string;
  keyPrinciples: string[];
  precisionLabTouchpoints: string[];
}

export interface DisambiguationItem {
  id: string;
  title: string;
  terms: string[];
  summary: string;
  summaryVi: string;
  differences: Array<Record<string, string>>;
}

export interface TerminologyTerm {
  slug: string;
  canonicalName: string;
  category: Exclude<GlossaryCategory, 'all'>;
  disciplines: string[];
  casualPhrases: string[];
  casualPhrasesVi: string[];
  summary: string;
  summaryVi: string;
  confusedWith?: string[];
  whenToUse: string;
  avoidWhen: string;
  a11yNotes: string;
  aiPrompt: string;
  recipeSlug?: string;
  blueprintSurface?: string;
}

export interface TerminologyDataset {
  version: string;
  disciplines: DisciplineItem[];
  disambiguations: DisambiguationItem[];
  terms: TerminologyTerm[];
}

const EMPTY_TERMINOLOGY: TerminologyDataset = {
  version: GeneratedContent.SKILL_VERSION,
  disciplines: [],
  disambiguations: [],
  terms: [],
};

function getTerminologyData(): TerminologyDataset {
  const candidate = (GeneratedContent as { TERMINOLOGY_DATA?: unknown }).TERMINOLOGY_DATA;
  if (
    candidate &&
    typeof candidate === 'object' &&
    Array.isArray((candidate as TerminologyDataset).terms) &&
    Array.isArray((candidate as TerminologyDataset).disciplines)
  ) {
    return candidate as TerminologyDataset;
  }
  return EMPTY_TERMINOLOGY;
}

const CATEGORIES: GlossaryCategory[] = [
  'all',
  'navigation',
  'feedback',
  'overlays',
  'actions',
  'inputs',
  'layout',
  'disclosure',
  'data-display',
];

export function GlossaryExplorer() {
  const { locale } = useI18n();
  const copy = GLOSSARY_COPY[locale];
  const dataset = useMemo(() => getTerminologyData(), []);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GlossaryCategory>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const urlSyncedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const categoryParam = params.get('category');
    const disciplineParam = params.get('discipline');

    if (qParam !== null) {
      setQuery(qParam);
    }
    if (categoryParam && CATEGORIES.includes(categoryParam as GlossaryCategory)) {
      setSelectedCategory(categoryParam as GlossaryCategory);
    }
    if (
      disciplineParam &&
      dataset.disciplines.some((d) => d.id === disciplineParam)
    ) {
      setSelectedDiscipline(disciplineParam);
    }
    urlSyncedRef.current = true;
  }, [dataset.disciplines]);

  useEffect(() => {
    if (!urlSyncedRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (query) {
      params.set('q', query);
    } else {
      params.delete('q');
    }
    if (selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    } else {
      params.delete('category');
    }
    if (selectedDiscipline) {
      params.set('discipline', selectedDiscipline);
    } else {
      params.delete('discipline');
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [query, selectedCategory, selectedDiscipline]);

  const normalizedQuery = normalizeVietnamese(query);

  const filteredTerms = useMemo(() => {
    return dataset.terms.filter((term) => {
      if (selectedCategory !== 'all' && term.category !== selectedCategory) {
        return false;
      }
      if (selectedDiscipline && !term.disciplines.includes(selectedDiscipline)) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        term.canonicalName,
        term.slug,
        term.summary,
        term.summaryVi,
        term.whenToUse,
        ...term.casualPhrases,
        ...term.casualPhrasesVi,
      ]
        .map((part) => normalizeVietnamese(part))
        .join(' ');

      if (haystack.includes(normalizedQuery)) return true;
      const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
      return tokens.length > 1 && tokens.every((tok) => haystack.includes(tok));
    });
  }, [dataset.terms, normalizedQuery, selectedCategory, selectedDiscipline]);

  const handleCopyPrompt = async (slug: string, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedSlug(slug);
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedDiscipline(null);
    inputRef.current?.focus();
  };

  return (
    <div id="glossary-top" className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Reverse-Lookup Search */}
      <header className="space-y-6 border-b border-[var(--border)] pb-8">
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {copy.title}
          </h1>
          <p className="max-w-3xl text-pretty text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        {/* Search Input + Quick Queries */}
        <div className="space-y-3">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault();
                }
              }}
              aria-label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
              className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2.5 pl-10 pr-11 text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--foreground)]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={copy.clearSearch}
                className="absolute right-1.5 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] touch-manipulation"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[var(--muted-foreground)]">
              {copy.quickQueriesLabel}
            </span>
            {copy.quickQueries.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => setQuery(chip.query)}
                className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--foreground)] transition-colors hover:border-[var(--foreground)]/40 touch-manipulation"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={copy.allCategories}>
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const label = category === 'all' ? copy.allCategories : copy.categories[category];
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex min-h-11 items-center rounded-lg border px-3.5 text-xs font-medium transition-colors touch-manipulation ${
                    active
                      ? 'border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]'
                      : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--muted-foreground)]">
            {copy.resultsCount.replace('{count}', String(filteredTerms.length))}
          </span>
        </div>
      </header>

      {/* 04 / Canonical Terms (shown high when searching, or right after atlas—let's keep numbered order clean, or show terms immediately when query/filter active) */}
      <section aria-labelledby="glossary-terms-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2
            id="glossary-terms-heading"
            className="text-xl font-semibold tracking-tight text-[var(--foreground)]"
          >
            {copy.termsHeading}
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">{copy.termsSubtitle}</p>
        </div>

        {filteredTerms.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center"
          >
            <BookOpen className="h-8 w-8 text-[var(--muted-foreground)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-base font-semibold text-[var(--foreground)]">{copy.emptyTitle}</p>
              <p className="text-sm text-[var(--muted-foreground)]">{copy.emptySubtitle}</p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {copy.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTerms.map((term) => {
              const isCopied = copiedSlug === term.slug;
              const summaryText = locale === 'vi' ? term.summaryVi : term.summary;
              const aliases = locale === 'vi' ? term.casualPhrasesVi : term.casualPhrases;

              return (
                <article
                  key={term.slug}
                  id={`term-${term.slug}`}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--foreground)]">
                          {term.canonicalName}
                        </h3>
                        <p className="font-mono text-xs text-[var(--muted-foreground)]">
                          {term.slug}
                        </p>
                      </div>
                      <span className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] uppercase text-[var(--muted-foreground)]">
                        {copy.categories[term.category] ?? term.category}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--foreground)]/90">
                      {summaryText}
                    </p>

                    {aliases.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                          {copy.casualAliasesLabel}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {aliases.map((phrase) => (
                            <span
                              key={phrase}
                              className="rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 text-xs text-[var(--muted-foreground)]"
                            >
                              {phrase}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <dl className="grid grid-cols-1 gap-2 border-t border-[var(--border)] pt-3 text-xs">
                      <div>
                        <dt className="font-mono font-semibold text-[var(--foreground)]">
                          {copy.whenToUseLabel}
                        </dt>
                        <dd className="text-[var(--muted-foreground)]">{term.whenToUse}</dd>
                      </div>
                      <div>
                        <dt className="font-mono font-semibold text-[var(--foreground)]">
                          {copy.avoidWhenLabel}
                        </dt>
                        <dd className="text-[var(--muted-foreground)]">{term.avoidWhen}</dd>
                      </div>
                      <div>
                        <dt className="font-mono font-semibold text-[var(--foreground)]">
                          {copy.a11yNotesLabel}
                        </dt>
                        <dd className="text-[var(--muted-foreground)]">{term.a11yNotes}</dd>
                      </div>
                      {term.confusedWith && term.confusedWith.length > 0 && (
                        <div>
                          <dt className="font-mono font-semibold text-[var(--foreground)]">
                            {copy.confusedWithLabel}
                          </dt>
                          <dd className="font-mono text-[var(--muted-foreground)]">
                            {term.confusedWith.join(', ')}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(term.slug, term.aiPrompt)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isCopied ? copy.copiedPrompt : copy.copyPrompt}
                    </button>

                    {term.recipeSlug && (
                      <a
                        href={`/recipes#${term.recipeSlug}`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 font-mono text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      >
                        {copy.viewRecipe}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 01 / Beyond UI/UX — 13 Discipline Atlas */}
      <section id="glossary-atlas" aria-labelledby="glossary-atlas-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h2
              id="glossary-atlas-heading"
              className="flex items-center gap-2 text-xl font-semibold tracking-tight text-[var(--foreground)]"
            >
              <Layers className="h-5 w-5 text-[var(--muted-foreground)]" aria-hidden="true" />
              {copy.disciplineHeading}
            </h2>
            <p className="max-w-3xl text-sm text-[var(--muted-foreground)]">
              {copy.disciplineSubtitle}
            </p>
          </div>
          {selectedDiscipline && (
            <button
              type="button"
              onClick={() => setSelectedDiscipline(null)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--foreground)] touch-manipulation"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.resetFilters}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dataset.disciplines.map((disc) => {
            const active = selectedDiscipline === disc.id;
            return (
              <article
                key={disc.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                  active
                    ? 'border-[var(--foreground)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--border)] bg-[var(--card)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--foreground)]">{disc.name}</h3>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedDiscipline((prev) => (prev === disc.id ? null : disc.id))
                      }
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs font-medium text-[var(--foreground)] hover:border-[var(--foreground)]/40 touch-manipulation"
                    >
                      {disc.shortName}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {locale === 'vi' ? disc.summaryVi : disc.summary}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[var(--border)] pt-2.5 text-xs">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                    {copy.principlesLabel}
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-[var(--muted-foreground)]">
                    {disc.keyPrinciples.map((principle) => (
                      <li key={principle}>{principle}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 02 / Interactive Mini-Specimens */}
      <section aria-labelledby="glossary-specimens-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2
            id="glossary-specimens-heading"
            className="flex items-center gap-2 text-xl font-semibold tracking-tight text-[var(--foreground)]"
          >
            <Sparkles className="h-5 w-5 text-[var(--muted-foreground)]" aria-hidden="true" />
            {copy.specimensHeading}
          </h2>
          <p className="max-w-3xl text-sm text-[var(--muted-foreground)]">
            {copy.specimensSubtitle}
          </p>
        </div>

        <GlossarySpecimens copy={copy.specimenLabels} />
      </section>

      {/* 03 / Disambiguation Matrix ("vs.") */}
      <section aria-labelledby="glossary-disambiguation-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2
            id="glossary-disambiguation-heading"
            className="text-xl font-semibold tracking-tight text-[var(--foreground)]"
          >
            {copy.disambiguationHeading}
          </h2>
          <p className="max-w-3xl text-sm text-[var(--muted-foreground)]">
            {copy.disambiguationSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {dataset.disambiguations.map((item) => (
            <article
              key={item.id}
              className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[var(--foreground)]">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {locale === 'vi' ? item.summaryVi : item.summary}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {item.differences.map((diff) => {
                  const entries = Object.entries(diff).filter(([k]) => k !== 'term');
                  return (
                    <div
                      key={diff.term}
                      className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-xs"
                    >
                      <p className="font-mono font-semibold text-[var(--foreground)]">{diff.term}</p>
                      {entries.map(([field, val]) => (
                        <p key={field} className="text-[var(--muted-foreground)]">
                          <span className="font-mono text-[11px] uppercase text-[var(--foreground)]/80">
                            {field}:{' '}
                          </span>
                          {val}
                        </p>
                      ))}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
