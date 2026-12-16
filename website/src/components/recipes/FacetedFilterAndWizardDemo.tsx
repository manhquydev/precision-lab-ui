import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Filter, Search, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    searchLabel: string;
    searchPlaceholder: string;
    filtersButton: string;
    clearAll: string;
    facets: Array<{ id: string; label: string }>;
    draftSaved: string;
    steps: [string, string];
    workspaceLabel: string;
    validationError: string;
    reviewPrefix: string;
    completeNotice: string;
    back: string;
    next: string;
    finish: string;
  }
> = {
  en: {
    searchLabel: 'Filter workspace capabilities',
    searchPlaceholder: 'Search capabilities...',
    filtersButton: 'Filters',
    clearAll: 'Clear all',
    facets: [
      { id: 'edge', label: 'Edge Runtime' },
      { id: 'a11y', label: 'WCAG 2.2 AA' },
      { id: 'zero-deps', label: 'Zero Deps' },
    ],
    draftSaved: 'Draft saved',
    steps: ['Scope', 'Review'],
    workspaceLabel: 'Workspace slug (min 3 chars)',
    validationError: 'Enter at least 3 characters for the workspace slug.',
    reviewPrefix: 'Active capabilities:',
    completeNotice: 'Setup complete. Configuration is ready.',
    back: 'Back',
    next: 'Continue',
    finish: 'Finish setup',
  },
  vi: {
    searchLabel: 'Lọc tính năng không gian làm việc',
    searchPlaceholder: 'Tìm tính năng...',
    filtersButton: 'Bộ lọc',
    clearAll: 'Xóa tất cả',
    facets: [
      { id: 'edge', label: 'Edge Runtime' },
      { id: 'a11y', label: 'Chuẩn WCAG 2.2 AA' },
      { id: 'zero-deps', label: 'Không phụ thuộc' },
    ],
    draftSaved: 'Đã lưu nháp',
    steps: ['Phạm vi', 'Kiểm tra'],
    workspaceLabel: 'Tên định danh workspace (tối thiểu 3 ký tự)',
    validationError: 'Vui lòng nhập ít nhất 3 ký tự cho tên định danh.',
    reviewPrefix: 'Tiêu chí đang chọn:',
    completeNotice: 'Hoàn tất thiết lập. Cấu hình đã sẵn sàng.',
    back: 'Quay lại',
    next: 'Tiếp tục',
    finish: 'Hoàn tất',
  },
  zh: {
    searchLabel: '筛选工作区能力',
    searchPlaceholder: '搜索能力...',
    filtersButton: '筛选',
    clearAll: '清除全部',
    facets: [
      { id: 'edge', label: '边缘运行时' },
      { id: 'a11y', label: 'WCAG 2.2 AA' },
      { id: 'zero-deps', label: '零依赖' },
    ],
    draftSaved: '草稿已保存',
    steps: ['范围', '确认'],
    workspaceLabel: '工作区标识（至少 3 个字符）',
    validationError: '请输入至少 3 个字符的工作区标识。',
    reviewPrefix: '已选能力：',
    completeNotice: '设置完成，配置已就绪。',
    back: '上一步',
    next: '继续',
    finish: '完成设置',
  },
  ja: {
    searchLabel: 'ワークスペース機能の絞り込み',
    searchPlaceholder: '機能を検索...',
    filtersButton: 'フィルター',
    clearAll: 'すべてクリア',
    facets: [
      { id: 'edge', label: 'Edge ランタイム' },
      { id: 'a11y', label: 'WCAG 2.2 AA' },
      { id: 'zero-deps', label: '依存なし' },
    ],
    draftSaved: '下書き保存済み',
    steps: ['範囲', '確認'],
    workspaceLabel: 'ワークスペーススラッグ（3文字以上）',
    validationError: 'ワークスペーススラッグは3文字以上で入力してください。',
    reviewPrefix: '選択中の機能:',
    completeNotice: 'セットアップが完了しました。',
    back: '戻る',
    next: '次へ',
    finish: '完了',
  },
  ko: {
    searchLabel: '워크스페이스 기능 필터',
    searchPlaceholder: '기능 검색...',
    filtersButton: '필터',
    clearAll: '모두 지우기',
    facets: [
      { id: 'edge', label: '에지 런타임' },
      { id: 'a11y', label: 'WCAG 2.2 AA' },
      { id: 'zero-deps', label: '무의존성' },
    ],
    draftSaved: '임시 저장됨',
    steps: ['범위', '검토'],
    workspaceLabel: '워크스페이스 슬러그 (최소 3자)',
    validationError: '워크스페이스 슬러그를 3자 이상 입력하세요.',
    reviewPrefix: '선택된 기능:',
    completeNotice: '설정이 완료되었습니다.',
    back: '이전',
    next: '계속',
    finish: '설정 완료',
  },
  es: {
    searchLabel: 'Filtrar capacidades del espacio',
    searchPlaceholder: 'Buscar capacidades...',
    filtersButton: 'Filtros',
    clearAll: 'Limpiar todo',
    facets: [
      { id: 'edge', label: 'Edge Runtime' },
      { id: 'a11y', label: 'WCAG 2.2 AA' },
      { id: 'zero-deps', label: 'Cero dependencias' },
    ],
    draftSaved: 'Borrador guardado',
    steps: ['Alcance', 'Revisión'],
    workspaceLabel: 'Identificador del espacio (mín. 3 caracteres)',
    validationError: 'Introduce al menos 3 caracteres para el identificador.',
    reviewPrefix: 'Capacidades activas:',
    completeNotice: 'Configuración completada y lista.',
    back: 'Atrás',
    next: 'Continuar',
    finish: 'Finalizar',
  },
};

export function FacetedFilterAndWizardDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const searchId = useId();
  const slugId = useId();
  const [query, setQuery] = useState('');
  const [selectedFacets, setSelectedFacets] = useState<string[]>(['a11y']);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [step, setStep] = useState<0 | 1>(0);
  const [workspaceSlug, setWorkspaceSlug] = useState('precision-ops');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const activeCount = selectedFacets.length + (query.trim() ? 1 : 0);

  const activeLabels = useMemo(
    () => copy.facets.filter((f) => selectedFacets.includes(f.id)).map((f) => f.label),
    [copy.facets, selectedFacets],
  );

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      setQuery('');
    }
  }

  function handleContinue() {
    if (step === 0) {
      if (workspaceSlug.trim().length < 3) {
        setErrorMsg(copy.validationError);
        return;
      }
      setErrorMsg(null);
      setStep(1);
    } else {
      setCompleted(true);
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <div
        data-slot="faceted-filter-toolbar"
        className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
      >
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <label htmlFor={searchId} className="block text-xs font-medium text-[var(--text-muted)]">
              {copy.searchLabel}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={copy.searchPlaceholder}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:hidden"
          >
            <Filter className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.filtersButton}</span>
            <span className="font-mono tabular-nums">{activeCount}</span>
          </button>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedFacets([]);
              }}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.clearAll}</span>
              <span className="font-mono tabular-nums">({activeCount})</span>
            </button>
          )}
        </div>

        <div
          className={`${mobileFiltersOpen ? 'flex' : 'hidden'} flex-wrap items-center gap-2 md:flex`}
          role="group"
          aria-label="Facet filters"
        >
          {copy.facets.map((facet) => {
            const pressed = selectedFacets.includes(facet.id);
            return (
              <button
                key={facet.id}
                type="button"
                aria-pressed={pressed}
                onClick={() =>
                  setSelectedFacets((prev) =>
                    prev.includes(facet.id) ? prev.filter((item) => item !== facet.id) : [...prev, facet.id],
                  )
                }
                className={`inline-flex min-h-11 touch-manipulation items-center rounded-lg border px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  pressed
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                }`}
              >
                {facet.label}
              </button>
            );
          })}
        </div>
      </div>

      <section
        data-slot="multi-step-wizard"
        className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
          <ol className="flex flex-wrap items-center gap-2" aria-label="Wizard steps">
            {copy.steps.map((label, idx) => (
              <li key={label}>
                <button
                  type="button"
                  aria-current={step === idx ? 'step' : undefined}
                  onClick={() => {
                    if (idx === 0) {
                      setErrorMsg(null);
                      setCompleted(false);
                      setStep(0);
                    }
                  }}
                  className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                    step === idx
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-mono tabular-nums">
                    {idx < step || completed ? <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" /> : `${idx + 1}.`}
                  </span>
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ol>

          <span
            role="status"
            aria-live="polite"
            className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs tabular-nums text-[var(--text-muted)]"
          >
            {copy.draftSaved}
          </span>
        </div>

        <div className="space-y-3 p-4">
          {step === 0 ? (
            <div className="space-y-1.5">
              <label htmlFor={slugId} className="block text-xs font-medium text-[var(--text-muted)]">
                {copy.workspaceLabel}
              </label>
              <input
                id={slugId}
                type="text"
                autoComplete="off"
                value={workspaceSlug}
                onChange={(e) => {
                  setWorkspaceSlug(e.target.value);
                  setErrorMsg(null);
                }}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
              />
            </div>
          ) : (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">{workspaceSlug}</strong> — {copy.reviewPrefix}{' '}
              <strong className="text-[var(--text-primary)]">
                {activeLabels.length > 0 ? activeLabels.join(', ') : '—'}
              </strong>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="rounded-lg border border-[var(--text-primary)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {completed && (
            <div role="status" aria-live="polite" className="rounded-lg border border-[var(--brand-primary)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium">
              {copy.completeNotice}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setCompleted(false);
              setStep(0);
            }}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.back}</span>
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <span>{step === 1 ? copy.finish : copy.next}</span>
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
