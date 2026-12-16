/**
 * Precision Lab Recipe: AI Approval & Diff Review
 * Includes: AiApprovalAndDiffReview
 *
 * Guidelines:
 * - Zero UI emojis; crisp 1.75px Lucide stroke icons only.
 * - Zero hardcoded polarity hexes; token-pure CSS variables only.
 * - Semantic diff markers (+/-) with accessible sr-only labels (never color-only).
 * - Keyboard shortcuts (A approve, R reject, E request revision) guarding input/textarea/select/contentEditable and IME composition.
 * - All buttons >= 44x44px (min-h-11 min-w-11 touch-manipulation) with explicit type="button".
 */
'use client';

import { useCallback, useEffect, useId, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Columns2,
  FileDiff,
  MessageSquarePlus,
  RotateCcw,
  Rows2,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';

export type RiskLevel = 'standard' | 'elevated' | 'destructive';
export type DiffViewMode = 'unified' | 'split';
export type ProposalDecision = 'pending' | 'approved' | 'rejected' | 'revision_requested';

export interface DiffLine {
  id: string;
  type: 'context' | 'add' | 'remove';
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface AiApprovalAndDiffReviewProps {
  title?: string;
  agentName?: string;
  filePath?: string;
  summary?: string;
  riskLevel?: RiskLevel;
  lines?: DiffLine[];
  initialViewMode?: DiffViewMode;
  onApprove?: (note: string) => void;
  onReject?: (note: string) => void;
  onRequestRevision?: (note: string) => void;
  onRollback?: () => void;
}

const DEFAULT_DIFF_LINES: DiffLine[] = [
  { id: 'l1', type: 'context', oldLine: 41, newLine: 41, content: 'export async function rotateEdgeSigningKey(tenantId: string) {' },
  { id: 'l2', type: 'remove', oldLine: 42, content: '  const ttlSeconds = 86400 * 30;' },
  { id: 'l3', type: 'add', newLine: 42, content: '  const ttlSeconds = 86400 * 7; // Enforce 7-day rotation window' },
  { id: 'l4', type: 'add', newLine: 43, content: '  await auditLog.record({ action: "key.rotate", tenantId, ttlSeconds });' },
  { id: 'l5', type: 'context', oldLine: 43, newLine: 44, content: '  return issueTokenPair(tenantId, ttlSeconds);' },
  { id: 'l6', type: 'context', oldLine: 44, newLine: 45, content: '}' },
];

const RISK_META: Record<RiskLevel, { label: string; badgeClass: string }> = {
  standard: {
    label: 'Standard risk',
    badgeClass: 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]',
  },
  elevated: {
    label: 'Elevated risk',
    badgeClass: 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]',
  },
  destructive: {
    label: 'Destructive',
    badgeClass: 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--surface-canvas)]',
  },
};

