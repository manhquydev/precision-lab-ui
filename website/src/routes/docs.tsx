import { useEffect, useState } from 'react';
import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import { BookOpen, ChevronDown, Terminal } from 'lucide-react';
import { DocsOverview } from '@/components/docs/DocsOverview';
import { getDocsCopy, getLocalizedReference, getProjectDocs } from '@/components/docs/docs-data';
import { REFERENCES } from '@/generated/content';
import { useI18n } from '@/lib/i18n';

export const Route = createFileRoute('/docs')({
  head: () => ({
    meta: [
      { title: 'Documentation — Precision Lab UI' },
      { property: 'og:title', content: 'Documentation — Precision Lab UI' },
    ],
  }),
  component: DocsLayout,
});

function DocsLayout() {
  const { locale } = useI18n();
  const copy = getDocsCopy(locale);
  const projectDocs = getProjectDocs(locale);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isOverview = pathname === '/docs' || pathname === '/docs/';
  const [mobileNavOpen, setMobileNavOpen] = useState(isOverview);

  useEffect(() => {
    setMobileNavOpen(isOverview);
  }, [isOverview, pathname]);

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_1fr]">
      <aside className="space-y-4 md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain md:border-r md:border-[var(--border-hairline)] md:pr-4">
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-expanded={mobileNavOpen}
          aria-controls="docs-sidebar-nav"
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] md:hidden"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{copy.mobileNavToggle}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
              mobileNavOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={1.75}
          />
        </button>

        <nav
          id="docs-sidebar-nav"
          aria-label="Documentation"
          className={`${mobileNavOpen ? 'block' : 'hidden'} space-y-1 md:block`}
        >
          <Link
            to="/docs"
            aria-current={isOverview ? 'page' : undefined}
            onClick={() => setMobileNavOpen(false)}
            className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
              isOverview
                ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Terminal className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{copy.navOverview}</span>
          </Link>

          {projectDocs.length > 0 && (
            <>
              <p className="px-3 pt-4 pb-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.navProjectDocs}
              </p>

              {projectDocs.map((doc) => {
                const active = pathname === `/docs/${doc.slug}`;
                return (
                  <Link
                    key={doc.slug}
                    to="/docs/$slug"
                    params={{ slug: doc.slug }}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] font-medium text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    <span className="line-clamp-2">{doc.title}</span>
                  </Link>
                );
              })}
            </>
          )}

          <p className="px-3 pt-4 pb-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.navReferences}
          </p>

          {REFERENCES.map((doc) => {
            const localized = getLocalizedReference(doc.slug, locale, doc.title, doc.summary);
            const active = pathname === `/docs/${doc.slug}`;
            return (
              <Link
                key={doc.slug}
                to="/docs/$slug"
                params={{ slug: doc.slug }}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileNavOpen(false)}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] font-medium text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="line-clamp-2">{localized.title}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0">{isOverview ? <DocsOverview /> : <Outlet />}</div>
    </div>
  );
}
