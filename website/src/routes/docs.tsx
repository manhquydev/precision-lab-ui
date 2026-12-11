import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { REFERENCES } from '@/generated/content';

export const Route = createFileRoute('/docs')({
  component: DocsStubLayout,
});

function DocsStubLayout() {
  return (
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
      <nav aria-label="Documentation" className="space-y-1">
        {REFERENCES.map((doc) => (
          <Link
            key={doc.slug}
            to="/docs/$slug"
            params={{ slug: doc.slug }}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
          >
            {doc.title}
          </Link>
        ))}
      </nav>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
