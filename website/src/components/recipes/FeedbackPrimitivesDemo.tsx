import { useEffect, useId, useRef, useState } from 'react';
import { Bell, Info } from 'lucide-react';
import { CopyCodeButton } from '@/components/chrome/CopyCodeButton';
import { EmptyState } from '@/components/chrome/EmptyState';
import { useToast } from '@/components/chrome/ToastProvider';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    toastSuccess: string;
    toastWarning: string;
    toastInfo: string;
    popoverTrigger: string;
    popoverBody: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyReset: string;
    hideEmpty: string;
    copyLabel: string;
  }
> = {
  en: {
    toastSuccess: 'Trigger success toast',
    toastWarning: 'Trigger warning toast',
    toastInfo: 'Trigger info toast',
    popoverTrigger: 'Inspect Popover',
    popoverBody: 'Dismisses on Escape or outside pointerdown. Uses aria-expanded and 1px hairline border.',
    emptyTitle: 'No matching rules found',
    emptyDesc: 'Try clearing your filter or switching back to all categories.',
    emptyReset: 'Reset filters',
    hideEmpty: 'Simulate empty state',
    copyLabel: 'Copy token snippet',
  },
  vi: {
    toastSuccess: 'Bật toast thành công',
    toastWarning: 'Bật toast cảnh báo',
    toastInfo: 'Bật toast thông tin',
    popoverTrigger: 'Mở Popover',
    popoverBody: 'Tự đóng khi nhấn Escape hoặc chạm ra ngoài. Dùng aria-expanded và viền 1px.',
    emptyTitle: 'Không tìm thấy quy tắc phù hợp',
    emptyDesc: 'Thử xóa bộ lọc hoặc quay lại tất cả danh mục.',
    emptyReset: 'Đặt lại bộ lọc',
    hideEmpty: 'Mô phỏng trạng thái trống',
    copyLabel: 'Sao chép đoạn token',
  },
  zh: {
    toastSuccess: '触发成功提示',
    toastWarning: '触发警告提示',
    toastInfo: '触发信息提示',
    popoverTrigger: '打开 Popover',
    popoverBody: '按 Escape 或点击外部关闭。使用 aria-expanded 与 1px 细边框。',
    emptyTitle: '未找到匹配的规则',
    emptyDesc: '请尝试清除筛选条件或返回全部分类。',
    emptyReset: '重置筛选',
    hideEmpty: '模拟空状态',
    copyLabel: '复制令牌片段',
  },
  ja: {
    toastSuccess: '成功トースト表示',
    toastWarning: '警告トースト表示',
    toastInfo: '情報トースト表示',
    popoverTrigger: 'Popover を開く',
    popoverBody: 'Escape または外部タップで閉じます。aria-expanded と 1px 境界線を使用。',
    emptyTitle: '一致するルールが見つかりません',
    emptyDesc: 'フィルターをクリアするか、すべてのカテゴリに戻ってください。',
    emptyReset: 'フィルターをリセット',
    hideEmpty: '空状態をシミュレート',
    copyLabel: 'スニペットをコピー',
  },
  ko: {
    toastSuccess: '성공 토스트 표시',
    toastWarning: '경고 토스트 표시',
    toastInfo: '정보 토스트 표시',
    popoverTrigger: 'Popover 열기',
    popoverBody: 'Escape 또는 외부 클릭 시 닫힙니다. aria-expanded 및 1px 테두리 적용.',
    emptyTitle: '일치하는 규칙이 없습니다',
    emptyDesc: '필터를 초기화하거나 전체 카테고리로 돌아가세요.',
    emptyReset: '필터 초기화',
    hideEmpty: '빈 상태 시뮬레이션',
    copyLabel: '스니펫 복사',
  },
  es: {
    toastSuccess: 'Lanzar toast de éxito',
    toastWarning: 'Lanzar toast de aviso',
    toastInfo: 'Lanzar toast informativo',
    popoverTrigger: 'Abrir Popover',
    popoverBody: 'Se cierra con Escape o clic exterior. Usa aria-expanded y borde hairline de 1px.',
    emptyTitle: 'No se encontraron reglas',
    emptyDesc: 'Prueba limpiar el filtro o volver a todas las categorías.',
    emptyReset: 'Restablecer filtros',
    hideEmpty: 'Simular estado vacío',
    copyLabel: 'Copiar fragmento',
  },
};

export function FeedbackPrimitivesDemo() {
  const { locale } = useI18n();
  const { toast } = useToast();
  const copy = DEMO_COPY[locale];

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showEmpty, setShowEmpty] = useState(true);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [popoverOpen]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toast({ title: copy.toastSuccess, tone: 'success' })}
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-emerald-500"
        >
          <Bell className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
          <span>{copy.toastSuccess}</span>
        </button>
        <button
          type="button"
          onClick={() => toast({ title: copy.toastWarning, tone: 'warning' })}
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-amber-500"
        >
          <Bell className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.75} />
          <span>{copy.toastWarning}</span>
        </button>
        <button
          type="button"
          onClick={() => toast({ title: copy.toastInfo, tone: 'info' })}
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          <Info className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
          <span>{copy.toastInfo}</span>
        </button>

        <CopyCodeButton
          code="--border-hairline: oklch(0.88 0.01 260);"
          label={copy.copyLabel}
        />

        <div ref={popoverRef} className="relative">
          <button
            type="button"
            onClick={() => setPopoverOpen((prev) => !prev)}
            aria-expanded={popoverOpen}
            aria-controls={popoverId}
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            {copy.popoverTrigger}
          </button>
          {popoverOpen ? (
            <div
              id={popoverId}
              role="dialog"
              aria-label={copy.popoverTrigger}
              className="absolute left-0 top-full z-30 mt-2 w-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-xs text-[var(--text-muted)] shadow-lg"
            >
              {copy.popoverBody}
            </div>
          ) : null}
        </div>
      </div>

      {showEmpty ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          actionLabel={copy.emptyReset}
          onAction={() => setShowEmpty(false)}
        />
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <span className="text-xs text-[var(--text-muted)]">15 / 15</span>
          <button
            type="button"
            onClick={() => setShowEmpty(true)}
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            {copy.hideEmpty}
          </button>
        </div>
      )}
    </div>
  );
}
