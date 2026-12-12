import { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const BENTO_CELLS = [
  {
    id: 'hero-metric',
    span: 'sm:col-span-2 lg:col-span-2',
    eyebrowEn: 'PRIMARY KPI',
    eyebrowVi: 'CHỈ SỐ CHÍNH',
    titleEn: 'WCAG AA Compliance',
    titleVi: 'Độ đạt chuẩn WCAG AA',
    metric: '100%',
  },
  {
    id: 'latency',
    span: 'sm:col-span-1 lg:col-span-1',
    eyebrowEn: 'GPU BUDGET',
    eyebrowVi: 'NGÂN SÁCH GPU',
    titleEn: 'Compositor Only',
    titleVi: 'Chỉ Compositor',
    metric: '60fps',
  },
  {
    id: 'touch',
    span: 'sm:col-span-1 lg:col-span-1',
    eyebrowEn: 'TOUCH TARGET',
    eyebrowVi: 'VÙNG CHẠM',
    titleEn: 'Minimum Tap',
    titleVi: 'Chạm tối thiểu',
    metric: '44px',
  },
  {
    id: 'polarity',
    span: 'sm:col-span-2 lg:col-span-3',
    eyebrowEn: 'DUAL POLARITY',
    eyebrowVi: 'HAI CỰC MÀU',
    titleEn: 'Obsidian Dark & Crisp Light OKLCH Tokens',
    titleVi: 'Bộ token OKLCH Obsidian Dark & Crisp Light',
    metric: '4 Presets',
  },
  {
    id: 'ime',
    span: 'sm:col-span-2 lg:col-span-1',
    eyebrowEn: 'IME SAFE',
    eyebrowVi: 'AN TOÀN IME',
    titleEn: 'Vietnamese',
    titleVi: 'Tiếng Việt',
    metric: 'Telex/VNI',
  },
] as const;

export function AdaptiveBentoGridDemo() {
  const { locale } = useI18n();
  const isVi = locale === 'vi';
  const [selectedId, setSelectedId] = useState<string>('hero-metric');

  const activeCell = BENTO_CELLS.find((c) => c.id === selectedId) ?? BENTO_CELLS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-primary)]">
          <LayoutGrid className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
          <span>
            {isVi ? 'Ô đang chọn:' : 'Selected cell:'}{' '}
            <strong className="text-[var(--brand-primary)]">
              {isVi ? activeCell.titleVi : activeCell.titleEn}
            </strong>
          </span>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {activeCell.metric}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BENTO_CELLS.map((cell) => {
          const isSelected = cell.id === selectedId;
          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => setSelectedId(cell.id)}
              className={`${cell.span} min-h-11 min-w-0 rounded-xl border p-4 text-left transition-colors ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]/70 hover:border-[var(--brand-primary)]'
              }`}
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                {isVi ? cell.eyebrowVi : cell.eyebrowEn}
              </div>
              <div className="mt-1.5 font-site-display text-sm font-semibold text-[var(--text-primary)]">
                {isVi ? cell.titleVi : cell.titleEn}
              </div>
              <div className="mt-3 font-mono text-xl font-bold tabular-nums text-[var(--brand-primary)]">
                {cell.metric}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
