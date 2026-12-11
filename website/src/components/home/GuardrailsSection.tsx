import { Link } from '@tanstack/react-router';
import { AlertTriangle, ArrowRight, ShieldAlert, Terminal } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { SectionHeader } from './HomePrimitives';
import { HOME_COPY } from './home-copy';

export function GuardrailsSection() {
  const { locale } = useI18n();
  const copy = HOME_COPY[locale].guardrails;

  return (
    <section aria-labelledby="guardrails-heading" className="space-y-6">
      <SectionHeader
        index={copy.index}
        title={copy.title}
        subtitle={copy.subtitle}
        action={
          <Link
            to="/audit"
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            <span>{copy.cta}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        }
      />

      <div className="overflow-x-auto overscroll-x-contain max-w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <table id="guardrails-heading" className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <th scope="col" className="px-4 py-3 font-medium">
                {copy.colRule}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {copy.colMode}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {copy.colSeverity}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {copy.colCatches}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
            {copy.rules.map((rule) => {
              const isError = rule.severity === 'error';
              return (
                <tr
                  key={rule.id}
                  className="transition-colors hover:bg-[var(--surface-canvas)]/60"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-[var(--text-primary)]">
                    {rule.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
                      {rule.mode === 'static' ? copy.staticMode : copy.liveMode}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 uppercase ${
                        isError
                          ? 'border-red-500/30 bg-red-500/10 text-red-500 dark:text-red-400'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isError ? (
                        <ShieldAlert className="h-3 w-3" strokeWidth={1.75} />
                      ) : (
                        <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                      )}
                      {rule.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {rule.catches}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
