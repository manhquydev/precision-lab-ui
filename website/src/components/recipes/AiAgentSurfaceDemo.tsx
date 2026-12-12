import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, FileText, Loader2, Play, Pause, Sparkles, Wrench } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const STREAM_CHUNKS = {
  en: [
    'Synthesizing Obsidian Dark & Crisp Light tokens in OKLCH.',
    'Verified WCAG AA >= 4.5:1 contrast across primary and secondary surfaces.',
    'Applied compositor-only motion primitives and 44px minimum touch targets.',
  ],
  vi: [
    'Đang tổng hợp bộ token Obsidian Dark & Crisp Light theo hệ màu OKLCH.',
    'Đã xác minh độ tương phản WCAG AA >= 4.5:1 trên các bề mặt chính và phụ.',
    'Đã áp dụng motion tối ưu compositor và vùng chạm tối thiểu 44px.',
  ],
};

const TOOL_CALLS = [
  { id: 't1', name: 'synthesize_design_direction', duration: '42ms' },
  { id: 't2', name: 'get_design_tokens', duration: '18ms' },
  { id: 't3', name: 'audit_ui_code', duration: '64ms' },
];

const CITATIONS = [
  { id: 'c1', label: 'DESIGN.md §2' },
  { id: 'c2', label: 'precision-tokens.css' },
  { id: 'c3', label: 'audit-ui.mjs' },
];

export function AiAgentSurfaceDemo() {
  const { locale } = useI18n();
  const isVi = locale === 'vi';
  const [streaming, setStreaming] = useState(true);
  const [stepIndex, setStepIndex] = useState(3);
  const [traceOpen, setTraceOpen] = useState(true);
  const [activeCitation, setActiveCitation] = useState<string>('c1');

  useEffect(() => {
    if (!streaming) return;
    if (stepIndex >= STREAM_CHUNKS[locale].length) return;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [streaming, stepIndex, locale]);

  const handleToggleStream = () => {
    if (!streaming && stepIndex >= STREAM_CHUNKS[locale].length) {
      setStepIndex(1);
      setStreaming(true);
      return;
    }
    setStreaming((prev) => !prev);
  };

  const handleReplay = () => {
    setStepIndex(1);
    setStreaming(true);
  };

  const visibleChunks = STREAM_CHUNKS[locale].slice(0, stepIndex);
  const isDone = stepIndex >= STREAM_CHUNKS[locale].length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-2.5 w-2.5 rounded-full transition-opacity ${
              streaming && !isDone
                ? 'bg-[var(--brand-primary)] opacity-100'
                : 'bg-emerald-500 opacity-90'
            }`}
          />
          <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
            {streaming && !isDone
              ? isVi
                ? 'Đang truyền phản hồi...'
                : 'Streaming response...'
              : isVi
                ? 'Hoàn tất tổng hợp'
                : 'Synthesis complete'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStream}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {streaming && !isDone ? (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>
              {streaming && !isDone
                ? isVi
                  ? 'Tạm dừng'
                  : 'Pause'
                : isVi
                  ? 'Phát lại'
                  : 'Stream'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{isVi ? 'Chạy lại' : 'Replay'}</span>
          </button>
        </div>
      </div>

      {/* Thinking Trace */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
        <button
          type="button"
          onClick={() => setTraceOpen((prev) => !prev)}
          aria-expanded={traceOpen}
          className="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          <span className="inline-flex items-center gap-2 font-mono">
            {traceOpen ? (
              <ChevronDown className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            ) : (
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
            )}
            <span>{isVi ? 'Nhật ký suy luận (Thinking Trace)' : 'Thinking Trace'}</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            124ms
          </span>
        </button>

        {traceOpen && (
          <div className="space-y-2 border-t border-[var(--border-hairline)] px-4 py-3 text-xs text-[var(--text-muted)]">
            <p className="font-mono leading-relaxed">
              {isVi
                ? '1. Kiểm tra cực màu & bảng preset OKLCH -> Đạt chuẩn WCAG AA.'
                : '1. Checked polarity & OKLCH preset table -> WCAG AA verified.'}
            </p>
            <p className="font-mono leading-relaxed">
              {isVi
                ? '2. Áp dụng danh sách tool MCP và liên kết trích dẫn nguồn.'
                : '2. Wired MCP tool-call telemetry and source citation chips.'}
            </p>
          </div>
        )}
      </div>

      {/* Tool-call Pills */}
      <div className="flex flex-wrap gap-2">
        {TOOL_CALLS.map((tool, idx) => {
          const active = idx < stepIndex;
          return (
            <div
              key={tool.id}
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-1 font-mono text-xs"
            >
              <Wrench className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
              <span className="text-[var(--text-primary)]">{tool.name}</span>
              {active ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
              ) : (
                <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin text-[var(--text-muted)]" strokeWidth={1.75} />
              )}
              <span className="tabular-nums text-[11px] text-[var(--text-muted)]">
                {tool.duration}
              </span>
            </div>
          );
        })}
      </div>

      {/* Streamed Output + Citations */}
      <div className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)]">
          {visibleChunks.map((chunk, i) => (
            <p key={i}>{chunk}</p>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {isVi ? 'Trích dẫn:' : 'Citations:'}
          </span>
          {CITATIONS.map((cit) => {
            const selected = activeCitation === cit.id;
            return (
              <button
                key={cit.id}
                type="button"
                onClick={() => setActiveCitation(cit.id)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs transition-colors ${
                  selected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{cit.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
