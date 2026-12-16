import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Check,
  ChevronDown,
  Inbox,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

interface OrderRecord {
  id: string;
  customer: string;
  tier: string;
  region: string;
  slaPriority: 'Standard' | 'Priority';
  amountVnd: number;
}

const INITIAL_CUSTOMERS: Record<string, Record<Locale, string>> = {
  'ORD-4091': {
    en: 'Northstar Systems Inc.',
    vi: 'Công ty Cổ phần Sao Bắc',
    zh: '北极星系统有限公司',
    ja: 'ノーススターシステムズ株式会社',
    ko: '노스스타 시스템즈 주식회사',
    es: 'Northstar Systems S.A.',
  },
  'ORD-4092': {
    en: 'Meridian Digital Labs',
    vi: 'Kiến Trúc Số Phương Nam',
    zh: '子午线数字实验室',
    ja: 'メリディアン・デジタルラボ',
    ko: '메리디안 디지털 랩스',
    es: 'Meridian Digital Labs',
  },
  'ORD-4093': {
    en: 'Vanguard Studio',
    vi: 'Studio Minh Khai',
    zh: '先锋设计工作室',
    ja: 'ヴァンガードスタジオ',
    ko: '뱅가드 스튜디오',
    es: 'Estudio Vanguard',
  },
};

const ADMIN_DEMO_LABELS: Record<
  Locale,
  { closeModal: string; closePopover: string; placeholder: string }
> = {
  en: {
    closeModal: 'Close modal',
    closePopover: 'Close popover',
    placeholder: 'Acme Systems Inc.',
  },
  vi: {
    closeModal: 'Đóng hộp thoại',
    closePopover: 'Đóng cấu hình',
    placeholder: 'Công ty Cổ phần Sao Bắc',
  },
  zh: {
    closeModal: '关闭对话框',
    closePopover: '关闭配置浮层',
    placeholder: '北极星系统有限公司',
  },
  ja: {
    closeModal: 'ダイアログを閉じる',
    closePopover: '設定を閉じる',
    placeholder: 'ノーススターシステムズ株式会社',
  },
  ko: {
    closeModal: '모달 닫기',
    closePopover: '팝오버 닫기',
    placeholder: '노스스타 시스템즈 주식회사',
  },
  es: {
    closeModal: 'Cerrar modal',
    closePopover: 'Cerrar popover',
    placeholder: 'Northstar Systems S.A.',
  },
};

function getInitialOrders(locale: Locale): OrderRecord[] {
  return [
    {
      id: 'ORD-4091',
      customer: INITIAL_CUSTOMERS['ORD-4091'][locale],
      tier: 'Enterprise',
      region: 'HAN-01',
      slaPriority: 'Priority',
      amountVnd: 12500000,
    },
    {
      id: 'ORD-4092',
      customer: INITIAL_CUSTOMERS['ORD-4092'][locale],
      tier: 'Growth',
      region: 'SGN-02',
      slaPriority: 'Standard',
      amountVnd: 4200000,
    },
    {
      id: 'ORD-4093',
      customer: INITIAL_CUSTOMERS['ORD-4093'][locale],
      tier: 'Starter',
      region: 'SIN-01',
      slaPriority: 'Standard',
      amountVnd: 2200000,
    },
  ];
}

function syncOrdersLocale(prev: OrderRecord[], locale: Locale): OrderRecord[] {
  return prev.map((row) => {
    const defaults = INITIAL_CUSTOMERS[row.id];
    if (!defaults) return row;
    if (row.customer === defaults.en || row.customer === defaults.vi) {
      return { ...row, customer: defaults[locale] };
    }
    return row;
  });
}

function formatVnd(amount: number): string {
  return `₫${amount.toLocaleString('en-US')}`;
}

