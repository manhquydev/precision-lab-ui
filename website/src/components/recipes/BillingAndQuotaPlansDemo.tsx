import { useRef, useState } from 'react';
import { Check, CreditCard, Receipt, ShieldCheck, X } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

interface BillingCopy {
  monthly: string;
  annual: string;
  saveBadge: string;
  recommended: string;
  currentPlan: string;
  switchTo: string;
  invoicesTitle: string;
  confirmTitle: string;
  cancel: string;
  confirm: string;
}

const BILLING_COPY: Record<Locale, BillingCopy> = {
  en: {
    monthly: 'Monthly',
    annual: 'Annual',
    saveBadge: 'Save 20%',
    recommended: 'Recommended',
    currentPlan: 'Current plan',
    switchTo: 'Switch to',
    invoicesTitle: 'Invoice history',
    confirmTitle: 'Confirm plan change',
    cancel: 'Cancel',
    confirm: 'Confirm switch',
  },
  vi: {
    monthly: 'Hàng tháng',
    annual: 'Hàng năm',
    saveBadge: 'Tiết kiệm 20%',
    recommended: 'Khuyên dùng',
    currentPlan: 'Gói hiện tại',
    switchTo: 'Chuyển sang',
    invoicesTitle: 'Lịch sử hóa đơn',
    confirmTitle: 'Xác nhận đổi gói',
    cancel: 'Hủy',
    confirm: 'Xác nhận',
  },
  zh: {
    monthly: '按月',
    annual: '按年',
    saveBadge: '省 20%',
    recommended: '推荐',
    currentPlan: '当前方案',
    switchTo: '切换至',
    invoicesTitle: '账单记录',
    confirmTitle: '确认更换方案',
    cancel: '取消',
    confirm: '确认更换',
  },
  ja: {
    monthly: '月払い',
    annual: '年払い',
    saveBadge: '20% OFF',
    recommended: '推奨',
    currentPlan: '現在のプラン',
    switchTo: '変更:',
    invoicesTitle: '請求履歴',
    confirmTitle: 'プラン変更の確認',
    cancel: 'キャンセル',
    confirm: '確定する',
  },
  ko: {
    monthly: '월간',
    annual: '연간',
    saveBadge: '20% 할인',
    recommended: '추천',
    currentPlan: '현재 요금제',
    switchTo: '변경:',
    invoicesTitle: '결제 내역',
    confirmTitle: '요금제 변경 확인',
    cancel: '취소',
    confirm: '변경 확정',
  },
  es: {
    monthly: 'Mensual',
    annual: 'Anual',
    saveBadge: 'Ahorra 20%',
    recommended: 'Recomendado',
    currentPlan: 'Plan actual',
    switchTo: 'Cambiar a',
    invoicesTitle: 'Historial de facturas',
    confirmTitle: 'Confirmar cambio de plan',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
  },
};

const PLANS = [
  { id: 'starter', name: 'Starter', monthly: 19, annual: 15, features: ['250K tokens', '2 seats'] },
  { id: 'studio-pro', name: 'Studio Pro', monthly: 49, annual: 39, recommended: true, features: ['1M tokens', '10 seats'] },
  { id: 'enterprise', name: 'Enterprise', monthly: 149, annual: 119, features: ['Unlimited tokens', 'SAML SSO'] },
];

const QUOTAS = [
  { id: 'tokens', label: 'Inference tokens', used: 680000, limit: 1000000, unit: 'tok' },
  { id: 'seats', label: 'Active seats', used: 7, limit: 10, unit: 'seats' },
];

const INVOICES = [
  { id: 'INV-2026-011', date: '2026-12-01', plan: 'Studio Pro (Annual)', amount: '$39.00', status: 'Paid' },
  { id: 'INV-2026-010', date: '2026-11-01', plan: 'Studio Pro (Annual)', amount: '$39.00', status: 'Paid' },
];

export function BillingAndQuotaPlansDemo() {
  const { locale } = useI18n();
  const copy = BILLING_COPY[locale];
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual');
  const [activeId, setActiveId] = useState('studio-pro');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const pendingPlan = PLANS.find((p) => p.id === pendingId) ?? null;

  const openModal = (id: string) => {
    setPendingId(id);
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
    setPendingId(null);
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="radiogroup"
          aria-label="Billing cycle"
          className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={cycle === 'monthly'}
            onClick={() => setCycle('monthly')}
            className={`min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              cycle === 'monthly'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {copy.monthly}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={cycle === 'annual'}
            onClick={() => setCycle('annual')}
            className={`inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              cycle === 'annual'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>{copy.annual}</span>
            <span className="rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ring-1 ring-current/30">
              {copy.saveBadge}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {QUOTAS.map((q) => {
          const pct = Math.round((q.used / q.limit) * 100);
          return (
            <div
              key={q.id}
              className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)]">{q.label}</span>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">{pct}%</span>
              </div>
              <div
                role="meter"
                aria-label={q.label}
                aria-valuemin={0}
                aria-valuemax={q.limit}
                aria-valuenow={q.used}
                className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
              >
                <div className="h-full bg-[var(--brand-primary)]" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {q.used.toLocaleString('en-US')} / {q.limit.toLocaleString('en-US')} {q.unit}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = activeId === plan.id;
          return (
            <article
              key={plan.id}
              className={`min-w-0 flex flex-col justify-between rounded-xl border p-4 ${
                plan.recommended
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.name}</h3>
                  {plan.recommended ? (
                    <span className="rounded-full bg-[var(--brand-primary)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--brand-foreground)]">
                      {copy.recommended}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                  ${cycle === 'annual' ? plan.annual : plan.monthly}
                  <span className="text-xs font-normal text-[var(--text-muted)]">/mo</span>
                </p>
                <ul className="mt-3 space-y-1.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <Check className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={2} aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => openModal(plan.id)}
                className={`mt-4 inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  isCurrent
                    ? 'border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                    : 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                }`}
              >
                <CreditCard className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                <span>{isCurrent ? copy.currentPlan : `${copy.switchTo} ${plan.name}`}</span>
              </button>
            </article>
          );
        })}
      </div>

      <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{copy.invoicesTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th scope="col" className="py-2 pr-4 font-mono">Invoice</th>
                <th scope="col" className="py-2 pr-4 font-mono">Date</th>
                <th scope="col" className="py-2 pr-4">Plan</th>
                <th scope="col" className="py-2 pr-4 font-mono">Amount</th>
                <th scope="col" className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => (
                <tr key={inv.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                  <td className="py-2 pr-4 font-mono tabular-nums text-[var(--text-primary)]">{inv.id}</td>
                  <td className="py-2 pr-4 font-mono tabular-nums text-[var(--text-muted)]">{inv.date}</td>
                  <td className="py-2 pr-4 text-[var(--text-primary)]">{inv.plan}</td>
                  <td className="py-2 pr-4 font-mono font-semibold tabular-nums text-[var(--text-primary)]">{inv.amount}</td>
                  <td className="py-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[10px]">
                      <ShieldCheck className="h-3 w-3 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label={copy.confirmTitle}
        className="overscroll-contain m-auto w-[min(92vw,400px)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 text-[var(--text-primary)]"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold">{copy.confirmTitle}</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          {pendingPlan
            ? `${pendingPlan.name} (${cycle}) — $${cycle === 'annual' ? pendingPlan.annual : pendingPlan.monthly}/mo`
            : copy.confirmTitle}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeModal}
            className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (pendingPlan) setActiveId(pendingPlan.id);
              closeModal();
            }}
            className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {copy.confirm}
          </button>
        </div>
      </dialog>
    </div>
  );
}
