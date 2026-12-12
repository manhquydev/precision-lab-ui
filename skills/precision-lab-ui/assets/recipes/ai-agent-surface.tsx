/**
 * Precision Lab Recipe: AI Agent Surface
 * Includes: AiThinkingIndicator, ToolCallTracePill, InlineCitationChip,
 *           AiStreamingMessageCard
 * Framework-port notes:
 * - Uses compositor-only opacity/transform animations guarded by motion-reduce.
 * - Zero UI emojis, zero mobile backdrop-blur, >= 44px touch targets on all
 *   interactive pills/citations, and semantic contrast tokens.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight, FileText, Terminal } from 'lucide-react';

export interface ToolTraceItem {
  id: string;
  label: string;
  status: 'running' | 'done' | 'error';
  durationMs?: number;
  detail?: string;
}

export interface CitationItem {
  id: string;
  index: number;
  title: string;
  source: string;
  href?: string;
}

export function AiThinkingIndicator({
  label = 'Synthesizing response',
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)]"
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand-primary)] opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
      </span>
      <span className="font-mono tracking-tight">{label}</span>
    </div>
  );
}

export function ToolCallTracePill({ item }: { item: ToolTraceItem }) {
  const [expanded, setExpanded] = useState(false);
  const statusTone =
    item.status === 'done'
      ? 'text-emerald-500'
      : item.status === 'error'
        ? 'text-rose-500'
        : 'text-[var(--brand-primary)]';

  return (
    <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-[44px] w-full min-w-0 touch-manipulation items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors duration-150 hover:bg-[var(--surface-elevated)] motion-reduce:transition-none"
      >
        <span className="flex min-w-0 items-center gap-2">
          {item.status === 'done' ? (
            <Check className={`h-3.5 w-3.5 shrink-0 ${statusTone}`} strokeWidth={2} />
          ) : (
            <Terminal className={`h-3.5 w-3.5 shrink-0 ${statusTone}`} strokeWidth={1.8} />
          )}
          <span className="truncate font-mono font-medium text-[var(--text-primary)]">
            {item.label}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {typeof item.durationMs === 'number' ? <span>{item.durationMs}ms</span> : null}
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.8} />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          )}
        </span>
      </button>
      {expanded && item.detail ? (
        <div className="border-t border-[var(--border-hairline)] px-3 py-2 font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
          {item.detail}
        </div>
      ) : null}
    </div>
  );
}

export function InlineCitationChip({
  citation,
  onSelect,
}: {
  citation: CitationItem;
  onSelect?: (citation: CitationItem) => void;
}) {
  const content = (
    <>
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--brand-primary)] font-mono text-[11px] font-semibold tabular-nums text-[var(--brand-foreground)]">
        {citation.index}
      </span>
      <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
      <span className="max-w-[180px] truncate text-xs font-medium text-[var(--text-primary)]">
        {citation.title}
      </span>
      <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
        {citation.source}
      </span>
    </>
  );

  if (citation.href) {
    return (
      <a
        href={citation.href}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1.5 transition-colors duration-150 hover:border-[var(--brand-primary)] motion-reduce:transition-none"
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect?.(citation)}
      className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1.5 transition-colors duration-150 hover:border-[var(--brand-primary)] motion-reduce:transition-none"
    >
      {content}
    </button>
  );
}

export function AiStreamingMessageCard({
  modelLabel = 'precision-lab-v3',
  isStreaming = false,
  thinkingLabel,
  traces = [],
  citations = [],
  children,
}: {
  modelLabel?: string;
  isStreaming?: boolean;
  thinkingLabel?: string;
  traces?: ToolTraceItem[];
  citations?: CitationItem[];
  children: ReactNode;
}) {
  return (
    <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 sm:p-5">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
          <span className="truncate font-mono text-xs font-semibold tracking-tight text-[var(--text-primary)]">
            {modelLabel}
          </span>
        </div>
        {isStreaming ? (
          <AiThinkingIndicator label={thinkingLabel} />
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Verified
          </span>
        )}
      </header>

      {traces.length > 0 ? (
        <div className="mb-4 grid gap-2">
          {traces.map((trace) => (
            <ToolCallTracePill key={trace.id} item={trace} />
          ))}
        </div>
      ) : null}

      <div className="min-w-0 text-sm leading-relaxed text-[var(--text-primary)] [text-wrap:pretty]">
        {children}
      </div>

      {citations.length > 0 ? (
        <footer className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-hairline)] pt-3">
          {citations.map((citation) => (
            <InlineCitationChip key={citation.id} citation={citation} />
          ))}
        </footer>
      ) : null}
    </article>
  );
}
