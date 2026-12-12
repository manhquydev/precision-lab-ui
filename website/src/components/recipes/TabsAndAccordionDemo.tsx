import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    tabsHeading: string;
    tabs: Array<{ id: string; label: string; body: string }>;
    accordionHeading: string;
    singleMode: string;
    multipleMode: string;
    faq: Array<{ id: string; title: string; body: string }>;
  }
> = {
  en: {
    tabsHeading: 'WAI-ARIA Tabs (Roving Tabindex)',
    tabs: [
      { id: 'tokens', label: 'Tokens', body: 'Semantic CSS custom properties (--surface-canvas, --brand-primary, --brand-foreground) adapt cleanly across polarities.' },
      { id: 'keyboard', label: 'Keyboard', body: 'ArrowLeft / ArrowRight / Home / End move focus and selection while skipping disabled tabs.' },
      { id: 'motion', label: 'Motion', body: 'Transitions collapse cleanly under prefers-reduced-motion: reduce via motion-reduce:transition-none.' },
    ],
    accordionHeading: 'Accordion Disclosure',
    singleMode: 'Single',
    multipleMode: 'Multiple',
    faq: [
      { id: 'q1', title: 'Why invisible when collapsed?', body: 'Using visibility: hidden (invisible) prevents keyboard users from tabbing into hidden links inside closed panels.' },
      { id: 'q2', title: 'How does grid-rows-[0fr] animate?', body: 'Animating grid-template-rows from 0fr to 1fr avoids hardcoded max-height jumps and respects motion-reduce:transition-none.' },
    ],
  },
  vi: {
    tabsHeading: 'Tabs Chuẩn WAI-ARIA (Roving Tabindex)',
    tabs: [
      { id: 'tokens', label: 'Token', body: 'Biến CSS ngữ nghĩa (--surface-canvas, --brand-primary, --brand-foreground) thích ứng mượt mà giữa hai cực Sáng/Tối.' },
      { id: 'keyboard', label: 'Bàn phím', body: 'Phím Trái / Phải / Home / End di chuyển tiêu điểm và bỏ qua các tab bị vô hiệu hóa.' },
      { id: 'motion', label: 'Chuyển động', body: 'Hiệu ứng tự động tắt dưới prefers-reduced-motion: reduce qua motion-reduce:transition-none.' },
    ],
    accordionHeading: 'Accordion Đóng/Mở',
    singleMode: 'Mở đơn',
    multipleMode: 'Mở nhiều',
    faq: [
      { id: 'q1', title: 'Vì sao dùng invisible khi đóng?', body: 'Thuộc tính invisible ngăn người dùng bàn phím nhấn Tab lọt vào các phần tử ẩn bên trong.' },
      { id: 'q2', title: 'grid-rows-[0fr] hoạt động ra sao?', body: 'Chuyển đổi grid-template-rows từ 0fr sang 1fr tránh giật khung hình do max-height cố định.' },
    ],
  },
  zh: {
    tabsHeading: 'WAI-ARIA 选项卡 (移动 Tabindex)',
    tabs: [
      { id: 'tokens', label: '令牌', body: '语义化 CSS 变量在暗色与亮色模式间保持严格对比度。' },
      { id: 'keyboard', label: '键盘', body: '方向键与 Home/End 可切换焦点与选项，并自动跳过禁用项。' },
      { id: 'motion', label: '动效', body: '通过 motion-reduce:transition-none 尊重系统的减弱动态效果设置。' },
    ],
    accordionHeading: '手风琴折叠面板',
    singleMode: '单项展开',
    multipleMode: '多项展开',
    faq: [
      { id: 'q1', title: '为何折叠时使用 invisible？', body: '防止键盘焦点误入已折叠面板内部的交互元素。' },
      { id: 'q2', title: 'grid-rows-[0fr] 如何动画？', body: '从 0fr 过渡到 1fr 无需硬编码 max-height 数值。' },
    ],
  },
  ja: {
    tabsHeading: 'WAI-ARIA タブ (Roving Tabindex)',
    tabs: [
      { id: 'tokens', label: 'トークン', body: 'セマンティック CSS 変数によりダーク/ライト両極性で一貫したコントラストを維持します。' },
      { id: 'keyboard', label: 'キーボード', body: '矢印キーと Home/End で無効タブをスキップしながらフォーカス移動します。' },
      { id: 'motion', label: 'モーション', body: 'motion-reduce:transition-none により視差軽減設定に準拠します。' },
    ],
    accordionHeading: 'アコーディオン',
    singleMode: '単一',
    multipleMode: '複数',
    faq: [
      { id: 'q1', title: '折りたたみ時に invisible を使う理由は？', body: '閉じたパネル内の要素へ Tab フォーカスが移動するのを防ぎます。' },
      { id: 'q2', title: 'grid-rows-[0fr] の仕組みは？', body: 'max-height を固定せずにスムーズな開閉を実現します。' },
    ],
  },
  ko: {
    tabsHeading: 'WAI-ARIA 탭 (Roving Tabindex)',
    tabs: [
      { id: 'tokens', label: '토큰', body: '시맨틱 CSS 변수가 다크/라이트 모드 전반에서 일관된 대비를 유지합니다.' },
      { id: 'keyboard', label: '키보드', body: '화살표 키와 Home/End로 비활성 탭을 건너뛰며 포커스를 이동합니다.' },
      { id: 'motion', label: '모션', body: 'motion-reduce:transition-none으로 동작 줄이기 설정을 준수합니다.' },
    ],
    accordionHeading: '아코디언 패널',
    singleMode: '단일',
    multipleMode: '다중',
    faq: [
      { id: 'q1', title: '접혔을 때 invisible을 쓰는 이유는?', body: '닫힌 패널 내부 요소로 키보드 포커스가 들어가는 것을 방지합니다.' },
      { id: 'q2', title: 'grid-rows-[0fr] 동작 원리는?', body: '고정 max-height 없이 자연스러운 높이 전환을 제공합니다.' },
    ],
  },
  es: {
    tabsHeading: 'Pestañas WAI-ARIA (Roving Tabindex)',
    tabs: [
      { id: 'tokens', label: 'Tokens', body: 'Las variables CSS semánticas mantienen contraste AA en modos oscuro y claro.' },
      { id: 'keyboard', label: 'Teclado', body: 'Flechas y Home/End mueven el foco y la selección omitiendo pestañas deshabilitadas.' },
      { id: 'motion', label: 'Movimiento', body: 'Las transiciones respetan prefers-reduced-motion: reduce.' },
    ],
    accordionHeading: 'Acordeón',
    singleMode: 'Único',
    multipleMode: 'Múltiple',
    faq: [
      { id: 'q1', title: '¿Por qué usar invisible al colapsar?', body: 'Evita que el foco del teclado entre en enlaces ocultos dentro de paneles cerrados.' },
      { id: 'q2', title: '¿Cómo anima grid-rows-[0fr]?', body: 'Transiciona de 0fr a 1fr sin depender de valores fijos de max-height.' },
    ],
  },
};

