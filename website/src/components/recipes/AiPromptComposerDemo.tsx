import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Cpu, FileCode2, Paperclip, Sparkles, Square, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

interface DemoCopy {
  modelLabel: string;
  placeholder: string;
  attach: string;
  send: string;
  stop: string;
  hint: string;
  sentPrefix: string;
}

const COMPOSER_COPY: Record<Locale, DemoCopy> = {
  en: {
    modelLabel: 'Select model',
    placeholder: 'Ask Precision Lab to inspect tokens, audit contrast, or refine layout.',
    attach: 'Attach',
    send: 'Send',
    stop: 'Stop',
    hint: 'Enter to send · Shift+Enter newline',
    sentPrefix: 'Dispatched to',
  },
  vi: {
    modelLabel: 'Chọn mô hình',
    placeholder: 'Yêu cầu Precision Lab kiểm tra token, độ tương phản hoặc bố cục.',
    attach: 'Đính kèm',
    send: 'Gửi',
    stop: 'Dừng',
    hint: 'Enter để gửi · Shift+Enter xuống dòng',
    sentPrefix: 'Đã gửi tới',
  },
  zh: {
    modelLabel: '选择模型',
    placeholder: '请 Precision Lab 检查令牌、对比度或优化布局。',
    attach: '附件',
    send: '发送',
    stop: '停止',
    hint: 'Enter 发送 · Shift+Enter 换行',
    sentPrefix: '已发送至',
  },
  ja: {
    modelLabel: 'モデル選択',
    placeholder: 'Precision Lab にトークン検証やコントラスト監査を依頼します。',
    attach: '添付',
    send: '送信',
    stop: '停止',
    hint: 'Enter で送信 · Shift+Enter で改行',
    sentPrefix: '送信先:',
  },
  ko: {
    modelLabel: '모델 선택',
    placeholder: 'Precision Lab에 토큰 검사, 대비 감사 또는 레이아웃 개선을 요청하세요.',
    attach: '첨부',
    send: '전송',
    stop: '중지',
    hint: 'Enter 전송 · Shift+Enter 줄바꿈',
    sentPrefix: '전송됨:',
  },
  es: {
    modelLabel: 'Seleccionar modelo',
    placeholder: 'Pide a Precision Lab revisar tokens, contraste o diseño responsivo.',
    attach: 'Adjuntar',
    send: 'Enviar',
    stop: 'Detener',
    hint: 'Enter para enviar · Shift+Enter nueva línea',
    sentPrefix: 'Enviado a',
  },
};

const MODELS = ['Claude Sonnet 4.5', 'Gemini 2.5 Pro', 'GPT-5 Codex'];
const TIERS = ['Low', 'Medium', 'High'] as const;
const QUICK_COMMANDS = ['/audit', '/tokens', '/refactor'];

export function AiPromptComposerDemo() {
  const { locale } = useI18n();
  const copy = COMPOSER_COPY[locale];
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [model, setModel] = useState(MODELS[0]);
  const [tier, setTier] = useState<(typeof TIERS)[number]>('Medium');
  const [prompt, setPrompt] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastDispatch, setLastDispatch] = useState<string | null>(null);
  const [attachments, setAttachments] = useState([
    { id: '1', name: 'tokens.css', size: '4.2 KB' },
    { id: '2', name: 'app-shell.tsx', size: '11.8 KB' },
  ]);

  const maxTokens = 32000;
  const usedTokens = Math.min(maxTokens, attachments.length * 1450 + Math.ceil(prompt.trim().length / 4));
  const pct = Math.min(100, Math.round((usedTokens / maxTokens) * 100));

  const resize = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    resize(e.target);
  };

  const handleSubmit = () => {
    if (isStreaming || (!prompt.trim() && attachments.length === 0)) return;
    setLastDispatch(`${copy.sentPrefix} ${model} (${tier})`);
    setIsStreaming(true);
    setPrompt('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="min-w-0 space-y-3">
      <section
        aria-label="Multimodal AI prompt composer demo"
        className="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
              <label htmlFor="demo-composer-model" className="sr-only">
                {copy.modelLabel}
              </label>
              <select
                id="demo-composer-model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-base md:text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                {MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div
              role="radiogroup"
              aria-label="Reasoning tier"
              className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5"
            >
              {TIERS.map((t) => {
                const active = tier === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTier(t)}
                    className={`min-h-11 touch-manipulation rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                      active
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {usedTokens.toLocaleString('en-US')} / {maxTokens.toLocaleString('en-US')} tok
            </span>
            <div
              role="progressbar"
              aria-label="Context token budget"
              aria-valuemin={0}
              aria-valuemax={maxTokens}
              aria-valuenow={usedTokens}
              className="h-2 w-20 overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
            >
              <div
                className="h-full bg-[var(--brand-primary)] transition-[width] duration-150 motion-reduce:transition-none"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {attachments.length > 0 ? (
          <ul className="mb-3 flex flex-wrap gap-2" aria-label="Attached context files">
            {attachments.map((att) => (
              <li
                key={att.id}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-2.5 pr-1 text-xs"
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium text-[var(--text-primary)]">{att.name}</span>
                <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">{att.size}</span>
                <button
                  type="button"
                  aria-label={`Remove ${att.name}`}
                  onClick={() => setAttachments((prev) => prev.filter((item) => item.id !== att.id))}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
          <label htmlFor="demo-composer-prompt" className="sr-only">
            Prompt input
          </label>
          <textarea
            ref={textareaRef}
            id="demo-composer-prompt"
            aria-label="Prompt input"
            rows={2}
            value={prompt}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={copy.placeholder}
            className="min-h-11 w-full resize-none bg-transparent text-base md:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setAttachments((prev) => [
                    ...prev,
                    { id: String(Date.now()), name: `spec-${prev.length + 1}.md`, size: '2.1 KB' },
                  ])
                }
                className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <Paperclip className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                <span>{copy.attach}</span>
              </button>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    setPrompt(`${cmd} `);
                    textareaRef.current?.focus();
                  }}
                  className="inline-flex min-h-11 touch-manipulation items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <Sparkles className="h-3 w-3 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
                  <span>{cmd}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
                {copy.hint}
              </span>
              {isStreaming ? (
                <button
                  type="button"
                  onClick={() => setIsStreaming(false)}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.stop}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                >
                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>{copy.send}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {lastDispatch ? (
        <p role="status" aria-live="polite" className="font-mono text-xs text-[var(--text-muted)]">
          {lastDispatch}
        </p>
      ) : null}
    </div>
  );
}