export function AdminCard({
  children,
  interactive = false,
  className = '',
}: {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 ${
        interactive
          ? 'transition-colors hover:border-[var(--brand-primary)]'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  badge,
  actions,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-site-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </h3>
          {badge && (
            <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-xs text-[var(--text-muted)]">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--text-muted)]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function AdminStatCard({
  label,
  value,
  delta,
  deltaTone = 'pass',
}: {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: 'pass' | 'fail';
}) {
  const toneClass =
    deltaTone === 'pass'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : 'bg-red-500/10 text-red-600 dark:text-red-400';

  return (
    <AdminCard>
      <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
          {value}
        </span>
        {delta && (
          <span className={`rounded px-1.5 py-0.5 font-mono text-xs tabular-nums ${toneClass}`}>
            {delta}
          </span>
        )}
      </div>
    </AdminCard>
  );
}

export function StickySaveBar({
  dirty,
  saving = false,
  label,
  discardLabel,
  saveLabel,
  savingLabel,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saving?: boolean;
  label: string;
  discardLabel: string;
  saveLabel: string;
  savingLabel: string;
  onReset: () => void;
  onSave: () => void;
}) {
  if (!dirty) return null;

  return (
    <div className="sticky bottom-4 z-30 mt-5 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
      <div
        className="h-1 w-full"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span className="text-sm text-[var(--text-primary)]">{label}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={saving}
            className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] disabled:opacity-50"
          >
            {discardLabel}
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-sm font-medium text-[var(--surface-canvas)] hover:opacity-90 disabled:opacity-50"
          >
            {saving ? savingLabel : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]">
        <Inbox className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h4 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
        {title}
      </h4>
      <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  closeLabel = 'Close modal',
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="precision-dialog m-auto mt-4 w-[min(92vw,36rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] sm:mt-[10dvh]"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
        <div>
          <h4 className="font-site-display text-lg font-bold text-[var(--text-primary)]">
            {title}
          </h4>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AdminModal open={open} title={title} onClose={onCancel}>
      <p className="text-sm leading-relaxed text-[var(--text-muted)]">{body}</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-11 min-w-11 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700"
        >
          {confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
}

export function AdminSurfacePatternsDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].adminSurface;
  const demoLabels = ADMIN_DEMO_LABELS[locale];
  const closeModalLabel = demoLabels.closeModal;
  const closePopoverLabel = demoLabels.closePopover;
  const defaultCustomerPlaceholder = demoLabels.placeholder;

  const [savedOrders, setSavedOrders] = useState<OrderRecord[]>(() => getInitialOrders(locale));
  const [orders, setOrders] = useState<OrderRecord[]>(() => getInitialOrders(locale));

  useEffect(() => {
    setSavedOrders((prev) => syncOrdersLocale(prev, locale));
    setOrders((prev) => syncOrdersLocale(prev, locale));
  }, [locale]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Rung 1 inline text edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');

  // Rung 3 popover composite state
  const [popoverRowId, setPopoverRowId] = useState<string | null>(null);

  // Rung 4 Modal + ConfirmDialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [newCustomer, setNewCustomer] = useState('');
  const [newTier, setNewTier] = useState('Growth');
  const [newRegion, setNewRegion] = useState('HAN-01');
  const [newAmount, setNewAmount] = useState('5500000');
  const [newNotes, setNewNotes] = useState('');

  const dirty = JSON.stringify(orders) !== JSON.stringify(savedOrders);
  const totalRevenue = orders.reduce((sum, item) => sum + item.amountVnd, 0);

  const commitInlineEdit = (id: string) => {
    const trimmed = editingDraft.trim();
    if (trimmed) {
      setOrders((prev) =>
        prev.map((row) => (row.id === id ? { ...row, customer: trimmed } : row))
      );
    }
    setEditingId(null);
  };

  const handleSave = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSavedOrders(orders);
      setSaving(false);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    }, 450);
  };

  const handleDiscard = () => {
    setOrders(savedOrders);
    setEditingId(null);
    setPopoverRowId(null);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const customerName = newCustomer.trim() || defaultCustomerPlaceholder;
    const parsedAmount = Number.parseInt(newAmount, 10);
    const amountVnd = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 3500000;
    const nextOrder: OrderRecord = {
      id: `ORD-${4094 + orders.length}`,
      customer: customerName,
      tier: newTier,
      region: newRegion,
      slaPriority: 'Standard',
      amountVnd,
    };
    setOrders((prev) => [nextOrder, ...prev]);
    setCreateOpen(false);
    setNewCustomer('');
    setNewAmount('5500000');
    setNewNotes('');
    setShowMoreOptions(false);
  };

  const handleRestoreDefaults = () => {
    const initial = getInitialOrders(locale);
    setOrders(initial);
    setSavedOrders(initial);
    setPopoverRowId(null);
  };

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 sm:p-6">
      <AdminPageHeader
        title={copy.headerTitle}
        subtitle={copy.headerSubtitle}
        badge={copy.headerBadge}
        actions={
          <>
            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 text-sm font-medium text-red-600 hover:border-red-500/50 dark:text-red-400"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                <span>{copy.clearAllAction}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] hover:opacity-90"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>{copy.newDeployment}</span>
            </button>
          </>
        }
      />

      {savedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <Check className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.savedToast}</span>
        </div>
      )}

      {/* 3-Column AdminStatCard Row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <AdminStatCard
          label={copy.stats.revenueLabel}
          value={formatVnd(totalRevenue)}
          delta={copy.stats.revenueDelta}
          deltaTone="pass"
        />
        <AdminStatCard
          label={copy.stats.latencyLabel}
          value="18ms"
          delta={copy.stats.latencyDelta}
          deltaTone="pass"
        />
        <AdminStatCard
          label={copy.stats.activeLabel}
          value={orders.length}
          delta={copy.stats.activeDelta}
          deltaTone={orders.length > 0 ? 'pass' : 'fail'}
        />
      </div>

      {orders.length === 0 ? (
        <AdminEmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
          action={
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] hover:opacity-90"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              <span>{copy.emptyRestore}</span>
            </button>
          }
        />
      ) : (
        <AdminCard className="p-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
            <h4 className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
              {copy.tableTitle}
            </h4>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {copy.inlineEditHint}
            </span>
          </div>

          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="px-4 py-3 font-medium">{copy.columns.order}</th>
                  <th className="px-4 py-3 font-medium">{copy.columns.customer}</th>
                  <th className="px-4 py-3 font-medium">{copy.columns.tier}</th>
                  <th className="px-4 py-3 font-medium">{copy.columns.region}</th>
                  <th className="px-4 py-3 text-right font-medium">{copy.columns.amount}</th>
                  <th className="px-4 py-3 text-right font-medium">{copy.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {orders.map((row) => (
                  <tr key={row.id} className="bg-[var(--surface-canvas)]">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {row.id}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === row.id ? (
                        <input
                          type="text"
                          aria-label={`Edit ${row.customer}`}
                          value={editingDraft}
                          autoFocus
                          onChange={(e) => setEditingDraft(e.target.value)}
                          onBlur={() => commitInlineEdit(row.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                              commitInlineEdit(row.id);
                            }
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="min-h-11 w-full rounded-md border border-[var(--brand-primary)] bg-[var(--surface-elevated)] px-2.5 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(row.id);
                            setEditingDraft(row.customer);
                          }}
                          className="group inline-flex min-h-11 min-w-11 items-center gap-2 rounded-md px-2 text-left font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                        >
                          <span>{row.customer}</span>
                          <Pencil
                            className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-60 group-hover:opacity-100"
                            strokeWidth={1.75}
                          />
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`${copy.columns.tier} ${row.id}`}
                        value={row.tier}
                        onChange={(e) =>
                          setOrders((prev) =>
                            prev.map((item) =>
                              item.id === row.id ? { ...item, tier: e.target.value } : item
                            )
                          )
                        }
                        className="min-h-11 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 text-base md:text-sm text-[var(--text-primary)]"
                      >
                        {copy.tiers.map((tier) => (
                          <option key={tier} value={tier}>
                            {tier}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">
                      {row.region} · {row.slaPriority}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {formatVnd(row.amountVnd)}
                    </td>
                    <td className="relative px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setPopoverRowId((prev) => (prev === row.id ? null : row.id))
                        }
                        aria-expanded={popoverRowId === row.id}
                        className="inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>{copy.popoverLabel}</span>
                      </button>

                      {popoverRowId === row.id && (
                        <div className="absolute right-4 top-14 z-20 w-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                              {copy.popoverHint}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPopoverRowId(null)}
                              aria-label={closePopoverLabel}
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
                            >
                              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {copy.regions.map((reg) => (
                              <button
                                key={reg}
                                type="button"
                                onClick={() =>
                                  setOrders((prev) =>
                                    prev.map((item) =>
                                      item.id === row.id ? { ...item, region: reg } : item
                                    )
                                  )
                                }
                                className={`min-h-11 min-w-11 rounded-md border px-2.5 font-mono text-xs ${
                                  row.region === reg
                                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                                }`}
                              >
                                {reg}
                              </button>
                            ))}
                          </div>
                          <div className="mt-2 flex gap-1.5">
                            {(['Standard', 'Priority'] as const).map((sla) => (
                              <button
                                key={sla}
                                type="button"
                                onClick={() =>
                                  setOrders((prev) =>
                                    prev.map((item) =>
                                      item.id === row.id ? { ...item, slaPriority: sla } : item
                                    )
                                  )
                                }
                                className={`min-h-11 flex-1 rounded-md border px-2.5 font-mono text-xs ${
                                  row.slaPriority === sla
                                    ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)] text-[var(--brand-secondary-foreground)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                                }`}
                              >
                                {sla}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      <StickySaveBar
        dirty={dirty}
        saving={saving}
        label={copy.unsavedChanges}
        discardLabel={copy.discard}
        saveLabel={copy.save}
        savingLabel={copy.saving}
        onReset={handleDiscard}
        onSave={handleSave}
      />

      {/* Rung 4: Single-column AdminModal (<= 6 visible fields) */}
      <AdminModal
        open={createOpen}
        title={copy.modalTitle}
        subtitle={copy.modalSubtitle}
        closeLabel={closeModalLabel}
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreateOrder} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-new-customer"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
            >
              {copy.fieldCustomer}
            </label>
            <input
              id="admin-new-customer"
              type="text"
              value={newCustomer}
              onChange={(e) => setNewCustomer(e.target.value)}
              placeholder={defaultCustomerPlaceholder}
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-tier"
                className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
              >
                {copy.fieldTier}
              </label>
              <select
                id="admin-new-tier"
                value={newTier}
                onChange={(e) => setNewTier(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)]"
              >
                {copy.tiers.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-new-region"
                className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
              >
                {copy.fieldRegion}
              </label>
              <select
                id="admin-new-region"
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)]"
              >
                {copy.regions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-new-amount"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
            >
              {copy.fieldAmount}
            </label>
            <input
              id="admin-new-amount"
              type="number"
              min={100000}
              step={100000}
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-base md:text-sm tabular-nums text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowMoreOptions((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)]"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showMoreOptions ? 'rotate-180' : ''}`}
                strokeWidth={1.75}
              />
              <span>{copy.moreOptions}</span>
            </button>
            {showMoreOptions && (
              <div className="mt-2 space-y-1.5">
                <label
                  htmlFor="admin-new-notes"
                  className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.fieldNotes}
                </label>
                <textarea
                  id="admin-new-notes"
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)]"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
            >
              {copy.cancelAction}
            </button>
            <button
              type="submit"
              className="min-h-11 min-w-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] hover:opacity-90"
            >
              {copy.createAction}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Destructive ConfirmDialog */}
      <ConfirmDialog
        open={confirmOpen}
        title={copy.confirmTitle}
        body={copy.confirmBody}
        cancelLabel={copy.cancelAction}
        confirmLabel={copy.confirmDanger}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setOrders([]);
          setConfirmOpen(false);
        }}
      />
    </div>
  );
}