export function TabsAndAccordionDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeTab, setActiveTab] = useState(copy.tabs[0].id);
  const [accMode, setAccMode] = useState<'single' | 'multiple'>('single');
  const [openIds, setOpenIds] = useState<string[]>(['q1']);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const next = (idx + dir + copy.tabs.length) % copy.tabs.length;
      setActiveTab(copy.tabs[next].id);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab(copy.tabs[0].id);
      tabRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = copy.tabs.length - 1;
      setActiveTab(copy.tabs[last].id);
      tabRefs.current[last]?.focus();
    }
  };

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      return accMode === 'single' ? [id] : [...prev, id];
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {copy.tabsHeading}
        </p>
        <div
          role="tablist"
          aria-label={copy.tabsHeading}
          className="flex min-w-0 gap-1 overflow-x-auto border-b border-[var(--border-hairline)]"
        >
          {copy.tabs.map((tab, idx) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`${baseId}-tab-${tab.id}`}
                type="button"
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`inline-flex min-h-11 shrink-0 touch-manipulation items-center border-b-2 px-3.5 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none ${
                  isSelected
                    ? 'border-[var(--brand-primary)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {copy.tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <div
              key={tab.id}
              id={`${baseId}-panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${tab.id}`}
              hidden={!isSelected}
              className="text-sm leading-relaxed text-[var(--text-muted)]"
            >
              {isSelected ? tab.body : null}
            </div>
          );
        })}
      </div>

      <div className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.accordionHeading}
          </p>
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
            {(['single', 'multiple'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={accMode === mode}
                onClick={() => {
                  setAccMode(mode);
                  if (mode === 'single' && openIds.length > 1) {
                    setOpenIds([openIds[0]]);
                  }
                }}
                className={`inline-flex min-h-11 touch-manipulation items-center rounded-md px-3 text-xs font-medium transition-colors ${
                  accMode === mode
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode === 'single' ? copy.singleMode : copy.multipleMode}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
          {copy.faq.map((item) => {
            const isOpen = openIds.includes(item.id);
            const triggerId = `${baseId}-acc-${item.id}`;
            const panelId = `${baseId}-acc-panel-${item.id}`;
            return (
              <div key={item.id} className="min-w-0">
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(item.id)}
                    className="flex min-h-11 w-full touch-manipulation items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
                  >
                    <span className="min-w-0 truncate">{item.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                    isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="min-w-0 overflow-hidden">
                    <div className="px-4 pb-3.5 text-sm leading-relaxed text-[var(--text-muted)]">
                      {item.body}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
