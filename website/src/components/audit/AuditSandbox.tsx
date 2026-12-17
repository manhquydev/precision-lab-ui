import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileCode2,
  FolderUp,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import { FIXTURES, type AuditFixture } from '@/generated/content';
import {
  applySafeUiFixes,
  auditUxBatchFiles,
  auditUxSurfaceContent,
  buildAiRepairPrompt,
  generateAgentHookConfig,
  migrateToSemanticTokens,
  parseDesignContract,
  type AgentHookTarget,
  type BatchFileInput,
  type BatchUxAuditResult,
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

const HOOK_TARGET_OPTIONS: Array<{ value: AgentHookTarget; label: string }> = [
  { value: 'claude', label: 'Claude Code' },
  { value: 'cursor', label: 'Cursor' },
  { value: 'git-pre-commit', label: 'git pre-commit' },
];

const AI_SLOP_SAMPLE = [
  'export function PricingModal({ onClose, selectPlan }: { onClose: () => void; selectPlan: () => void }) {',
  '  const [plan] = use' + 'State(() => localStorage.getItem("plan") ?? "pro");',
  '  return (',
  '    <div className="fixed inset-0 z-[' + '9999] flex items-center justify-center">',
  '      <' + 'div onClick={selectPlan} className="backdrop-blur-' + 'xl rounded-xl border bg-' + 'white p-6">',
  '        <' + 'img src="/hero.png" alt="Preview" />',
  '        <' + 'button onClick={onClose}><X className="h-4 w-4" /></' + 'button>',
  '        <' + 'form>',
  '          <' + 'input className="text-sm" placeholder="Work email" defaultValue={plan} />',
  '        </' + 'form>',
  '        <' + 'a href="#">Learn more</' + 'a>',
  '      </div>',
  '    </div>',
  '  );',
  '}',
].join('\n');

const BATCH_SUPPORTED_EXTS = new Set([
  '.tsx',
  '.jsx',
  '.ts',
  '.js',
  '.mjs',
  '.cjs',
  '.vue',
  '.svelte',
  '.css',
  '.html',
]);
const MAX_BATCH_FILES = 25;
const MAX_BATCH_BYTES = 512 * 1024;

const GITHUB_CI_SNIPPET = [
  '- name: Precision Lab UI Gate',
  '  run: node .agents/skills/precision-lab-ui/scripts/audit-ui.mjs ./src --ux --fail-under 85 --format github --strict',
].join('\n');

const BATCH_AI_FEATURE_SAMPLE: BatchFileInput[] = [
  {
    filename: 'routes/overview.tsx',
    code: [
      'export function OverviewRoute() {',
      '  return (',
      '    <' + 'main className="mx-auto max-w-7xl px-6 py-8">',
      '      <' + 'h1 className="text-2xl font-semibold">Overview</' + 'h1>',
      '    </' + 'main>',
      '  );',
      '}',
    ].join('\n'),
  },
  {
    filename: 'routes/deployments.tsx',
    code: [
      'export function DeploymentsRoute() {',
      '  const { data = [], isLoading } = useQuery({ queryKey: ["deployments"] });',
      '  if (isLoading) return <' + 'div>Loading...</' + 'div>;',
      '  return (',
      '    <' + 'main className="mx-auto max-w-7xl px-6 py-8">',
      '      <' + 'div className="grid-cols-4 gap-4">',
      '        {data.map((item: { id: string; name: string }) => (',
      '          <' + 'div key={item.id}>{item.name}</' + 'div>',
      '        ))}',
      '      </' + 'div>',
      '    </' + 'main>',
      '  );',
      '}',
    ].join('\n'),
  },
  {
    filename: 'routes/billing.tsx',
    code: [
      'export function BillingRoute() {',
      '  return (',
      '    <' + 'main className="mx-auto max-w-4xl px-6 py-8">',
      '      <' + 'h1 className="text-2xl font-semibold">Billing</' + 'h1>',
      '    </' + 'main>',
      '  );',
      '}',
    ].join('\n'),
  },
];

function getBatchFileExt(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot === -1 ? '' : filename.slice(dot).toLowerCase();
}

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
  const [hookTarget, setHookTarget] = useState<AgentHookTarget>('claude');
  const [autoFixNotice, setAutoFixNotice] = useState<'applied' | 'nothing' | null>(null);
  const [migrateNotice, setMigrateNotice] = useState<'applied' | 'nothing' | null>(null);
  const [showPromptPreview, setShowPromptPreview] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPatchKey, setCopiedPatchKey] = useState<string | null>(null);
  const [batchFiles, setBatchFiles] = useState<BatchFileInput[]>([]);
  const [activeBatchFilename, setActiveBatchFilename] = useState<string | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [isDraggingBatch, setIsDraggingBatch] = useState<boolean>(false);
  const [batchResult, setBatchResult] = useState<BatchUxAuditResult | null>(null);
  const [showDesignContract, setShowDesignContract] = useState<boolean>(false);
  const [designContractText, setDesignContractText] = useState<string>('');
  const [ownedPrimitives, setOwnedPrimitives] = useState<string[]>([]);
  const [primitiveInput, setPrimitiveInput] = useState<string>('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);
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
    nextAgent: RepairTargetAgent = targetAgent,
    nextContractText: string = designContractText,
    nextOwned: string[] = ownedPrimitives
  ) {
    const requestId = ++requestIdRef.current;
    setRunning(true);
    setErrorMsg(null);
    try {
      const parsedContract = parseDesignContract(nextContractText, nextOwned);
      if (parsedContract.hasContract) {
        const localResponse = auditUxSurfaceContent(
          nextCode,
          filenameForExt(nextExt),
          nextStrict,
          nextAgent,
          { designContract: parsedContract }
        );
        if (requestId !== requestIdRef.current) return;
        setResult({ ...localResponse, strict: nextStrict });
        return;
      }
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

  function clearBatchState() {
    setBatchFiles([]);
    setActiveBatchFilename(null);
    setBatchError(null);
    setBatchResult(null);
  }

  function runBatchAudit(
    files: BatchFileInput[],
    nextStrict: boolean = strict,
    nextAgent: RepairTargetAgent = targetAgent
  ) {
    const computed = auditUxBatchFiles(files, nextStrict, nextAgent);
    setBatchFiles(files);
    setBatchResult(computed);
    setBatchError(null);
    const first = files[0];
    if (first) {
      setActiveBatchFilename(first.filename);
      setSelectedFixtureId('');
      setCode(first.code);
      const fileExt = getBatchFileExt(first.filename);
      if (EXTENSION_OPTIONS.some((o) => o.ext === fileExt)) {
        setExt(fileExt);
      }
    }
  }

  async function handleBatchFileList(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const allFiles = Array.from(fileList);
    const supported = allFiles.filter((file) =>
      BATCH_SUPPORTED_EXTS.has(getBatchFileExt(file.name))
    );
    if (supported.length === 0) {
      setBatchError(copy.batchErrorUnsupported);
      return;
    }
    if (supported.length > MAX_BATCH_FILES) {
      setBatchError(copy.batchErrorTooMany);
      return;
    }
    const totalBytes = supported.reduce((sum, file) => sum + file.size, 0);
    if (totalBytes > MAX_BATCH_BYTES) {
      setBatchError(copy.batchErrorTooLarge);
      return;
    }
    const loaded: BatchFileInput[] = await Promise.all(
      supported.map(async (file) => ({
        filename: file.name,
        code: await file.text(),
      }))
    );
    runBatchAudit(loaded, strict, targetAgent);
  }

  function handleBatchInputChange(e: ChangeEvent<HTMLInputElement>) {
    void handleBatchFileList(e.target.files);
    e.target.value = '';
  }

  function handleBatchDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDraggingBatch(false);
    void handleBatchFileList(e.dataTransfer?.files ?? null);
  }

  function handleLoadBatchSample() {
    runBatchAudit(BATCH_AI_FEATURE_SAMPLE, strict, targetAgent);
  }

  function handleSelectBatchFile(item: BatchFileInput) {
    setActiveBatchFilename(item.filename);
    setSelectedFixtureId('');
    setCode(item.code);
    const fileExt = getBatchFileExt(item.filename);
    if (EXTENSION_OPTIONS.some((o) => o.ext === fileExt)) {
      setExt(fileExt);
    }
  }

  function handleSelectFixture(fixture: AuditFixture) {
    clearBatchState();
    setSelectedFixtureId(fixture.id);
    setCode(fixture.code);
    setExt(fixture.ext);
    void executeWorkerAudit(fixture.code, fixture.ext, strict);
  }

  function handleLoadAiSlop() {
    clearBatchState();
    setSelectedFixtureId('ai-slop-sample');
    setCode(AI_SLOP_SAMPLE);
    setExt('.tsx');
    void executeWorkerAudit(AI_SLOP_SAMPLE, '.tsx', strict);
  }

  const isBatchMode = batchResult !== null;
  const activeResult = isBatchMode
    ? {
        ...batchResult,
        strict,
      }
    : result;

  const activeRepairPrompt =
    activeResult.findings.length > 0
      ? buildAiRepairPrompt({
          file: activeResult.file,
          uxScore: activeResult.uxScore,
          findings: activeResult.findings,
          suggestedPatches: activeResult.suggestedPatches,
          targetAgent,
        })
      : '';

  function handleToggleStrict() {
    const nextStrict = !strict;
    setStrict(nextStrict);
    if (batchFiles.length > 0) {
      setBatchResult(auditUxBatchFiles(batchFiles, nextStrict, targetAgent));
      return;
    }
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
              borderColor: activeResult.effectivePassed ? '#10B981' : '#EF4444',
              color: activeResult.effectivePassed ? '#10B981' : '#EF4444',
              backgroundColor: activeResult.effectivePassed
                ? 'rgba(16, 185, 129, 0.10)'
                : 'rgba(239, 68, 68, 0.10)',
            }}
          >
            {activeResult.effectivePassed ? (
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{activeResult.effectivePassed ? copy.verdictPass : copy.verdictFail}</span>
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
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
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
            <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-red-600 dark:text-red-400">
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

      <section
        aria-label={copy.batchHeading}
        className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDraggingBatch) setIsDraggingBatch(true);
        }}
        onDragLeave={() => setIsDraggingBatch(false)}
        onDrop={handleBatchDrop}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-primary)]">
              {copy.batchHeading}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">{copy.batchHint}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={batchInputRef}
              id="audit-batch-upload"
              type="file"
              multiple
              accept=".tsx,.jsx,.ts,.js,.mjs,.cjs,.vue,.svelte,.css,.html"
              className="sr-only"
              onChange={handleBatchInputChange}
            />
            <label
              htmlFor="audit-batch-upload"
              className="sr-only"
            >
              {copy.batchBrowse}
            </label>
            <button
              type="button"
              data-testid="batch-upload-btn"
              onClick={() => batchInputRef.current?.click()}
              className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border px-3 font-mono text-xs transition-colors ${
                isDraggingBatch
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <FolderUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{copy.batchBrowse}</span>
            </button>
            <button
              type="button"
              data-testid="load-batch-sample-btn"
              onClick={handleLoadBatchSample}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 font-mono text-xs text-amber-600 transition-colors hover:bg-amber-500/20 dark:text-amber-400"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{copy.loadBatchSample}</span>
            </button>
            {isBatchMode && (
              <button
                type="button"
                data-testid="clear-batch-btn"
                onClick={clearBatchState}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{copy.clearBatch}</span>
              </button>
            )}
          </div>
        </div>

        {batchError && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-600 dark:text-red-400"
          >
            {batchError}
          </div>
        )}

        {isBatchMode && batchResult && (
          <div className="mt-3 space-y-2 border-t border-[var(--border-hairline)] pt-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {copy.batchFilesLabel} ({batchResult.scannedFiles})
            </p>
            <div className="flex flex-wrap gap-2">
              {batchResult.files.map((summary) => {
                const fileItem = batchFiles.find((f) => f.filename === summary.filename);
                const isActive = activeBatchFilename === summary.filename;
                return (
                  <button
                    key={summary.filename}
                    type="button"
                    onClick={() => fileItem && handleSelectBatchFile(fileItem)}
                    className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border px-3 font-mono text-xs transition-colors ${
                      isActive
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{summary.filename}</span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                      style={{
                        color: summary.findingCount > 0 ? '#EF4444' : '#10B981',
                        backgroundColor:
                          summary.findingCount > 0
                            ? 'rgba(239, 68, 68, 0.12)'
                            : 'rgba(16, 185, 129, 0.12)',
                      }}
                    >
                      {summary.findingCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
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
                onChange={(e) => {
                  const nextExt = e.target.value;
                  setExt(nextExt);
                  const liveUpdated = auditUxSurfaceContent(code, filenameForExt(nextExt), strict, targetAgent);
                  setResult({ ...liveUpdated, strict });
                }}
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
                data-testid="auto-fix-safe-btn"
                onClick={() => {
                  clearBatchState();
                  const fixed = applySafeUiFixes(code, filenameForExt(ext));
                  if (fixed.changed) {
                    setSelectedFixtureId('');
                    setCode(fixed.content);
                    const liveUpdated = auditUxSurfaceContent(fixed.content, filenameForExt(ext), strict, targetAgent);
                    setResult({ ...liveUpdated, strict });
                    setAutoFixNotice('applied');
                  } else {
                    setAutoFixNotice('nothing');
                  }
                }}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {autoFixNotice === 'applied'
                    ? copy.autoFixApplied
                    : autoFixNotice === 'nothing'
                      ? copy.autoFixNothing
                      : copy.autoFixSafeRules}
                </span>
              </button>

              <button
                type="button"
                data-testid="migrate-tokens-btn"
                onClick={() => {
                  clearBatchState();
                  setAutoFixNotice(null);
                  const migrated = migrateToSemanticTokens(code, filenameForExt(ext));
                  if (migrated.changed) {
                    setSelectedFixtureId('');
                    setCode(migrated.content);
                    const liveUpdated = auditUxSurfaceContent(migrated.content, filenameForExt(ext), strict, targetAgent);
                    setResult({ ...liveUpdated, strict });
                    setMigrateNotice('applied');
                  } else {
                    setMigrateNotice('nothing');
                  }
                }}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {migrateNotice === 'applied'
                    ? copy.migrateTokensApplied
                    : migrateNotice === 'nothing'
                      ? copy.migrateTokensNothing
                      : copy.migrateTokens}
                </span>
              </button>

              <button
                type="button"
                data-testid="run-audit-btn"
                disabled={running}
                onClick={() => {
                  clearBatchState();
                  void executeWorkerAudit(code, ext, strict);
                }}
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
                const nextCode = e.target.value;
                if (batchResult !== null) clearBatchState();
                setSelectedFixtureId('');
                setCode(nextCode);
                const liveUpdated = auditUxSurfaceContent(nextCode, filenameForExt(ext), strict, targetAgent, {
                  designContract: parseDesignContract(designContractText, ownedPrimitives),
                });
                setResult({ ...liveUpdated, strict });
              }}
              rows={18}
              spellCheck={false}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 font-mono text-base md:text-sm leading-relaxed text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
            />
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <button
              type="button"
              onClick={() => setShowDesignContract((prev) => !prev)}
              aria-expanded={showDesignContract}
              className="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2.5 text-left font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <span>{copy.designContractToggleLabel}</span>
              {showDesignContract ? (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>
            {showDesignContract && (
              <div className="space-y-3 border-t border-[var(--border-hairline)] p-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="audit-design-contract-textarea"
                    className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.designContractTextareaLabel}
                  </label>
                  <textarea
                    id="audit-design-contract-textarea"
                    value={designContractText}
                    onChange={(e) => {
                      const nextContract = e.target.value;
                      setDesignContractText(nextContract);
                      const liveUpdated = auditUxSurfaceContent(code, filenameForExt(ext), strict, targetAgent, {
                        designContract: parseDesignContract(nextContract, ownedPrimitives),
                      });
                      setResult({ ...liveUpdated, strict });
                    }}
                    placeholder={copy.designContractPlaceholder}
                    rows={4}
                    spellCheck={false}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="audit-owned-primitives-input"
                    className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.ownedPrimitivesLabel}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id="audit-owned-primitives-input"
                      type="text"
                      value={primitiveInput}
                      onChange={(e) => setPrimitiveInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const nextItems = primitiveInput
                            .split(/[\s,]+/)
                            .map((s) => s.trim().toLowerCase())
                            .filter(Boolean);
                          if (nextItems.length === 0) return;
                          const merged = Array.from(new Set([...ownedPrimitives, ...nextItems]));
                          setOwnedPrimitives(merged);
                          setPrimitiveInput('');
                          const liveUpdated = auditUxSurfaceContent(code, filenameForExt(ext), strict, targetAgent, {
                            designContract: parseDesignContract(designContractText, merged),
                          });
                          setResult({ ...liveUpdated, strict });
                        }
                      }}
                      placeholder={copy.ownedPrimitivesPlaceholder}
                      className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextItems = primitiveInput
                          .split(/[\s,]+/)
                          .map((s) => s.trim().toLowerCase())
                          .filter(Boolean);
                        if (nextItems.length === 0) return;
                        const merged = Array.from(new Set([...ownedPrimitives, ...nextItems]));
                        setOwnedPrimitives(merged);
                        setPrimitiveInput('');
                        const liveUpdated = auditUxSurfaceContent(code, filenameForExt(ext), strict, targetAgent, {
                          designContract: parseDesignContract(designContractText, merged),
                        });
                        setResult({ ...liveUpdated, strict });
                      }}
                      className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                    >
                      {copy.ownedPrimitivesAdd}
                    </button>
                  </div>
                  {ownedPrimitives.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ownedPrimitives.map((prim) => (
                        <button
                          key={prim}
                          type="button"
                          onClick={() => {
                            const remaining = ownedPrimitives.filter((p) => p !== prim);
                            setOwnedPrimitives(remaining);
                            const liveUpdated = auditUxSurfaceContent(code, filenameForExt(ext), strict, targetAgent, {
                              designContract: parseDesignContract(designContractText, remaining),
                            });
                            setResult({ ...liveUpdated, strict });
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] hover:border-red-500/60"
                        >
                          <span>{prim}</span>
                          <span aria-hidden="true">x</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400"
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.uxScoreLabel}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    data-testid="audit-slop-stack-badge"
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)]"
                  >
                    {copy.slopStackLabel}: {activeResult.slopStack}
                  </span>
                  {activeResult.templateSlopRisk && (
                    <span
                      data-testid="audit-template-slop-risk-badge"
                      className="rounded-md border border-red-500/40 bg-red-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-red-600 dark:text-red-400"
                    >
                      {copy.templateSlopRiskBadge}
                    </span>
                  )}
                </div>
              </div>
              <p
                data-testid="audit-ux-score-value"
                className="mt-1 font-mono text-2xl font-semibold tabular-nums"
                style={{ color: getUxScoreColor(activeResult.uxScore) }}
              >
                {activeResult.uxScore}/100
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.errorsLabel}
              </p>
              <p
                className="mt-1 font-mono text-2xl font-semibold tabular-nums"
                style={{ color: activeResult.errors > 0 ? '#EF4444' : '#10B981' }}
              >
                {activeResult.errors}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.warningsLabel}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-500">
                {activeResult.warnings}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.totalFindingsLabel}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {activeResult.findings.length}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {copy.modeLabel}
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
                {activeResult.strict ? copy.modeStrict : copy.modeStandard}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.findingsHeading} ({activeResult.file})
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

            {activeResult.findings.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] px-4 py-8 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-[#10B981]" strokeWidth={1.75} />
                <p className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                  {copy.noFindingsTitle}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.noFindingsDesc}</p>
              </div>
            ) : (
              <ul className="max-h-[34rem] space-y-3 overflow-y-auto overscroll-contain pr-1">
                {activeResult.findings.map((finding, idx) => {
                  const isError = finding.severity === 'error';
                  const isInfo = (finding.severity as string) === 'info';
                  const patchKey = `${finding.file}-${finding.rule}-${finding.line}-${idx}`;
                  const matchedPatch =
                    activeResult.suggestedPatches[idx] ??
                    activeResult.suggestedPatches.find(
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
                              color: isError ? '#EF4444' : isInfo ? '#3B82F6' : '#F59E0B',
                              backgroundColor: isError
                                ? 'rgba(239, 68, 68, 0.12)'
                                : isInfo
                                  ? 'rgba(59, 130, 246, 0.12)'
                                  : 'rgba(245, 158, 11, 0.12)',
                            }}
                          >
                            {isError ? (
                              <ShieldAlert className="h-3 w-3" strokeWidth={1.75} />
                            ) : (
                              <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                            )}
                            <span>
                              {isError
                                ? copy.ruleSeverityError
                                : isInfo
                                  ? copy.ruleSeverityInfo
                                  : copy.ruleSeverityWarn}
                            </span>
                          </span>
                          <code className="font-mono text-xs font-medium text-[var(--text-primary)]">
                            {finding.rule}
                          </code>
                        </div>

                        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          {isBatchMode
                            ? `${finding.file}:${finding.line}`
                            : `${copy.linePrefix} ${finding.line}`}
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

          <div
            data-testid="github-ci-gate-card"
            className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Terminal className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-primary)]">
                  {copy.ciGateHeading}
                </h2>
              </div>
              <button
                type="button"
                data-testid="copy-ci-step-btn"
                onClick={() => void handleCopyPatch('github-ci-step', GITHUB_CI_SNIPPET)}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                {copiedPatchKey === 'github-ci-step' ? (
                  <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>
                  {copiedPatchKey === 'github-ci-step' ? copy.copiedCiStep : copy.copyCiStep}
                </span>
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">{copy.ciGateDesc}</p>
            <pre className="mt-3 max-w-full overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
              <code>{GITHUB_CI_SNIPPET}</code>
            </pre>
          </div>

          <div
            data-testid="agent-hook-card"
            className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Terminal className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-primary)]">
                  {copy.hookHeading}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="audit-hook-target-select" className="sr-only">
                  {copy.hookTargetLabel}
                </label>
                <select
                  id="audit-hook-target-select"
                  aria-label={copy.hookTargetLabel}
                  value={hookTarget}
                  onChange={(e) => setHookTarget(e.target.value as AgentHookTarget)}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1.5 font-mono text-base md:text-xs text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  {HOOK_TARGET_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  data-testid="copy-agent-hook-btn"
                  onClick={() => void handleCopyPatch('agent-hook', generateAgentHookConfig(hookTarget))}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  {copiedPatchKey === 'agent-hook' ? (
                    <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {copiedPatchKey === 'agent-hook' ? copy.copiedAgentHook : copy.copyAgentHook}
                  </span>
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">{copy.hookDesc}</p>
            <pre className="mt-3 max-w-full overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
              <code>{generateAgentHookConfig(hookTarget)}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
