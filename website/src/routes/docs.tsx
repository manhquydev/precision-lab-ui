import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router';
import { BookOpen, Terminal } from 'lucide-react';
import { DocsOverview } from '@/components/docs/DocsOverview';
import { getDocsCopy, REFERENCE_LOCALIZED } from '@/components/docs/docs-data';
import { REFERENCES } from '@/generated/content';
import { useI18n } from '@/lib/i18n';

export const Route = createFileRoute('/docs')({
  component: DocsLayout,
});

function DocsLayout() {
  const { locale } = useI18n();
  const copy = getDocsCopy(locale);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isOverview = pathname === '/docs' || pathname === '/docs/';

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_1fr]">
      <aside className="space-y-4 md:border-r md:border-[var(--border-hairline)] md:pr-6">
        <nav aria-label="Documentation" className="space-y-1">
          <Link
            to="/docs"
            className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
              isOverview
                ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Terminal className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{copy.navOverview}</span>
          </Link>

          <p className="px-3 pt-4 pb-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.navReferences}
          </p>

          {REFERENCES.map((doc) => {
            const vi = REFERENCE_LOCALIZED[doc.slug];
            const active = pathname === `/docs/${doc.slug}`;
            return (
              <Link
                key={doc.slug}
                to="/docs/$slug"
                params={{ slug: doc.slug }}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] font-medium text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="line-clamp-2">
                  {locale === 'vi' && vi ? vi.titleVi : doc.title}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0">{isOverview ? <DocsOverview /> : <Outlet />}</div>
    </div>
  );
}
