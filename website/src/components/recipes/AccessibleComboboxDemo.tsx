import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

interface ComboboxOption {
  value: string;
  label: string;
  description: string;
  disabled?: boolean;
}

const DEMO_COPY: Record<
  Locale,
  {
    label: string;
    placeholder: string;
    helper: string;
    empty: string;
    selectedPrefix: string;
    noneSelected: string;
    clearLabel: string;
    toggleLabel: string;
    options: ComboboxOption[];
  }
> = {
  en: {
    label: 'Target Runtime Region',
    placeholder: 'Search or select a region...',
    helper: 'Use ArrowUp/ArrowDown, Enter to select, Escape to close or clear (IME-safe).',
    empty: 'No matching regions found.',
    selectedPrefix: 'Selected:',
    noneSelected: 'None',
    clearLabel: 'Clear selection',
    toggleLabel: 'Toggle options',
    options: [
      { value: 'iad', label: 'iad-01 · Ashburn (US East)', description: 'Primary edge PoP · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · Singapore', description: 'APAC core hub · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · Ho Chi Minh City', description: 'VN edge node · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · Frankfurt', description: 'EU central cluster · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · Tokyo', description: 'Maintenance window (disabled)', disabled: true },
    ],
  },
  vi: {
    label: 'Vùng Runtime Mục Tiêu',
    placeholder: 'Tìm hoặc chọn vùng...',
    helper: 'Dùng Lên/Xuống, Enter để chọn, Esc để đóng hoặc xóa (an toàn bộ gõ Telex/VNI).',
    empty: 'Không tìm thấy vùng phù hợp.',
    selectedPrefix: 'Đã chọn:',
    noneSelected: 'Chưa chọn',
    clearLabel: 'Xóa lựa chọn',
    toggleLabel: 'Mở danh sách',
    options: [
      { value: 'iad', label: 'iad-01 · Ashburn (US East)', description: 'PoP chính · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · Singapore', description: 'Trung tâm APAC · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · TP. Hồ Chí Minh', description: 'Nút biên VN · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · Frankfurt', description: 'Cụm trung tâm EU · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · Tokyo', description: 'Đang bảo trì (tạm khóa)', disabled: true },
    ],
  },
  zh: {
    label: '目标运行区域',
    placeholder: '搜索或选择区域...',
    helper: '支持上下键导航、Enter 选择、Esc 关闭或清除（兼容中文输入法）。',
    empty: '未找到匹配区域。',
    selectedPrefix: '已选择：',
    noneSelected: '未选择',
    clearLabel: '清除选择',
    toggleLabel: '切换选项',
    options: [
      { value: 'iad', label: 'iad-01 · 阿什本 (美东)', description: '主边缘节点 · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · 新加坡', description: '亚太核心节点 · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · 胡志明市', description: '越南边缘节点 · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · 法兰克福', description: '欧洲中心集群 · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · 东京', description: '维护窗口（已禁用）', disabled: true },
    ],
  },
  ja: {
    label: 'ターゲット実行リージョン',
    placeholder: 'リージョンを検索または選択...',
    helper: '上下キーで移動、Enter で確定、Esc で閉じる・クリア（IME 対応）。',
    empty: '一致するリージョンがありません。',
    selectedPrefix: '選択中:',
    noneSelected: '未選択',
    clearLabel: '選択をクリア',
    toggleLabel: 'オプションを切り替え',
    options: [
      { value: 'iad', label: 'iad-01 · アッシュバーン (米国東部)', description: 'プライマリエッジ · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · シンガポール', description: 'APAC コアハブ · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · ホーチミン', description: 'VN エッジノード · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · フランクフルト', description: 'EU センター · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · 東京', description: 'メンテナンス中（無効）', disabled: true },
    ],
  },
  ko: {
    label: '대상 런타임 리전',
    placeholder: '리전 검색 또는 선택...',
    helper: '위/아래 화살표로 이동, Enter로 선택, Esc로 닫기/초기화 (IME 안전).',
    empty: '일치하는 리전이 없습니다.',
    selectedPrefix: '선택됨:',
    noneSelected: '없음',
    clearLabel: '선택 지우기',
    toggleLabel: '옵션 토글',
    options: [
      { value: 'iad', label: 'iad-01 · 애슈번 (미국 동부)', description: '기본 엣지 PoP · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · 싱가포르', description: 'APAC 코어 허브 · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · 호치민', description: 'VN 엣지 노드 · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · 프랑크푸르트', description: 'EU 중앙 클러스터 · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · 도쿄', description: '점검 중 (비활성)', disabled: true },
    ],
  },
  es: {
    label: 'Región de Ejecución',
    placeholder: 'Buscar o seleccionar región...',
    helper: 'Usa Arriba/Abajo, Enter para elegir, Esc para cerrar o limpiar (seguro para IME).',
    empty: 'No se encontraron regiones.',
    selectedPrefix: 'Seleccionado:',
    noneSelected: 'Ninguno',
    clearLabel: 'Limpiar selección',
    toggleLabel: 'Alternar opciones',
    options: [
      { value: 'iad', label: 'iad-01 · Ashburn (EE. UU. Este)', description: 'PoP principal · 12ms RTT' },
      { value: 'sin', label: 'sin-02 · Singapur', description: 'Nodo central APAC · 18ms RTT' },
      { value: 'sgn', label: 'sgn-01 · Ho Chi Minh', description: 'Nodo borde VN · 8ms RTT' },
      { value: 'fra', label: 'fra-03 · Fráncfort', description: 'Clúster central UE · 24ms RTT' },
      { value: 'nrt', label: 'nrt-01 · Tokio', description: 'En mantenimiento (deshabilitado)', disabled: true },
    ],
  },
};

