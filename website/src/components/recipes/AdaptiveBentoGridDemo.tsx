import { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

interface BentoCell {
  id: string;
  span: string;
  eyebrow: Record<Locale, string>;
  title: Record<Locale, string>;
  metric: string;
}

const BENTO_CELLS: readonly BentoCell[] = [
  {
    id: 'hero-metric',
    span: 'sm:col-span-2 lg:col-span-2',
    eyebrow: {
      en: 'PRIMARY KPI',
      vi: 'CHỈ SỐ CHÍNH',
      zh: '核心指标',
      ja: '主要 KPI',
      ko: '핵심 KPI',
      es: 'KPI PRINCIPAL',
    },
    title: {
      en: 'WCAG AA Compliance',
      vi: 'Độ đạt chuẩn WCAG AA',
      zh: 'WCAG AA 合规率',
      ja: 'WCAG AA 準拠率',
      ko: 'WCAG AA 준수율',
      es: 'Cumplimiento WCAG AA',
    },
    metric: '100%',
  },
  {
    id: 'latency',
    span: 'sm:col-span-1 lg:col-span-1',
    eyebrow: {
      en: 'GPU BUDGET',
      vi: 'NGÂN SÁCH GPU',
      zh: 'GPU 预算',
      ja: 'GPU バジェット',
      ko: 'GPU 예산',
      es: 'PRESUPUESTO GPU',
    },
    title: {
      en: 'Compositor Only',
      vi: 'Chỉ Compositor',
      zh: '仅合成器图层',
      ja: 'コンポジタ専用',
      ko: '컴포지터 전용',
      es: 'Solo compositor',
    },
    metric: '60fps',
  },
  {
    id: 'touch',
    span: 'sm:col-span-1 lg:col-span-1',
    eyebrow: {
      en: 'TOUCH TARGET',
      vi: 'VÙNG CHẠM',
      zh: '触控热区',
      ja: 'タップ領域',
      ko: '터치 영역',
      es: 'OBJETIVO TÁCTIL',
    },
    title: {
      en: 'Minimum Tap',
      vi: 'Chạm tối thiểu',
      zh: '最小触控尺寸',
      ja: '最小タップ寸法',
      ko: '최소 탭 크기',
      es: 'Toque mínimo',
    },
    metric: '44px',
  },
  {
    id: 'polarity',
    span: 'sm:col-span-2 lg:col-span-3',
    eyebrow: {
      en: 'DUAL POLARITY',
      vi: 'HAI CỰC MÀU',
      zh: '双极主题',
      ja: 'デュアル極性',
      ko: '이중 극성',
      es: 'DOBLE POLARIDAD',
    },
    title: {
      en: 'Obsidian Dark & Crisp Light OKLCH Tokens',
      vi: 'Bộ token OKLCH Obsidian Dark & Crisp Light',
      zh: 'Obsidian Dark 与 Crisp Light OKLCH 令牌',
      ja: 'Obsidian Dark & Crisp Light OKLCH トークン',
      ko: 'Obsidian Dark & Crisp Light OKLCH 토큰',
      es: 'Tokens OKLCH Obsidian Dark y Crisp Light',
    },
    metric: '4 Presets',
  },
  {
    id: 'ime',
    span: 'sm:col-span-2 lg:col-span-1',
    eyebrow: {
      en: 'IME SAFE',
      vi: 'AN TOÀN IME',
      zh: '输入法安全',
      ja: 'IME 安全',
      ko: 'IME 안전',
      es: 'SEGURO PARA IME',
    },
    title: {
      en: 'Vietnamese & CJK',
      vi: 'Tiếng Việt & CJK',
      zh: '越南语与中日韩',
      ja: 'ベトナム語 & CJK',
      ko: '베트남어 및 CJK',
      es: 'Vietnamita y CJK',
    },
    metric: 'Telex/IME',
  },
] as const;

const SELECTED_LABEL: Record<Locale, string> = {
  en: 'Selected cell:',
  vi: 'Ô đang chọn:',
  zh: '当前选中单元格：',
  ja: '選択中のセル:',
  ko: '선택된 셀:',
  es: 'Celda seleccionada:',
};

export function AdaptiveBentoGridDemo() {
  const { locale } = useI18n();
  const [selectedId, setSelectedId] = useState<string>('hero-metric');

  const activeCell = BENTO_CELLS.find((c) => c.id === selectedId) ?? BENTO_CELLS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-primary)]">
          <LayoutGrid className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
          <span>
            {SELECTED_LABEL[locale]}{' '}
            <strong className="text-[var(--brand-primary)]">{activeCell.title[locale]}</strong>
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
                {cell.eyebrow[locale]}
              </div>
              <div className="mt-1.5 font-site-display text-sm font-semibold text-[var(--text-primary)]">
                {cell.title[locale]}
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
