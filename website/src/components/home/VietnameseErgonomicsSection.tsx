import { useState } from 'react';
import { CheckCircle2, Search, Smartphone, Type } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { SectionHeader } from './HomePrimitives';
import { HOME_COPY } from './home-copy';

export function VietnameseErgonomicsSection() {
  const { locale } = useI18n();
  const copy = HOME_COPY[locale].ergonomics;
  const [sampleInput, setSampleInput] = useState('');

  return (
    <section aria-labelledby="ergonomics-heading" className="space-y-6">
      <SectionHeader
        index={copy.index}
        title={copy.title}
        subtitle={copy.subtitle}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <h3
                  id="ergonomics-heading"
                  className="font-site-display text-base font-semibold text-[var(--text-primary)]"
                >
                  {copy.proseTitle}
                </h3>
                <span className="rounded border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--brand-primary)]">
                  {copy.proseSpecimenBadge}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {copy.proseMeta}
              </span>
            </div>

            <div
              lang="vi"
              className="prose mt-4 max-w-none text-sm text-[var(--text-primary)]"
              style={{ fontFamily: 'var(--font-vietnamese)' }}
            >
              <p>{copy.proseParagraph1}</p>
              <p>{copy.proseParagraph2}</p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <h3 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.currencyTitle}
              </h3>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {copy.currencyNote}
              </span>
            </div>

            <div className="mt-4 divide-y divide-[var(--border-hairline)]">
              {copy.currencyRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-sm text-[var(--text-primary)]">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
                      {row.amount}
                    </span>
                    <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
              <Smartphone className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
              <h3 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.checklistTitle}
              </h3>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="ergonomics-proof-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
              >
                {copy.inputLabel}
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3">
                <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                <input
                  id="ergonomics-proof-input"
                  type="search"
                  value={sampleInput}
                  onChange={(e) => setSampleInput(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  className="min-h-11 w-full bg-transparent text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>
            </div>

            <ul className="space-y-3">
              {copy.checklist.map((item) => (
                <li
                  key={item.rule}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                      <CheckCircle2
                        className="h-4 w-4 text-[var(--brand-secondary)]"
                        strokeWidth={1.75}
                      />
                      {item.metric}
                    </span>
                    <code className="font-mono text-[11px] text-[var(--brand-primary)]">
                      {item.rule}
                    </code>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
