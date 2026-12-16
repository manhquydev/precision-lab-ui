import { useMemo, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  FolderTree,
  Search,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { StatusPill } from '@/components/chrome/StatusPill';
import { useToast } from '@/components/chrome/ToastProvider';
import { getProjectDocs } from '@/components/docs/docs-data';
import { CinematicWordmark } from '@/components/home/HomePrimitives';
import { RECIPE_META, REFERENCE_META, SKILL_VERSION } from '@/generated/meta';
import { normalizeVietnamese, useI18n, type Locale } from '@/lib/i18n';

const SKILL_INSTALL_CMD = 'npx skills add manhquydev/precision-lab-ui';
const GITHUB_REPO_URL = 'https://github.com/manhquydev/precision-lab-ui';

export const TOKENS_NAV_LABELS: Record<Locale, string> = {
  en: 'Tokens',
  vi: 'Token',
  zh: '设计令牌',
  ja: 'トークン',
  ko: '토큰',
  es: 'Tokens',
};

export function EditorialFooter() {
  const { locale, t } = useI18n();
  const { toast } = useToast();
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [treeOpen, setTreeOpen] = useState(false);
  const [treeQuery, setTreeQuery] = useState('');
  const isComposingRef = useRef(false);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(SKILL_INSTALL_CMD);
      setCopiedCmd(true);
      toast({ title: t.chrome.copiedToast, tone: 'success' });
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const normalizedQuery = useMemo(() => normalizeVietnamese(treeQuery), [treeQuery]);

  const routeEntries = useMemo(
    () => [
      { path: '/', label: t.nav.overview, to: '/' as const },
      { path: '/tokens', label: TOKENS_NAV_LABELS[locale], href: '/tokens' },
      { path: '/recipes', label: t.nav.recipes, to: '/recipes' as const },
      { path: '/audit', label: t.nav.audit, to: '/audit' as const },
      { path: '/glossary', label: t.nav.glossary, to: '/glossary' as const },
      { path: '/docs', label: t.nav.docs, to: '/docs' as const },
    ],
    [locale, t]
  );

  const filteredRoutes = useMemo(() => {
    if (!normalizedQuery) return routeEntries;
    return routeEntries.filter((item) =>
      normalizeVietnamese(`${item.path} ${item.label}`).includes(normalizedQuery)
    );
  }, [routeEntries, normalizedQuery]);

  const allDocs = useMemo(
    () => [
      ...getProjectDocs(locale).map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        summary: doc.summary,
        displayName: doc.filename,
      })),
      ...REFERENCE_META.map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        summary: doc.summary,
        displayName: `${doc.slug}.md`,
      })),
    ],
    [locale]
  );

  const filteredDocs = useMemo(() => {
    if (!normalizedQuery) return allDocs;
    return allDocs.filter((doc) =>
      normalizeVietnamese(`${doc.slug} ${doc.title} ${doc.summary}`).includes(normalizedQuery)
    );
  }, [allDocs, normalizedQuery]);

  const filteredRecipes = useMemo(() => {
    if (!normalizedQuery) return RECIPE_META;
    return RECIPE_META.filter((recipe) =>
      normalizeVietnamese(`${recipe.slug} ${recipe.name} ${recipe.description}`).includes(
        normalizedQuery
      )
    );
  }, [normalizedQuery]);

  const hasTreeMatches =
    filteredRoutes.length > 0 || filteredDocs.length > 0 || filteredRecipes.length > 0;

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        {/* Architectural CTA Band */}
        <section
          aria-label={t.footer.ctaEyebrow}
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--brand-primary)]">
                {t.footer.ctaEyebrow}
              </p>
              <h2 className="font-site-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {t.footer.ctaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t.footer.ctaSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/audit"
                className="brand-gradient-surface inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 text-sm font-medium text-[var(--on-brand-gradient)] transition-opacity hover:opacity-95"
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                <span>{t.footer.ctaAudit}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <Link
                to="/docs"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <span>{t.footer.ctaDocs}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 4-Column Responsive Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand + Install Copy */}
          <div className="min-w-0 space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {t.footer.colBrandTitle}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.footer.tagline}</p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1.5 pl-3">
              <div className="flex min-w-0 items-center gap-2">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <code className="truncate font-mono text-[11px] text-[var(--text-primary)]">
                  {SKILL_INSTALL_CMD}
                </code>
              </div>
              <button
                type="button"
                onClick={handleCopyInstall}
                aria-label={copiedCmd ? t.footer.copiedInstall : t.footer.copyInstall}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-[11px] text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                {copiedCmd ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          {/* Column 2: Site Navigation */}
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {t.footer.colNavTitle}
            </p>
            <ul className="space-y-1 text-sm">
              {routeEntries.map((item) => (
                <li key={item.path}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="inline-flex min-h-[44px] items-center text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: MCP & Standards */}
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {t.footer.colStandardsTitle}
            </p>
            <ul className="space-y-1 text-sm">
              <li>
                <a
                  href="/llms.txt"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.llmsIndex}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href="/llms-full.txt"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>/llms-full.txt</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>/sitemap.xml</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.githubRepo}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li className="pt-1 font-mono text-xs text-[var(--text-muted)]">
                {t.footer.mcpSpec}
              </li>
            </ul>
          </div>

          {/* Column 4: Ecosystem & Endpoints */}
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {t.footer.colEcosystemTitle}
            </p>
            <ul className="space-y-1 text-sm">
              <li>
                <a
                  href="/mcp"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.mcpEndpoint}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href="/r/registry.json"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.registryIndex}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO_URL}/blob/main/CHANGELOG.md`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.changelogLink}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{t.footer.issuesLink}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Collapsible $ tree ./precision-lab-ui Explorer */}
        <div className="py-6">
          <button
            type="button"
            aria-expanded={treeOpen}
            onClick={() => setTreeOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            <FolderTree className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{t.footer.treeToggle}</span>
            {treeOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            )}
          </button>

          {treeOpen && (
            <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 space-y-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={treeQuery}
                  onChange={(e) => setTreeQuery(e.target.value)}
                  onCompositionStart={() => {
                    isComposingRef.current = true;
                  }}
                  onCompositionEnd={(e) => {
                    isComposingRef.current = false;
                    setTreeQuery(e.currentTarget.value);
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      (e.nativeEvent.isComposing || e.keyCode === 229 || isComposingRef.current)
                    ) {
                      e.preventDefault();
                    }
                  }}
                  placeholder={t.footer.treeSearchPlaceholder}
                  aria-label={t.footer.treeSearchPlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pl-9 pr-3 font-mono text-base md:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              {!hasTreeMatches ? (
                <p className="font-mono text-xs text-[var(--text-muted)]">{t.footer.treeEmpty}</p>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 font-mono text-xs">
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.footer.treeRoutesLabel}
                    </p>
                    <ul className="space-y-1">
                      {filteredRoutes.map((route) => (
                        <li key={route.path}>
                          {route.to ? (
                            <Link
                              to={route.to}
                              className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                            >
                              <span className="text-[var(--text-muted)]">├──</span>
                              <span>{route.path}</span>
                              <span className="text-[var(--text-muted)]">({route.label})</span>
                            </Link>
                          ) : (
                            <a
                              href={route.href}
                              className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                            >
                              <span className="text-[var(--text-muted)]">├──</span>
                              <span>{route.path}</span>
                              <span className="text-[var(--text-muted)]">({route.label})</span>
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.footer.treeDocsLabel}
                    </p>
                    <ul className="space-y-1">
                      {filteredDocs.map((doc) => (
                        <li key={doc.slug}>
                          <Link
                            to="/docs/$slug"
                            params={{ slug: doc.slug }}
                            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                          >
                            <span className="text-[var(--text-muted)]">├──</span>
                            <span className="truncate">{doc.displayName}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.footer.treeRecipesLabel}
                    </p>
                    <ul className="space-y-1">
                      {filteredRecipes.map((recipe) => (
                        <li key={recipe.slug}>
                          <Link
                            to="/recipes"
                            hash={recipe.slug}
                            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                          >
                            <span className="text-[var(--text-muted)]">├──</span>
                            <span className="truncate">{recipe.filename}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Full-Bleed Viewport-gated Cinematic Wordmark + Legal Bar */}
      <div className="w-full border-t border-[var(--border-hairline)]">
        <CinematicWordmark variant="monolith" wordmark="PRECISION LAB" className="px-4" />
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 pb-8 pt-2 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:pl-6 sm:pr-16">
          <p>{t.footer.tagline}</p>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono tabular-nums">
              {t.brand} v{SKILL_VERSION} - {t.footer.license}
            </p>
            <StatusPill />
          </div>
        </div>
      </div>
    </footer>
  );
}