function RiskIcon({ level }: { level: RiskLevel }) {
  if (level === 'destructive') {
    return <ShieldAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (level === 'elevated') {
    return <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
  return <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
}

export function AiApprovalAndDiffReview({
  title = 'Shorten edge signing key TTL and emit audit event',
  agentName = 'security-patch-agent',
  filePath = 'src/server/auth/signing-keys.ts',
  summary = 'Reduces signing key lifetime from 30 days to 7 days and records a structured audit trail entry.',
  riskLevel = 'elevated',
  lines = DEFAULT_DIFF_LINES,
  initialViewMode = 'unified',
  onApprove,
  onReject,
  onRequestRevision,
  onRollback,
}: AiApprovalAndDiffReviewProps) {
  const headingId = useId();
  const noteId = useId();
  const [viewMode, setViewMode] = useState<DiffViewMode>(initialViewMode);
  const [decision, setDecision] = useState<ProposalDecision>('pending');
  const [revisionNote, setRevisionNote] = useState('');

  const handleApprove = useCallback(() => {
    setDecision('approved');
    onApprove?.(revisionNote.trim());
  }, [onApprove, revisionNote]);

  const handleReject = useCallback(() => {
    setDecision('rejected');
    onReject?.(revisionNote.trim());
  }, [onReject, revisionNote]);

  const handleRequestRevision = useCallback(() => {
    setDecision('revision_requested');
    onRequestRevision?.(revisionNote.trim());
  }, [onRequestRevision, revisionNote]);

  const handleRollback = useCallback(() => {
    setDecision('pending');
    onRollback?.();
  }, [onRollback]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }

      const key = event.key.toLowerCase();
      if (key === 'a') {
        event.preventDefault();
        handleApprove();
      } else if (key === 'r') {
        event.preventDefault();
        handleReject();
      } else if (key === 'e') {
        event.preventDefault();
        handleRequestRevision();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleApprove, handleReject, handleRequestRevision]);

  function handleNoteKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      handleRequestRevision();
    }
  }

  const additions = lines.filter((l) => l.type === 'add').length;
  const deletions = lines.filter((l) => l.type === 'remove').length;
  const risk = RISK_META[riskLevel];

  return (
    <section
      aria-labelledby={headingId}
      data-slot="ai-approval-and-diff-review"
      data-state={decision}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
              <FileDiff className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">{agentName}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${risk.badgeClass}`}
            >
              <RiskIcon level={riskLevel} />
              <span>{risk.label}</span>
            </span>
          </div>

          <h3 id={headingId} className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            {title}
          </h3>
          <p className="text-sm text-[var(--text-muted)]">{summary}</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1" role="group" aria-label="Diff view mode">
          <button
            type="button"
            aria-pressed={viewMode === 'unified'}
            onClick={() => setViewMode('unified')}
            className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              viewMode === 'unified'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Rows2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Unified</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'split'}
            onClick={() => setViewMode('split')}
            className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              viewMode === 'split'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Split</span>
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2 font-mono text-xs text-[var(--text-muted)]">
          <span className="min-w-0 truncate">{filePath}</span>
          <div className="flex items-center gap-3 tabular-nums">
            <span>+{additions} added</span>
            <span>-{deletions} removed</span>
          </div>
        </div>

        {viewMode === 'unified' ? (
          <div className="overflow-x-auto font-mono text-xs" role="region" aria-label="Unified code diff">
            {lines.map((line) => {
              const marker = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
              const srLabel =
                line.type === 'add'
                  ? 'Added line'
                  : line.type === 'remove'
                    ? 'Removed line'
                    : 'Context line';
              const rowAccent =
                line.type === 'add'
                  ? 'border-l-2 border-l-[var(--brand-primary)] bg-[var(--surface-elevated)] font-medium text-[var(--text-primary)]'
                  : line.type === 'remove'
                    ? 'border-l-2 border-l-[var(--text-muted)] bg-[var(--surface-canvas)] text-[var(--text-muted)] line-through'
                    : 'text-[var(--text-primary)]';

              return (
                <div key={line.id} className={`flex min-w-max items-stretch px-3 py-1 ${rowAccent}`}>
                  <span className="w-8 shrink-0 select-none tabular-nums text-[var(--text-muted)]">
                    {line.oldLine ?? ''}
                  </span>
                  <span className="w-8 shrink-0 select-none tabular-nums text-[var(--text-muted)]">
                    {line.newLine ?? ''}
                  </span>
                  <span className="w-5 shrink-0 select-none font-semibold" aria-hidden="true">
                    {marker}
                  </span>
                  <span className="sr-only">{srLabel}: </span>
                  <code className="whitespace-pre">{line.content}</code>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-x-auto font-mono text-xs md:grid-cols-2 md:divide-x md:divide-y-0" role="region" aria-label="Split code diff">
            <div className="min-w-0">
              <div className="border-b border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                Before
              </div>
              {lines
                .filter((l) => l.type !== 'add')
                .map((line) => (
                  <div
                    key={`${line.id}-old`}
                    className={`flex items-stretch px-3 py-1 ${
                      line.type === 'remove'
                        ? 'border-l-2 border-l-[var(--text-muted)] text-[var(--text-muted)] line-through'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="w-8 shrink-0 select-none tabular-nums text-[var(--text-muted)]">
                      {line.oldLine ?? ''}
                    </span>
                    <span className="w-5 shrink-0 select-none font-semibold" aria-hidden="true">
                      {line.type === 'remove' ? '-' : ' '}
                    </span>
                    <span className="sr-only">{line.type === 'remove' ? 'Removed line: ' : 'Context line: '}</span>
                    <code className="whitespace-pre">{line.content}</code>
                  </div>
                ))}
            </div>
            <div className="min-w-0">
              <div className="border-b border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                After
              </div>
              {lines
                .filter((l) => l.type !== 'remove')
                .map((line) => (
                  <div
                    key={`${line.id}-new`}
                    className={`flex items-stretch px-3 py-1 ${
                      line.type === 'add'
                        ? 'border-l-2 border-l-[var(--brand-primary)] bg-[var(--surface-elevated)] font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="w-8 shrink-0 select-none tabular-nums text-[var(--text-muted)]">
                      {line.newLine ?? ''}
                    </span>
                    <span className="w-5 shrink-0 select-none font-semibold" aria-hidden="true">
                      {line.type === 'add' ? '+' : ' '}
                    </span>
                    <span className="sr-only">{line.type === 'add' ? 'Added line: ' : 'Context line: '}</span>
                    <code className="whitespace-pre">{line.content}</code>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {decision !== 'pending' && (
        <div
          role="status"
          aria-live="polite"
          data-slot="rollback-bar"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2.5"
        >
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {decision === 'approved'
              ? 'Proposal approved and queued for execution.'
              : decision === 'rejected'
                ? 'Proposal rejected. No changes were applied.'
                : 'Revision requested with reviewer feedback.'}
          </p>
          <button
            type="button"
            onClick={handleRollback}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Undo decision</span>
          </button>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <label htmlFor={noteId} className="block text-xs font-medium text-[var(--text-muted)]">
            Revision note (optional)
          </label>
          <input
            id={noteId}
            type="text"
            autoComplete="off"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            onKeyDown={handleNoteKeyDown}
            placeholder="Add guidance for the agent before requesting a revision..."
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Shortcuts: A approve, R reject, E revise
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReject}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <X className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Reject</span>
            </button>
            <button
              type="button"
              onClick={handleRequestRevision}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <MessageSquarePlus className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Request revision</span>
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Approve change</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
