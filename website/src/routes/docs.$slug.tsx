import { useEffect, useMemo, useRef, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/chrome/Breadcrumbs';
import { ScrollSpyToc } from '@/components/chrome/ScrollSpyToc';
import { extractMarkdownHeadings, MarkdownReader } from '@/components/docs/MarkdownReader';
import { getDocsCopy, getLocalizedReference, getProjectDocs } from '@/components/docs/docs-data';
import { REFERENCES } from '@/generated/content';
import { useI18n } from '@/lib/i18n';

export const Route = createFileRoute('/docs/$slug')({
  component: DocSlugPage,
});

function DocSlugPage() {
  const { slug } = Route.useParams();
  const { locale, t } = useI18n();
  const copy = getDocsCopy(locale);

  const projectDocs = getProjectDocs(locale);
  const allDocs = useMemo(
    () => [
      ...projectDocs.map((doc) => ({
        slug: doc.slug,
        filename: doc.filename,
        lineCount: doc.lineCount,
        content: doc.content,
        localized: { title: doc.title, summary: doc.summary },
      })),
      ...REFERENCES.map((doc) => ({
        slug: doc.slug,
        filename: doc.filename,
        lineCount: doc.lineCount,
        content: doc.content,
        localized: getLocalizedReference(doc.slug, locale, doc.title, doc.summary),
      })),
    ],
    [locale, projectDocs]
  );

  const index = allDocs.findIndex((item) => item.slug === slug);
  const doc = index >= 0 ? allDocs[index] : undefined;
  const tocItems = useMemo(
    () => (doc ? extractMarkdownHeadings(doc.content) : []),
    [doc]
  );

  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setCopiedMarkdown(false);
  }, [slug]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (doc) {
      document.title = `${doc.localized.title} — Precision Lab UI Docs`;
    } else {
      document.title = 'Document Not Found — Precision Lab UI Docs';
    }
  }, [doc]);

  async function handleCopyMarkdown(content: string) {
    try {
      await navigator.clipboard?.writeText(content);
      setCopiedMarkdown(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedMarkdown(false);
      }, 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  if (!doc) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[var(--text-muted)]">{copy.notFound}</p>
        <Link
          to="/docs"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.backToOverview}</span>
        </Link>
      </div>
    );
  }

  const prevDoc = index > 0 ? allDocs[index - 1] : null;
  const nextDoc = index < allDocs.length - 1 ? allDocs[index + 1] : null;
  const localized = doc.localized;

  return (
    <article className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t.nav.overview, to: '/' },
          { label: t.nav.docs, to: '/docs' },
          { label: localized.title },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <Link
          to="/docs"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{copy.backToOverview}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
          <span>{doc.filename}</span>
          <span>/</span>
          <span className="tabular-nums">
            {doc.lineCount} {copy.linesLabel}
          </span>
          <button
            type="button"
            onClick={() => void handleCopyMarkdown(doc.content)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--surface-muted)]"
          >
            {copiedMarkdown ? (
              <Check className="h-3.5 w-3.5 text-[var(--color-verdict-pass)]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>{copiedMarkdown ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <a
            href={`/md/${doc.slug}.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--surface-muted)]"
          >
            <span>Raw .md</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        </div>
      </div>

      {locale !== 'en' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-primary)]">
            {copy.viSummaryBadge}
          </p>
          <p className="mt-1 font-site-display text-base font-semibold text-[var(--text-primary)]">
            {localized.title}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            {localized.summary}
          </p>
        </div>
      )}

      <div className={tocItems.length > 0 ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-8' : ''}>
        <ScrollSpyToc items={tocItems} />
        <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-1">
          <MarkdownReader content={doc.content} />
        </div>
      </div>

      <nav
        aria-label="Specification pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6"
      >
        {prevDoc ? (
          <Link
            to="/docs/$slug"
            params={{ slug: prevDoc.slug }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              {copy.prevSpec}: {prevDoc.localized.title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {nextDoc && (
          <Link
            to="/docs/$slug"
            params={{ slug: nextDoc.slug }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <span>
              {copy.nextSpec}: {nextDoc.localized.title}
            </span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        )}
      </nav>
    </article>
  );
}
