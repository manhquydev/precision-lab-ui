import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileCode2,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FIXTURES, type AuditFixture } from '@/generated/content';
import {
  auditUxSurfaceContent,
  buildAiRepairPrompt,
  type RepairTargetAgent,
} from '@/lib/audit-engine';
import { useI18n } from '@/lib/i18n';
import { auditCodeServerFn, type AuditServerResponse } from '@/server/audit';
import { getAuditCopy, getRemediationHint } from './audit-copy';

const EXTENSION_OPTIONS = [
  { ext: '.tsx', label: 'component.tsx (.tsx)' },
  { ext: '.jsx', label: 'component.jsx (.jsx)' },
  { ext: '.vue', label: 'Component.vue (.vue)' },
  { ext: '.svelte', label: 'Component.svelte (.svelte)' },
  { ext: '.ts', label: 'element.ts (.ts)' },
  { ext: '.css', label: 'styles.css (.css)' },
  { ext: '.html', label: 'index.html (.html)' },
] as const;

function filenameForExt(ext: string): string {
  switch (ext) {
    case '.vue':
      return 'Component.vue';
    case '.svelte':
      return 'Component.svelte';
    case '.ts':
      return 'element.ts';
    case '.css':
      return 'styles.css';
    case '.html':
      return 'index.html';
    case '.jsx':
      return 'component.jsx';
    default:
      return 'component.tsx';
  }
}

const TARGET_AGENT_OPTIONS: Array<{ value: RepairTargetAgent; label: string }> = [
  { value: 'claude', label: 'Claude Code' },
  { value: 'cursor', label: 'Cursor' },
  { value: 'codex', label: 'Codex' },
  { value: 'antigravity', label: 'Antigravity' },
  { value: 'generic', label: 'Generic' },
];

const AI_SLOP_SAMPLE = [
  'export function PricingModal({ onClose, selectPlan }: { onClose: () => void; selectPlan: () => void }) {',
  '  return (',
  '    <div className="fixed inset-0 flex items-center justify-center">',
  '      <' + 'div onClick={selectPlan} className="backdrop-blur-' + 'xl rounded-xl border p-6">',
  '        <' + 'button onClick={onClose}><X className="h-4 w-4" /></' + 'button>',
  '        <' + 'input className="text-sm" placeholder="Work email" />',
  '      </div>',
  '    </div>',
  '  );',
  '}',
].join('\n');

function getUxScoreColor(score: number): string {
  if (score >= 85) return '#10B981';
  if (score >= 60) return '#F59E0B';
  return '#EF4444';
}

