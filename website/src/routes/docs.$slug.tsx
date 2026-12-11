import { createFileRoute } from '@tanstack/react-router';
import { REFERENCES } from '@/generated/content';

export const Route = createFileRoute('/docs/$slug')({
  component: DocSlugStubPage,
});

function DocSlugStubPage() {
  const { slug } = Route.useParams();
  const doc = REFERENCES.find((item) => item.slug === slug) ?? REFERENCES[0];

  if (!doc) {
    return <p className="text-sm text-[var(--text-muted)]">Document not found.</p>;
  }

  return (
    <article className="space-y-4">
      <h1 className="font-site-display text-2xl font-bold">{doc.title}</h1>
      <p className="text-sm text-[var(--text-muted)]">{doc.summary}</p>
      <pre className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 font-mono text-xs">
        {doc.content.slice(0, 600)}
      </pre>
    </article>
  );
}
