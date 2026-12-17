import { useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

type TriageFilter = 'all' | 'urgent' | 'needs-review';
type TriageViewState = 'ready' | 'loading' | 'empty' | 'error';

interface TriageDemoCopy {
  all: string;
  urgent: string;
  needsReview: string;
  approve: string;
  approved: string;
  assign: string;
  assigned: string;
  open: string;
  priority: string;
  reported: string;
  requester: string;
  assignee: string;
  summary: string;
  inspector: string;
  close: string;
  emptyTitle: string;
  emptyHint: string;
  errorTitle: string;
  errorHint: string;
  retry: string;
}

const TRIAGE_COPY: Record<Locale, TriageDemoCopy> = {
  en: {
    all: 'All',
    urgent: 'Urgent',
    needsReview: 'Needs Review',
    approve: 'Approve',
    approved: 'Approved',
    assign: 'Assign',
    assigned: 'Assigned',
    open: 'Open',
    priority: 'Priority',
    reported: 'Reported',
    requester: 'Requester',
    assignee: 'Assignee',
    summary: 'Summary',
    inspector: 'Inspector',
    close: 'Close',
    emptyTitle: 'No items match this filter',
    emptyHint: 'Switch back to All or Ready to inspect incoming operational items.',
    errorTitle: 'Unable to load triage queue',
    errorHint: 'The queue snapshot timed out. Retry to restore the latest operational items.',
    retry: 'Retry',
  },
  vi: {
    all: 'Tất cả',
    urgent: 'Khẩn cấp',
    needsReview: 'Cần duyệt',
    approve: 'Phê duyệt',
    approved: 'Đã duyệt',
    assign: 'Phân công',
    assigned: 'Đã giao',
    open: 'Đang mở',
    priority: 'Mức độ',
    reported: 'Thời điểm',
    requester: 'Người gửi',
    assignee: 'Phụ trách',
    summary: 'Tóm tắt',
    inspector: 'Chi tiết',
    close: 'Đóng',
    emptyTitle: 'Không có mục phù hợp',
    emptyHint: 'Chuyển về Tất cả hoặc Ready để xem các mục đang chờ xử lý.',
    errorTitle: 'Không thể tải hàng đợi',
    errorHint: 'Kết nối hàng đợi quá hạn. Thử lại để khôi phục dữ liệu mới nhất.',
    retry: 'Thử lại',
  },
  zh: {
    all: '全部',
    urgent: '紧急',
    needsReview: '待审核',
    approve: '批准',
    approved: '已批准',
    assign: '指派',
    assigned: '已指派',
    open: '待处理',
    priority: '优先级',
    reported: '报告时间',
    requester: '提交人',
    assignee: '负责人',
    summary: '摘要',
    inspector: '检查器',
    close: '关闭',
    emptyTitle: '暂无匹配条目',
    emptyHint: '切换回全部或 Ready 以查看待处理运营条目。',
    errorTitle: '无法加载分诊队列',
    errorHint: '队列快照超时，请重试以恢复最新运营条目。',
    retry: '重试',
  },
  ja: {
    all: 'すべて',
    urgent: '緊急',
    needsReview: '要レビュー',
    approve: '承認',
    approved: '承認済み',
    assign: '割り当て',
    assigned: '担当済み',
    open: '未対応',
    priority: '優先度',
    reported: '報告日時',
    requester: '依頼者',
    assignee: '担当者',
    summary: '概要',
    inspector: 'インスペクタ',
    close: '閉じる',
    emptyTitle: '一致する項目がありません',
    emptyHint: 'すべてまたは Ready に戻して待機中の項目を確認してください。',
    errorTitle: 'トリアージキューを読み込めません',
    errorHint: 'スナップショットがタイムアウトしました。再試行してください。',
    retry: '再試行',
  },
  ko: {
    all: '전체',
    urgent: '긴급',
    needsReview: '검토 필요',
    approve: '승인',
    approved: '승인됨',
    assign: '배정',
    assigned: '배정됨',
    open: '열림',
    priority: '우선순위',
    reported: '보고 시각',
    requester: '요청자',
    assignee: '담당자',
    summary: '요약',
    inspector: '인스펙터',
    close: '닫기',
    emptyTitle: '일치하는 항목이 없습니다',
    emptyHint: '전체 또는 Ready 상태로 전환하여 대기 항목을 확인하세요.',
    errorTitle: '트리아지 큐를 불러올 수 없습니다',
    errorHint: '대기열 스냅샷 시간이 초과되었습니다. 다시 시도하세요.',
    retry: '다시 시도',
  },
  es: {
    all: 'Todos',
    urgent: 'Urgente',
    needsReview: 'Requiere revisión',
    approve: 'Aprobar',
    approved: 'Aprobado',
    assign: 'Asignar',
    assigned: 'Asignado',
    open: 'Abierto',
    priority: 'Prioridad',
    reported: 'Reportado',
    requester: 'Solicitante',
    assignee: 'Responsable',
    summary: 'Resumen',
    inspector: 'Inspector',
    close: 'Cerrar',
    emptyTitle: 'No hay elementos coincidentes',
    emptyHint: 'Vuelve a Todos o Ready para revisar los elementos pendientes.',
    errorTitle: 'No se pudo cargar la cola de triaje',
    errorHint: 'La instantánea agotó el tiempo. Reintenta para restaurar la cola.',
    retry: 'Reintentar',
  },
};

interface DemoTriageItem {
  id: string;
  title: string;
  priority: 'urgent' | 'needs-review' | 'normal';
  status: 'open' | 'approved' | 'assigned';
  requester: string;
  assignee: string;
  timestamp: string;
  summary: string;
}

const INITIAL_ITEMS: DemoTriageItem[] = [
  {
    id: 'TRG-4018',
    title: 'Checkout VAT exemption mismatch for EU B2B invoices',
    priority: 'urgent',
    status: 'open',
    requester: 'Linh Nguyen',
    assignee: 'Unassigned',
    timestamp: '2026-12-17 09:42',
    summary: 'Reverse-charge tax ID validation passed on checkout, but PDF receipt still applied standard 20% rate.',
  },
  {
    id: 'TRG-4017',
    title: 'Role permission boundary review on workspace export',
    priority: 'needs-review',
    status: 'open',
    requester: 'Kenji Sato',
    assignee: 'Maya Lin',
    timestamp: '2026-12-17 09:15',
    summary: 'Read-only auditors requested CSV export access for quarterly compliance sign-off.',
  },
  {
    id: 'TRG-4015',
    title: 'Rate-limit burst threshold on public catalog endpoint',
    priority: 'urgent',
    status: 'open',
    requester: 'Elena Vance',
    assignee: 'Unassigned',
    timestamp: '2026-12-17 08:30',
    summary: 'Partner integration hit 429 responses during catalog sync window; verify burst allowance.',
  },
];

export function SplitPaneTriageInspectorDemo() {
  const { locale } = useI18n();
  const copy = TRIAGE_COPY[locale];

  const [items, setItems] = useState<DemoTriageItem[]>(INITIAL_ITEMS);
  const [filter, setFilter] = useState<TriageFilter>('all');
  const [viewState, setViewState] = useState<TriageViewState>('ready');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ITEMS[0].id);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const visibleItems = items.filter((item) => filter === 'all' || item.priority === filter);
  const activeItem = visibleItems.find((item) => item.id === selectedId) ?? visibleItems[0] ?? null;

  const statusLabel = (st: DemoTriageItem['status']) => {
    if (st === 'approved') return copy.approved;
    if (st === 'assigned') return copy.assigned;
    return copy.open;
  };

  const selectItem = (id: string, openMobileSheet = false) => {
    setSelectedId(id);
    if (
      openMobileSheet &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches
    ) {
      dialogRef.current?.showModal();
    }
  };

  const handleRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (visibleItems.length === 0) return;
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      if (visibleItems[index]) selectItem(visibleItems[index].id, true);
      return;
    }
    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown') nextIndex = (index + 1) % visibleItems.length;
    else if (e.key === 'ArrowUp') nextIndex = (index - 1 + visibleItems.length) % visibleItems.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = visibleItems.length - 1;
    if (nextIndex !== null) {
      e.preventDefault();
      const target = visibleItems[nextIndex];
      if (target) {
        setSelectedId(target.id);
        rowRefs.current[target.id]?.focus();
      }
    }
  };

  const handleApprove = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'approved' } : item))
    );
  };

  const handleAssign = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'assigned', assignee: 'On-call Lead' } : item
      )
    );
  };

  const renderInspector = (item: DemoTriageItem) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
          {item.id}
        </span>
        <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]">
          {statusLabel(item.status)}
        </span>
      </div>
      <h4 className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{item.title}</h4>
      <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs">
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.priority}
          </dt>
          <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{item.priority}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.reported}
          </dt>
          <dd className="mt-0.5 font-mono tabular-nums text-[var(--text-primary)]">
            {item.timestamp}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.requester}
          </dt>
          <dd className="mt-0.5 truncate text-[var(--text-primary)]">{item.requester}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.assignee}
          </dt>
          <dd className="mt-0.5 truncate text-[var(--text-primary)]">{item.assignee}</dd>
        </div>
      </dl>
      <div>
        <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {copy.summary}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{item.summary}</p>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleApprove(item.id)}
          className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{item.status === 'approved' ? copy.approved : copy.approve}</span>
        </button>
        <button
          type="button"
          onClick={() => handleAssign(item.id)}
          className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
        >
          <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.assign}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-w-0 overflow-x-clip space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div
          role="tablist"
          aria-label="Queue filter"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          {(
            [
              { id: 'all', label: copy.all },
              { id: 'urgent', label: copy.urgent },
              { id: 'needs-review', label: copy.needsReview },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-11 touch-manipulation rounded-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                filter === tab.id
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="Inspector state"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          {(['ready', 'loading', 'empty', 'error'] as const).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={viewState === st}
              onClick={() => setViewState(st)}
              className={`min-h-11 touch-manipulation rounded-lg px-2.5 font-mono text-[11px] uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                viewState === st
                  ? 'bg-[var(--surface-canvas)] font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {viewState === 'loading' ? (
        <div role="status" aria-live="polite" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-20 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
              />
            ))}
          </div>
          <div className="hidden h-56 animate-pulse rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] lg:col-span-5 lg:block" />
        </div>
      ) : viewState === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <AlertTriangle className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{copy.errorTitle}</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">{copy.errorHint}</p>
          <button
            type="button"
            onClick={() => setViewState('ready')}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{copy.retry}</span>
          </button>
        </div>
      ) : viewState === 'empty' || visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-center">
          <Inbox className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{copy.emptyTitle}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.emptyHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div role="listbox" aria-label="Triage queue" className="min-w-0 space-y-2 lg:col-span-7">
            {visibleItems.map((item, idx) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[item.id] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectItem(item.id, true)}
                  onKeyDown={(e) => handleRowKeyDown(e, idx)}
                  className={`flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
                      {item.id}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="line-clamp-1 text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>{item.requester}</span>
                    <span className="font-mono text-[11px] uppercase tracking-wider">
                      {item.priority} / {statusLabel(item.status)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {activeItem ? (
            <aside
              aria-label={copy.inspector}
              className="hidden min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 lg:sticky lg:top-6 lg:col-span-5 lg:block"
            >
              {renderInspector(activeItem)}
            </aside>
          ) : null}
        </div>
      )}

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label={copy.inspector}
        className="overscroll-contain m-auto w-[min(100%-1.5rem,30rem)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {copy.inspector}
          </span>
          <button
            type="button"
            aria-label={copy.close}
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {activeItem ? renderInspector(activeItem) : null}
      </dialog>
    </div>
  );
}
