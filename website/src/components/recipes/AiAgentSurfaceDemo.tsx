import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const STREAM_CHUNKS: Record<Locale, string[]> = {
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
  zh: [
    '正在以 OKLCH 色彩空间合成 Obsidian Dark 与 Crisp Light 令牌。',
    '已验证主表面与次表面的 WCAG AA >= 4.5:1 对比度。',
    '已应用纯合成器动效原语与 44px 最小触控热区。',
  ],
  ja: [
    'OKLCH 色空間で Obsidian Dark と Crisp Light のトークンを合成しています。',
    '主要サーフェスと補助サーフェスで WCAG AA >= 4.5:1 のコントラストを検証しました。',
    'コンポジタ専用のモーション原語と 44px 最小タップ領域を適用しました。',
  ],
  ko: [
    'OKLCH 색 공간에서 Obsidian Dark 및 Crisp Light 토큰을 합성하고 있습니다.',
    '기본 및 보조 표면 전반에서 WCAG AA >= 4.5:1 대비를 검증했습니다.',
    '컴포지터 전용 모션 프리미티브와 44px 최소 터치 영역을 적용했습니다.',
  ],
  es: [
    'Sintetizando tokens Obsidian Dark y Crisp Light en espacio OKLCH.',
    'Contraste WCAG AA >= 4.5:1 verificado en superficies primarias y secundarias.',
    'Primitivas de movimiento en compositor y objetivos táctiles de 44px aplicados.',
  ],
};

const AGENT_SURFACE_COPY: Record<
  Locale,
  {
    streaming: string;
    complete: string;
    pause: string;
    stream: string;
    replay: string;
    thinkingTrace: string;
    traceStep1: string;
    traceStep2: string;
    citations: string;
  }
> = {
  en: {
    streaming: 'Streaming response...',
    complete: 'Synthesis complete',
    pause: 'Pause',
    stream: 'Stream',
    replay: 'Replay',
    thinkingTrace: 'Thinking Trace',
    traceStep1: '1. Checked polarity & OKLCH preset table -> WCAG AA verified.',
    traceStep2: '2. Wired MCP tool-call telemetry and source citation chips.',
    citations: 'Citations:',
  },
  vi: {
    streaming: 'Đang truyền phản hồi...',
    complete: 'Hoàn tất tổng hợp',
    pause: 'Tạm dừng',
    stream: 'Phát lại',
    replay: 'Chạy lại',
    thinkingTrace: 'Nhật ký suy luận (Thinking Trace)',
    traceStep1: '1. Kiểm tra cực màu & bảng preset OKLCH -> Đạt chuẩn WCAG AA.',
    traceStep2: '2. Áp dụng danh sách tool MCP và liên kết trích dẫn nguồn.',
    citations: 'Trích dẫn:',
  },
  zh: {
    streaming: '正在流式输出...',
    complete: '合成完成',
    pause: '暂停',
    stream: '继续',
    replay: '重播',
    thinkingTrace: '思考轨迹 (Thinking Trace)',
    traceStep1: '1. 已校验明暗极性与 OKLCH 预设表 -> 通过 WCAG AA 验证。',
    traceStep2: '2. 已连接 MCP 工具调用遥测与来源引用标签。',
    citations: '引用来源：',
  },
  ja: {
    streaming: 'ストリーミング応答中...',
    complete: '合成完了',
    pause: '一時停止',
    stream: '再生',
    replay: 'リプレイ',
    thinkingTrace: '思考トレース (Thinking Trace)',
    traceStep1: '1. 明暗極性と OKLCH プリセット表を検証 -> WCAG AA 準拠を確認。',
    traceStep2: '2. MCP ツール呼び出しテレメトリと引用チップを接続。',
    citations: '引用:',
  },
  ko: {
    streaming: '응답 스트리밍 중...',
    complete: '합성 완료',
    pause: '일시정지',
    stream: '스트리밍',
    replay: '다시 재생',
    thinkingTrace: '사고 추적 (Thinking Trace)',
    traceStep1: '1. 명암 극성 및 OKLCH 프리셋 표 확인 -> WCAG AA 검증 완료.',
    traceStep2: '2. MCP 도구 호출 텔레메트리 및 출처 인용 칩 연결.',
    citations: '출처:',
  },
  es: {
    streaming: 'Transmitiendo respuesta...',
    complete: 'Síntesis completa',
    pause: 'Pausar',
    stream: 'Transmitir',
    replay: 'Repetir',
    thinkingTrace: 'Traza de pensamiento (Thinking Trace)',
    traceStep1: '1. Polaridad y tabla de preajustes OKLCH comprobadas -> WCAG AA verificado.',
    traceStep2: '2. Telemetría de herramientas MCP y chips de citas conectados.',
    citations: 'Citas:',
  },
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
  const copy = AGENT_SURFACE_COPY[locale];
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
            {streaming && !isDone ? copy.streaming : copy.complete}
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
            <span>{streaming && !isDone ? copy.pause : copy.stream}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{copy.replay}</span>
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
            <span>{copy.thinkingTrace}</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            124ms
          </span>
        </button>

        {traceOpen && (
          <div className="space-y-2 border-t border-[var(--border-hairline)] px-4 py-3 text-xs text-[var(--text-muted)]">
            <p className="font-mono leading-relaxed">{copy.traceStep1}</p>
            <p className="font-mono leading-relaxed">{copy.traceStep2}</p>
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
            {copy.citations}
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
