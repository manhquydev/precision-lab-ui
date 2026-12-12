import { useState } from 'react';
import { Check, Copy, SlidersHorizontal } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const MODES = [
  {
    id: 'editorial',
    label: { en: 'Editorial', vi: 'Biên tập', zh: '编辑风', ja: 'エディトリアル', ko: '에디토리얼', es: 'Editorial' } satisfies Record<Locale, string>,
    confidence: 96.4,
  },
  {
    id: 'tactical',
    label: { en: 'Tactical', vi: 'Chiến thuật', zh: '战术风', ja: 'タクティカル', ko: '택티컬', es: 'Táctico' } satisfies Record<Locale, string>,
    confidence: 92.8,
  },
  {
    id: 'spatial',
    label: { en: 'Spatial', vi: 'Không gian', zh: '空间风', ja: '空間 3D', ko: '공간 3D', es: 'Espacial' } satisfies Record<Locale, string>,
    confidence: 88.5,
  },
] as const;

const TACTILE_COPY: Record<
  Locale,
  {
    controlMode: string;
    confidence: string;
    strictTitle: string;
    strictDesc: string;
    strictAria: string;
    copied: string;
    copyToken: string;
  }
> = {
  en: {
    controlMode: 'Control Mode',
    confidence: 'Direction Confidence',
    strictTitle: 'Strict Guardrail Mode',
    strictDesc: 'Enforce >= 44px touch targets and WCAG AA contrast.',
    strictAria: 'Toggle strict guardrail mode',
    copied: 'Copied',
    copyToken: 'Copy token',
  },
  vi: {
    controlMode: 'Chế độ điều khiển',
    confidence: 'Độ tin cậy gợi ý',
    strictTitle: 'Kiểm định nghiêm ngặt',
    strictDesc: 'Bắt buộc vùng chạm >= 44px và tương phản WCAG AA.',
    strictAria: 'Bật kiểm định nghiêm ngặt',
    copied: 'Đã chép',
    copyToken: 'Chép token',
  },
  zh: {
    controlMode: '控制模式',
    confidence: '方向置信度',
    strictTitle: '严格护栏模式',
    strictDesc: '强制 >= 44px 触控热区与 WCAG AA 对比度。',
    strictAria: '切换严格护栏模式',
    copied: '已复制',
    copyToken: '复制令牌',
  },
  ja: {
    controlMode: '制御モード',
    confidence: '方向性の信頼度',
    strictTitle: '厳格ガードレールモード',
    strictDesc: '44px 以上のタップ領域と WCAG AA コントラストを強制します。',
    strictAria: '厳格ガードレールモードを切り替え',
    copied: 'コピー済み',
    copyToken: 'トークンをコピー',
  },
  ko: {
    controlMode: '제어 모드',
    confidence: '방향성 신뢰도',
    strictTitle: '엄격 가드레일 모드',
    strictDesc: '>= 44px 터치 영역과 WCAG AA 대비를 강제합니다.',
    strictAria: '엄격 가드레일 모드 전환',
    copied: '복사됨',
    copyToken: '토큰 복사',
  },
  es: {
    controlMode: 'Modo de control',
    confidence: 'Confianza de dirección',
    strictTitle: 'Modo de barreras estricto',
    strictDesc: 'Exige objetivos táctiles >= 44px y contraste WCAG AA.',
    strictAria: 'Alternar modo de barreras estricto',
    copied: 'Copiado',
    copyToken: 'Copiar token',
  },
};

export function TactileControlsDemo() {
  const { locale } = useI18n();
  const copy = TACTILE_COPY[locale];
  const [selectedMode, setSelectedMode] = useState<(typeof MODES)[number]['id']>('editorial');
  const [strictGuardrails, setStrictGuardrails] = useState(true);
  const [copied, setCopied] = useState(false);

  const activeIndex = MODES.findIndex((m) => m.id === selectedMode);
  const currentMode = MODES[activeIndex] ?? MODES[0];

  const handleCopyToken = async () => {
    const snippet = `--pl-mode: ${currentMode.id}; --pl-strict: ${strictGuardrails ? '1' : '0'};`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Compositor Segmented Control + Confidence Meter */}
      <div className="space-y-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
            {copy.controlMode}
          </span>
          <span className="font-mono text-xs tabular-nums text-[var(--brand-primary)]">
            {currentMode.confidence.toFixed(1)}%
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={copy.controlMode}
          className="relative grid grid-cols-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          {MODES.map((mode) => {
            const isSelected = mode.id === selectedMode;
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedMode(mode.id)}
                className={`relative z-10 inline-flex min-h-11 items-center justify-center rounded-md px-2 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode.label[locale]}
              </button>
            );
          })}
        </div>

        {/* Confidence Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">{copy.confidence}</span>
            <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
              {currentMode.confidence.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div
              className="h-full origin-left rounded-full bg-[var(--brand-primary)] transition-transform duration-300"
              style={{ transform: `scaleX(${currentMode.confidence / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Accessible Switch + Copy Feedback Pill */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--text-primary)]">{copy.strictTitle}</p>
            <p className="text-xs text-[var(--text-muted)]">{copy.strictDesc}</p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={strictGuardrails}
            aria-label={copy.strictAria}
            onClick={() => setStrictGuardrails((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg px-1"
          >
            <span
              className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-colors ${
                strictGuardrails
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-muted)]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-200 ${
                  strictGuardrails
                    ? 'translate-x-6 bg-[var(--brand-foreground)]'
                    : 'translate-x-1 bg-[var(--text-primary)]'
                }`}
              />
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
          <code className="truncate font-mono text-xs text-[var(--text-muted)]">
            --pl-mode: {currentMode.id};
          </code>
          <button
            type="button"
            onClick={handleCopyToken}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>{copied ? copy.copied : copy.copyToken}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