export function AuditSandbox() {
  const { locale } = useI18n();
  const copy = getAuditCopy(locale);

  const defaultFixture = FIXTURES.find((f) => f.category === 'flawed') ?? FIXTURES[0];
  const cleanFixture = FIXTURES.find((f) => f.category === 'clean') ?? FIXTURES[0];

  const [selectedFixtureId, setSelectedFixtureId] = useState<string>(defaultFixture?.id ?? '');
  const [code, setCode] = useState<string>(defaultFixture?.code ?? '');
  const [ext, setExt] = useState<string>(defaultFixture?.ext ?? '.tsx');
  const [strict, setStrict] = useState<boolean>(true);
  const [targetAgent, setTargetAgent] = useState<RepairTargetAgent>('claude');
  const [showPromptPreview, setShowPromptPreview] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPatchKey, setCopiedPatchKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef<number>(0);
  const urlSyncedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const extParam = params.get('ext');
    const strictParam = params.get('strict');

    let nextExt = ext;
    let nextStrict = strict;
    let changed = false;

    if (extParam && EXTENSION_OPTIONS.some((o) => o.ext === extParam)) {
      nextExt = extParam;
      setExt(extParam);
      changed = true;
    }
    if (strictParam === 'false' || strictParam === '0') {
      nextStrict = false;
      setStrict(false);
      changed = true;
    } else if (strictParam === 'true' || strictParam === '1') {
      nextStrict = true;
      setStrict(true);
      changed = true;
    }

    if (changed) {
      const updated = auditUxSurfaceContent(code, filenameForExt(nextExt), nextStrict);
      setResult({ ...updated, strict: nextStrict });
    }
    urlSyncedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!urlSyncedRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const defaultExt = defaultFixture?.ext ?? '.tsx';
    if (ext !== defaultExt) {
      params.set('ext', ext);
    } else {
      params.delete('ext');
    }
    if (!strict) {
      params.set('strict', 'false');
    } else {
      params.delete('strict');
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [ext, strict, defaultFixture?.ext]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const [result, setResult] = useState<AuditServerResponse>(() => {
    const initial = auditUxSurfaceContent(
      defaultFixture?.code ?? '',
      defaultFixture?.filename ?? 'component.tsx',
      true
    );
    return {
      ...initial,
      strict: true,
    };
  });

  async function handleCopyPatch(patchKey: string, patchText: string) {
    try {
      await navigator.clipboard?.writeText(patchText);
      setCopiedPatchKey(patchKey);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedPatchKey((prev) => (prev === patchKey ? null : prev));
      }, 1500);
    } catch {
      // Clipboard write may be unavailable in restricted contexts
    }
  }

  async function executeWorkerAudit(
    nextCode: string,
    nextExt: string,
    nextStrict: boolean,
    nextAgent: RepairTargetAgent = targetAgent
  ) {
    const requestId = ++requestIdRef.current;
    setRunning(true);
    setErrorMsg(null);
    try {
      const response = await auditCodeServerFn({
        data: {
          code: nextCode,
          filename: filenameForExt(nextExt),
          strict: nextStrict,
          targetAgent: nextAgent,
        },
      });
      if (requestId !== requestIdRef.current) return;
      setResult(response);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      const message = err instanceof Error ? err.message : 'Unknown error';
      setErrorMsg(`${copy.errorBannerPrefix} ${message}`);
    } finally {
      if (requestId === requestIdRef.current) {
        setRunning(false);
      }
    }
  }

  function handleSelectFixture(fixture: AuditFixture) {
    setSelectedFixtureId(fixture.id);
    setCode(fixture.code);
    setExt(fixture.ext);
    void executeWorkerAudit(fixture.code, fixture.ext, strict);
  }

  function handleLoadAiSlop() {
    setSelectedFixtureId('ai-slop-sample');
    setCode(AI_SLOP_SAMPLE);
    setExt('.tsx');
    void executeWorkerAudit(AI_SLOP_SAMPLE, '.tsx', strict);
  }

  const activeRepairPrompt =
    result.findings.length > 0
      ? buildAiRepairPrompt({
          file: result.file,
          uxScore: result.uxScore,
          findings: result.findings,
          suggestedPatches: result.suggestedPatches,
          targetAgent,
        })
      : '';

  function handleToggleStrict() {
    const nextStrict = !strict;
    setStrict(nextStrict);
    void executeWorkerAudit(code, ext, nextStrict);
  }

  const cleanFixtures = FIXTURES.filter((f) => f.category === 'clean');
  const flawedFixtures = FIXTURES.filter((f) => f.category === 'flawed');

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          {copy.eyebrow}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-site-display text-2xl font-bold tracking-tight sm:text-4xl">
            {copy.title}
          </h1>
          <span
            data-testid="audit-verdict-pill"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-mono text-xs font-semibold uppercase tracking-wider"
            style={{
              borderColor: result.effectivePassed ? '#10B981' : '#EF4444',
              color: result.effectivePassed ? '#10B981' : '#EF4444',
              backgroundColor: result.effectivePassed
                ? 'rgba(16, 185, 129, 0.10)'
                : 'rgba(239, 68, 68, 0.10)',
            }}
          >
            {result.effectivePassed ? (
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{result.effectivePassed ? copy.verdictPass : copy.verdictFail}</span>
          </span>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
          {copy.subtitle}
        </p>
      </header>

      <section aria-label={copy.fixturesLabel} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {copy.fixturesLabel}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="load-ai-slop-btn"
              onClick={handleLoadAiSlop}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 font-mono text-xs text-amber-600 transition-colors hover:bg-amber-500/20 dark:text-amber-400"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{copy.loadAiSlop}</span>
            </button>
            {cleanFixture && (
              <button
                type="button"
                onClick={() => handleSelectFixture(cleanFixture)}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{copy.resetClean}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
              {copy.cleanGroup}
            </p>
            <div className="flex flex-wrap gap-2">
              {cleanFixtures.map((fixture) => {
                const active = selectedFixtureId === fixture.id;
                return (
                  <button
                    key={fixture.id}
                    type="button"
                    onClick={() => handleSelectFixture(fixture)}
                    className={`inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{fixture.filename}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#EF4444]">
              {copy.flawedGroup}
            </p>
            <div className="flex flex-wrap gap-2">
              {flawedFixtures.map((fixture) => {
                const active = selectedFixtureId === fixture.id;
                return (
                  <button
                    key={fixture.id}
                    type="button"
                    onClick={() => handleSelectFixture(fixture)}
                    className={`inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{fixture.filename}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label
              htmlFor="audit-filename-select"
              className="flex flex-col gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]"
            >
              <span>{copy.filenameLabel}</span>
              <select
                id="audit-filename-select"
                value={ext}
                onChange={(e) => setExt(e.target.value)}
                className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
              >
                {EXTENSION_OPTIONS.map((option) => (
                  <option key={option.ext} value={option.ext}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={strict}
                onClick={handleToggleStrict}
                className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border px-3.5 font-mono text-xs transition-colors ${
                  strict
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                }`}
              >
                <span>{strict ? copy.strictOn : copy.strictOff}</span>
              </button>

              <button
                type="button"
                disabled={running}
                onClick={() => void executeWorkerAudit(code, ext, strict)}
                className="brand-gradient-surface inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg px-4 text-sm font-medium text-[var(--on-brand-gradient)] disabled:opacity-60"
              >
                <Play className="h-4 w-4" strokeWidth={1.75} />
                <span>{running ? copy.running : copy.runAudit}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="audit-code-textarea"
              className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
            >
              {copy.editorLabel}
            </label>
            <textarea
              id="audit-code-textarea"
              value={code}
              onChange={(e) => {
                setSelectedFixtureId('');
                setCode(e.target.value);
              }}
              rows={18}
              spellCheck={false}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 font-mono text-base md:text-sm leading-relaxed text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 font-mono text-xs text-[#EF4444]"
            >
              {errorMsg}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            <div
              data-testid="audit-ux-score-card"
              className="col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 sm:col-span-4 lg:col-span-2"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.uxScoreLabel}
              </p>
              <p
                data-testid="audit-ux-score-value"
                className="mt-1 font-mono text-2xl font-semibold tabular-nums"
                style={{ color: getUxScoreColor(result.uxScore) }}
              >
                {result.uxScore}/100
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.errorsLabel}
              </p>
              <p
                className="mt-1 font-mono text-2xl font-semibold tabular-nums"
                style={{ color: result.errors > 0 ? '#EF4444' : '#10B981' }}
              >
                {result.errors}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.warningsLabel}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-500">
                {result.warnings}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.totalFindingsLabel}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {result.findings.length}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.modeLabel}
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
                {result.strict ? copy.modeStrict : copy.modeStandard}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.findingsHeading} ({result.file})
            </h2>

            {activeRepairPrompt && (
              <div
                data-testid="ai-repair-prompt-bar"
                className="mb-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.repairPromptHeading}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="audit-target-agent-select" className="sr-only">
                      {copy.targetAgentLabel}
                    </label>
                    <select
                      id="audit-target-agent-select"
                      aria-label={copy.targetAgentLabel}
                      value={targetAgent}
                      onChange={(e) => setTargetAgent(e.target.value as RepairTargetAgent)}
                      className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-mono text-base md:text-xs text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    >
                      {TARGET_AGENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      data-testid="copy-repair-prompt-btn"
                      onClick={() => void handleCopyPatch('ai-repair-prompt', activeRepairPrompt)}
                      className="brand-gradient-surface inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg px-3 font-mono text-xs font-medium text-[var(--on-brand-gradient)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    >
                      {copiedPatchKey === 'ai-repair-prompt' ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>
                        {copiedPatchKey === 'ai-repair-prompt'
                          ? copy.copiedRepairPrompt
                          : copy.copyRepairPrompt}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="toggle-repair-prompt-preview"
                      aria-expanded={showPromptPreview}
                      onClick={() => setShowPromptPreview((prev) => !prev)}
                      className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      {showPromptPreview ? (
                        <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>
                        {showPromptPreview ? copy.previewPromptHide : copy.previewPromptShow}
                      </span>
                    </button>
                  </div>
                </div>

                {showPromptPreview && (
                  <pre
                    data-testid="ai-repair-prompt-preview"
                    className="mt-3 max-h-56 max-w-full overflow-x-auto overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]"
                  >
                    <code>{activeRepairPrompt}</code>
                  </pre>
                )}
              </div>
            )}

            {result.findings.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] px-4 py-8 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-[#10B981]" strokeWidth={1.75} />
                <p className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                  {copy.noFindingsTitle}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.noFindingsDesc}</p>
              </div>
            ) : (
              <ul className="max-h-[34rem] space-y-3 overflow-y-auto overscroll-contain pr-1">
                {result.findings.map((finding, idx) => {
                  const isError = finding.severity === 'error';
                  const patchKey = `${finding.rule}-${finding.line}-${idx}`;
                  const matchedPatch =
                    result.suggestedPatches[idx] ??
                    result.suggestedPatches.find(
                      (p) => p.rule === finding.rule && p.line === finding.line
                    );
                  const isCopied = copiedPatchKey === patchKey;
                  return (
                    <li
                      key={patchKey}
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                            style={{
                              color: isError ? '#EF4444' : '#F59E0B',
                              backgroundColor: isError
                                ? 'rgba(239, 68, 68, 0.12)'
                                : 'rgba(245, 158, 11, 0.12)',
                            }}
                          >
                            {isError ? (
                              <ShieldAlert className="h-3 w-3" strokeWidth={1.75} />
                            ) : (
                              <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                            )}
                            <span>{isError ? copy.ruleSeverityError : copy.ruleSeverityWarn}</span>
                          </span>
                          <code className="font-mono text-xs font-medium text-[var(--text-primary)]">
                            {finding.rule}
                          </code>
                        </div>

                        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          {copy.linePrefix} {finding.line}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]">
                        {finding.message}
                      </p>

                      <p className="mt-2 border-t border-[var(--border-hairline)] pt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                          {copy.remediationLabel}:{' '}
                        </span>
                        {getRemediationHint(locale, finding.rule)}
                      </p>

                      {matchedPatch?.patchExample && (
                        <div className="mt-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              {copy.suggestedPatchLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopyPatch(patchKey, matchedPatch.patchExample)}
                              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 font-mono text-[11px] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40"
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
                              ) : (
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                              )}
                              <span>{isCopied ? copy.copiedPatch : copy.copyPatch}</span>
                            </button>
                          </div>
                          <pre className="mt-2 max-w-full overflow-x-auto font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
                            <code>{matchedPatch.patchExample}</code>
                          </pre>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
