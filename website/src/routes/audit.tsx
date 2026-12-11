import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { FIXTURES } from '@/generated/content';
import { auditContent } from '@/lib/audit-engine';

export const Route = createFileRoute('/audit')({
  component: AuditStubPage,
});

function AuditStubPage() {
  const [selectedId, setSelectedId] = useState(FIXTURES[0]?.id ?? '');
  const selected = FIXTURES.find((f) => f.id === selectedId) ?? FIXTURES[0];
  const result = selected ? auditContent(selected.code, selected.filename) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-site-display text-2xl font-bold">Static UI Audit</h1>
        <p className="text-sm text-[var(--text-muted)]">
          8-rule static UI auditor running in pure TypeScript.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FIXTURES.map((fixture) => (
          <button
            key={fixture.id}
            type="button"
            onClick={() => setSelectedId(fixture.id)}
            className={`min-h-11 rounded-lg border px-3 font-mono text-xs ${
              selectedId === fixture.id
                ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]'
            }`}
          >
            {fixture.id}
          </button>
        ))}
      </div>

      {result && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 font-mono text-xs">
          <p>
            {result.file}: {result.errors} error(s), {result.warnings} warning(s)
          </p>
        </div>
      )}
    </div>
  );
}