export function AccessibleComboboxDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const inputId = useId();
  const listboxId = useId();
  const helperId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [value, setValue] = useState<string | null>('sin');
  const [open, setOpen] = useState(false);
  const selectedOption = useMemo(
    () => copy.options.find((o) => o.value === value) ?? null,
    [copy.options, value]
  );
  const [query, setQuery] = useState(selectedOption?.label ?? '');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const norm = query.trim().toLowerCase();
    if (!norm || (selectedOption && query === selectedOption.label)) return copy.options;
    return copy.options.filter(
      (o) =>
        o.label.toLowerCase().includes(norm) ||
        o.description.toLowerCase().includes(norm)
    );
  }, [copy.options, query, selectedOption]);

  const selectOpt = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    setValue(opt.value);
    setQuery(opt.label);
    setOpen(false);
  };

  const clearSelection = () => {
    setValue(null);
    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const moveIndex = (dir: 1 | -1) => {
    if (filtered.length === 0) return;
    for (let step = 1; step <= filtered.length; step += 1) {
      const idx = (activeIndex + dir * step + filtered.length) % filtered.length;
      if (!filtered[idx]?.disabled) {
        setActiveIndex(idx);
        return;
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      else moveIndex(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      else moveIndex(-1);
    } else if (e.key === 'Enter' && open) {
      const target = filtered[activeIndex];
      if (target && !target.disabled) {
        e.preventDefault();
        selectOpt(target);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setQuery(selectedOption?.label ?? '');
      } else if (value !== null || query.length > 0) {
        e.preventDefault();
        clearSelection();
      }
    }
  };

  const activeOption = open ? filtered[activeIndex] : undefined;

  return (
    <div className="space-y-4">
      <div className="relative max-w-md min-w-0">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
        >
          {copy.label}
        </label>
        <div className="flex min-h-11 w-full min-w-0 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] focus-within:border-[var(--brand-primary)]">
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={copy.placeholder}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeOption ? `${listboxId}-${activeOption.value}` : undefined}
            aria-describedby={helperId}
            className="min-h-11 w-full min-w-0 touch-manipulation bg-transparent px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none md:text-sm"
          />
          {(value !== null || query.length > 0) && (
            <button
              type="button"
              onClick={clearSelection}
              aria-label={copy.clearLabel}
              className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => {
              setOpen((prev) => !prev);
              inputRef.current?.focus();
            }}
            aria-label={copy.toggleLabel}
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-r-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        </div>
        <p id={helperId} className="mt-1.5 text-xs text-[var(--text-muted)]">
          {copy.helper}
        </p>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label={copy.label}
            className="absolute z-30 mt-1.5 max-h-[40dvh] w-full overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1 shadow-md"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-sm text-[var(--text-muted)]">{copy.empty}</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === activeIndex;
                return (
                  <li
                    key={opt.value}
                    id={`${listboxId}-${opt.value}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectOpt(opt)}
                    className={`flex min-h-11 cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors motion-reduce:transition-none ${
                      opt.disabled
                        ? 'cursor-not-allowed opacity-40'
                        : isHighlighted
                          ? 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                          : 'text-[var(--text-primary)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{opt.label}</span>
                      <span className="block truncate text-xs text-[var(--text-muted)]">
                        {opt.description}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={2} />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-muted)]">
        <span>{copy.selectedPrefix}</span>
        <span className="font-semibold text-[var(--text-primary)]">
          {selectedOption ? selectedOption.value : copy.noneSelected}
        </span>
      </div>
    </div>
  );
}
