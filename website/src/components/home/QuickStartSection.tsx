import { useState } from 'react';
import { ArrowRight, Info, Terminal } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { CopyMorphButton, SectionHeader } from './HomePrimitives';
import { HOME_COPY } from './home-copy';

export function QuickStartSection() {
  const { locale, t } = useI18n();
  const copy = HOME_COPY[locale].quickStart;
  const [activeId, setActiveId] = useState(copy.platforms[0].id);

  const activePlatform =
    copy.platforms.find((p) => p.id === activeId) ?? copy.platforms[0];

  return (
    <section aria-labelledby="quickstart-heading" className="space-y-6">
      <SectionHeader
        index={copy.index}
        title={copy.title}
        subtitle={copy.subtitle}
      />

      <div aria-label={copy.problemLanesTitle} className="space-y-3">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          {copy.problemLanesTitle}
        </p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {copy.problemLanes.map((lane) => (
            <div
              key={lane.id}
              data-testid={`problem-lane-${lane.id}`}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
            >
              <div className="space-y-2.5">
                <span className="inline-block rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  {lane.badge}
                </span>
                <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {lane.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  {lane.summary}
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-[var(--text-primary)]">
                    {lane.command}
                  </code>
                  <CopyMorphButton
                    value={lane.command}
                    label={copy.copyCmd}
                    copiedLabel={t.footer.copiedInstall}
                    className="min-h-11 min-w-11 shrink-0 touch-manipulation"
                  />
                </div>
                <a
                  href={lane.href}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--brand-primary)] bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  <span>{lane.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6">
        <div
          role="tablist"
          aria-label={copy.title}
          className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-4"
        >
          {copy.platforms.map((platform) => {
            const selected = platform.id === activePlatform.id;
            return (
              <button
                key={platform.id}
                type="button"
                role="tab"
                id={`platform-tab-${platform.id}`}
                aria-selected={selected}
                aria-controls={`platform-panel-${platform.id}`}
                onClick={() => setActiveId(platform.id)}
                className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{platform.label}</span>
                <span className="rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                  {platform.badge}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`platform-panel-${activePlatform.id}`}
          aria-labelledby={`platform-tab-${activePlatform.id}`}
          className="mt-5 space-y-4"
        >
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3 px-1">
              <Terminal
                className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                strokeWidth={1.75}
              />
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--text-primary)] sm:text-sm">
                {activePlatform.command}
              </code>
            </div>
            <CopyMorphButton
              value={activePlatform.command}
              label={copy.copyCmd}
              copiedLabel={t.footer.copiedInstall}
            />
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            {activePlatform.detail}
          </p>

          <div className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-secondary)]"
              strokeWidth={1.75}
            />
            <div className="space-y-1 text-xs leading-relaxed text-[var(--text-muted)]">
              <p className="font-mono font-medium uppercase tracking-wider text-[var(--text-primary)]">
                {copy.noteTitle}
              </p>
              <p>{copy.noteBody}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-primary)]">
                {copy.starterPrompt.title}
              </p>
              <CopyMorphButton
                value={copy.starterPrompt.prompt}
                label={copy.starterPrompt.copyLabel}
                copiedLabel={t.footer.copiedInstall}
                className="min-h-11 min-w-11 touch-manipulation"
              />
            </div>
            <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              {copy.starterPrompt.prompt}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              {copy.starterPrompt.note}
            </p>
            <div className="pt-1">
              <a
                href="/tokens?tab=brief"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--brand-primary)] bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <span>{copy.briefBuilderCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
