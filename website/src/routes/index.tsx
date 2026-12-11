import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Layers, ShieldCheck } from 'lucide-react';
import { FIXTURES, RECIPES, REFERENCES, SKILL_VERSION } from '@/generated/content';

export const Route = createFileRoute('/')({
  component: HomeStubPage,
});

function HomeStubPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          Precision Lab UI v{SKILL_VERSION}
        </p>
        <h1 className="font-site-display text-3xl font-bold tracking-tight sm:text-5xl">
          Obsidian Dark &amp; Crisp Light{' '}
          <span className="brand-gradient-text">Swiss Editorial System</span>
        </h1>
        <p className="max-w-2xl text-base text-[var(--text-muted)]">
          Object-first Admin Ops UX, compositor-only motion primitives, and 8-rule static UI auditing.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/recipes"
            className="brand-gradient-surface inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white"
          >
            <span>Explore Recipes</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          <Link
            to="/audit"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)]"
          >
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            <span>Static Audit</span>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
            <Layers className="h-4 w-4" strokeWidth={1.75} />
            <span>RECIPES</span>
          </div>
          <p className="mt-2 font-site-display text-2xl font-semibold tabular-nums">
            {RECIPES.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
            <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            <span>REFERENCES</span>
          </div>
          <p className="mt-2 font-site-display text-2xl font-semibold tabular-nums">
            {REFERENCES.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            <span>AUDIT FIXTURES</span>
          </div>
          <p className="mt-2 font-site-display text-2xl font-semibold tabular-nums">
            {FIXTURES.length}
          </p>
        </div>
      </section>
    </div>
  );
}
