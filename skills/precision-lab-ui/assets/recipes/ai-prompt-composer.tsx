/**
 * Precision Lab Recipe: AI Prompt Composer
 * Includes: AiPromptComposer (+ default export)
 * Framework-port notes:
 * - Auto-growing <textarea> with accessible <label> / aria-label and text-base md:text-sm (iOS >= 16px).
 * - IME-safe onKeyDown (!e.nativeEvent.isComposing && e.keyCode !== 229): Enter submits, Shift+Enter inserts newline.
 * - Attachment chips with >= 44px (min-h-11 min-w-11 touch-manipulation) remove buttons.
 * - Model & reasoning-tier selector, `/` quick-prompt pills, tabular-nums context token budget meter (role="progressbar"),
 *   and Send vs Stop-streaming (type="button") button using --brand-primary / --brand-foreground.
 */
'use client';

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowUp,
  Cpu,
  FileCode2,
  Paperclip,
  Sparkles,
  Square,
  X,
} from 'lucide-react';

export interface ComposerAttachment {
  id: string;
  name: string;
  sizeLabel: string;
}

export interface QuickPromptPill {
  id: string;
  command: string;
  label: string;
  template: string;
}

export interface AiPromptComposerProps {
  models?: string[];
  reasoningTiers?: Array<'Low' | 'Medium' | 'High'>;
  quickPrompts?: QuickPromptPill[];
  maxContextTokens?: number;
  initialAttachments?: ComposerAttachment[];
  isStreaming?: boolean;
  onSend?: (payload: {
    prompt: string;
    model: string;
    reasoningTier: 'Low' | 'Medium' | 'High';
    attachments: ComposerAttachment[];
  }) => void;
  onStop?: () => void;
  className?: string;
}

const DEFAULT_MODELS = ['Claude Sonnet 4.5', 'Gemini 2.5 Pro', 'GPT-5 Codex'];
const DEFAULT_TIERS: Array<'Low' | 'Medium' | 'High'> = ['Low', 'Medium', 'High'];
const DEFAULT_QUICK_PROMPTS: QuickPromptPill[] = [
  {
    id: 'audit',
    command: '/audit',
    label: 'Contrast & layout check',
    template: '/audit Check contrast ratios, 44px touch targets, and 375px layout stacking.',
  },
  {
    id: 'tokens',
    command: '/tokens',
    label: 'Map OKLCH tokens',
    template: '/tokens Map surface, hairline border, and brand accent variables in OKLCH.',
  },
  {
    id: 'refactor',
    command: '/refactor',
    label: 'Extract shared component',
    template: '/refactor Extract a reusable typed component with reduced-motion guards.',
  },
];

const DEFAULT_ATTACHMENTS: ComposerAttachment[] = [
  { id: 'att-1', name: 'tokens.css', sizeLabel: '4.2 KB' },
  { id: 'att-2', name: 'dashboard-shell.tsx', sizeLabel: '11.8 KB' },
];

export function AiPromptComposer({
  models = DEFAULT_MODELS,
  reasoningTiers = DEFAULT_TIERS,
  quickPrompts = DEFAULT_QUICK_PROMPTS,
  maxContextTokens = 32000,
  initialAttachments = DEFAULT_ATTACHMENTS,
  isStreaming = false,
  onSend,
  onStop,
  className = '',
}: AiPromptComposerProps) {
  const composerId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState(models[0] ?? 'Claude Sonnet 4.5');
  const [reasoningTier, setReasoningTier] = useState<'Low' | 'Medium' | 'High'>(
    reasoningTiers[1] ?? 'Medium'
  );
  const [attachments, setAttachments] = useState<ComposerAttachment[]>(initialAttachments);

  const attachmentTokens = attachments.length * 1450;
  const promptTokens = Math.max(0, Math.ceil(prompt.trim().length / 4));
  const usedTokens = Math.min(maxContextTokens, attachmentTokens + promptTokens);
  const budgetPercent = Math.min(100, Math.round((usedTokens / maxContextTokens) * 100));
  const canSend = prompt.trim().length > 0 || attachments.length > 0;

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  };

  const handlePromptChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    resizeTextarea(e.target);
  };

  const handleSubmit = () => {
    if (isStreaming || !canSend) return;
    onSend?.({
      prompt: prompt.trim(),
      model: selectedModel,
      reasoningTier,
      attachments,
    });
    setPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAttachSample = () => {
    const nextIndex = attachments.length + 1;
    setAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}-${nextIndex}`,
        name: `spec-note-${nextIndex}.md`,
        sizeLabel: '2.4 KB',
      },
    ]);
  };

  const handleInsertQuickPrompt = (template: string) => {
    setPrompt(template);
    queueMicrotask(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        resizeTextarea(textareaRef.current);
      }
    });
  };

  return (
    <section
      data-slot="ai-prompt-composer"
      aria-label="Multimodal AI prompt composer"
      className={`min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
            <label htmlFor={`${composerId}-model`} className="sr-only">
              Select model
            </label>
            <select
              id={`${composerId}-model`}
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-base md:text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          <div
            role="radiogroup"
            aria-label="Reasoning tier"
            className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5"
          >
            {reasoningTiers.map((tier) => {
              const active = reasoningTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setReasoningTier(tier)}
                  className={`min-h-11 touch-manipulation rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                    active
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tier}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {usedTokens.toLocaleString()} / {maxContextTokens.toLocaleString()} tok
          </span>
          <div
            role="progressbar"
            aria-label="Context token budget"
            aria-valuemin={0}
            aria-valuemax={maxContextTokens}
            aria-valuenow={usedTokens}
            className="h-2 w-24 overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
          >
            <div
              className="h-full bg-[var(--brand-primary)] transition-[width] duration-150 motion-reduce:transition-none"
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      </div>

      {attachments.length > 0 ? (
        <ul className="mb-3 flex flex-wrap gap-2" aria-label="Attached context files">
          {attachments.map((file) => (
            <li
              key={file.id}
              className="inline-flex min-w-0 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-2.5 pr-1 text-xs text-[var(--text-primary)]"
            >
              <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
              <span className="max-w-[160px] truncate font-mono text-[11px] font-medium">
                {file.name}
              </span>
              <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                {file.sizeLabel}
              </span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => handleRemoveAttachment(file.id)}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <label htmlFor={`${composerId}-prompt`} className="sr-only">
          Prompt input
        </label>
        <textarea
          ref={textareaRef}
          id={`${composerId}-prompt`}
          aria-label="Prompt input"
          rows={2}
          value={prompt}
          onChange={handlePromptChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask Precision Lab to inspect, generate, or refine a surface. Type / for quick prompts."
          className="min-h-11 w-full resize-none bg-transparent text-base md:text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleAttachSample}
              aria-label="Attach context file"
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <Paperclip className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>Attach</span>
            </button>

            {quickPrompts.map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleInsertQuickPrompt(pill.template)}
                className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                <Sparkles className="h-3 w-3 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
                <span>{pill.command}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
              Enter to send · Shift+Enter newline
            </span>
            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop streaming response"
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                <Square className="h-3.5 w-3.5 fill-current" strokeWidth={1.8} aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSend}
                onClick={handleSubmit}
                aria-label="Send prompt"
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Send</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AiPromptComposer;
