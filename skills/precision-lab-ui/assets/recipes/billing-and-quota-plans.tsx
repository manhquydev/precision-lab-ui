/**
 * Precision Lab Recipe: Billing & Quota Plans
 * Includes: BillingAndQuotaPlans (+ default export)
 * Framework-port notes:
 * - Monthly / Annual billing cycle segmented toggle (min-h-11 touch-manipulation).
 * - Usage quota meters with tabular-nums and role="meter".
 * - 3 plan tier cards with 1px --border-hairline & --brand-primary / --brand-foreground CTA.
 * - Native <dialog closedby="any" className="overscroll-contain"> plan change confirmation modal.
 * - <div className="overflow-x-auto"><table ...> invoice history table.
 */
'use client';

import { useRef, useState } from 'react';
import { Check, CreditCard, Receipt, ShieldCheck, X } from 'lucide-react';

export interface QuotaMetric {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit: string;
}

export interface BillingPlanTier {
  id: string;
  name: string;
  summary: string;
  monthlyPrice: number;
  annualPrice: number;
  recommended?: boolean;
  features: string[];
}

export interface InvoiceRecord {
  id: string;
  date: string;
  plan: string;
  amount: string;
  status: 'Paid' | 'Pending';
}

export interface BillingAndQuotaPlansProps {
  currentPlanId?: string;
  quotas?: QuotaMetric[];
  plans?: BillingPlanTier[];
  invoices?: InvoiceRecord[];
  onConfirmPlanChange?: (planId: string, cycle: 'monthly' | 'annual') => void;
  className?: string;
}

const DEFAULT_QUOTAS: QuotaMetric[] = [
  { id: 'tokens', label: 'Inference tokens', used: 680000, limit: 1000000, unit: 'tok' },
  { id: 'seats', label: 'Active seats', used: 7, limit: 10, unit: 'seats' },
  { id: 'audits', label: 'CI audit runs', used: 142, limit: 250, unit: 'runs' },
];

const DEFAULT_PLANS: BillingPlanTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    summary: 'For individual builders shipping weekly',
    monthlyPrice: 19,
    annualPrice: 15,
    features: ['250K monthly tokens', '2 team seats', 'Static audit CLI'],
  },
  {
    id: 'studio-pro',
    name: 'Studio Pro',
    summary: 'For product teams with live CI gates',
    monthlyPrice: 49,
    annualPrice: 39,
    recommended: true,
    features: [
      '1M monthly tokens',
      '10 team seats',
      'Live Playwright CLS & contrast gates',
      'Priority support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    summary: 'For multi-brand design system orgs',
    monthlyPrice: 149,
    annualPrice: 119,
    features: ['Unlimited tokens', 'Unlimited seats', 'SAML SSO & audit exports'],
  },
];

const DEFAULT_INVOICES: InvoiceRecord[] = [
  { id: 'INV-2026-011', date: '2026-12-01', plan: 'Studio Pro (Annual)', amount: '$39.00', status: 'Paid' },
  { id: 'INV-2026-010', date: '2026-11-01', plan: 'Studio Pro (Annual)', amount: '$39.00', status: 'Paid' },
  { id: 'INV-2026-009', date: '2026-10-01', plan: 'Starter (Monthly)', amount: '$19.00', status: 'Paid' },
];

export function BillingAndQuotaPlans({
  currentPlanId = 'studio-pro',
  quotas = DEFAULT_QUOTAS,
  plans = DEFAULT_PLANS,
  invoices = DEFAULT_INVOICES,
  onConfirmPlanChange,
  className = '',
}: BillingAndQuotaPlansProps) {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual');
  const [activePlanId, setActivePlanId] = useState(currentPlanId);
  const [pendingPlan, setPendingPlan] = useState<BillingPlanTier | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const openPlanDialog = (plan: BillingPlanTier) => {
    setPendingPlan(plan);
    dialogRef.current?.showModal();
  };

  const closePlanDialog = () => {
    dialogRef.current?.close();
    setPendingPlan(null);
  };

  const handleConfirmChange = () => {
    if (!pendingPlan) return;
    setActivePlanId(pendingPlan.id);
    onConfirmPlanChange?.(pendingPlan.id, cycle);
    closePlanDialog();
  };

  return (
    <section
      data-slot="billing-and-quota-plans"
      aria-label="Billing and usage quota plans"
      className={`min-w-0 space-y-6 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Workspace Billing
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Usage quotas and subscription tiers
          </h2>
        </div>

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
            Monthly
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
            <span>Annual</span>
            <span className="rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ring-1 ring-current/30">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {quotas.map((metric) => {
          const pct = Math.min(100, Math.round((metric.used / metric.limit) * 100));
          return (
            <div
              key={metric.id}
              className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-primary)]">{metric.label}</span>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {pct}%
                </span>
              </div>
              <div
                role="meter"
                aria-label={metric.label}
                aria-valuemin={0}
                aria-valuemax={metric.limit}
                aria-valuenow={metric.used}
                className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]"
              >
                <div
                  className="h-full bg-[var(--brand-primary)] transition-[width] duration-150 motion-reduce:transition-none"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {metric.used.toLocaleString()} / {metric.limit.toLocaleString()} {metric.unit}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = activePlanId === plan.id;
          const price = cycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
          return (
            <article
              key={plan.id}
              className={`min-w-0 flex flex-col justify-between rounded-xl border p-5 ${
                plan.recommended
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.name}</h3>
                  {plan.recommended ? (
                    <span className="rounded-full bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--brand-foreground)]">
                      Recommended
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{plan.summary}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    ${price}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    / mo
                  </span>
                </div>
                <ul className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-4">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-[var(--text-primary)]">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => openPlanDialog(plan)}
                className={`mt-5 inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                  isCurrent
                    ? 'border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                    : 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                }`}
              >
                <CreditCard className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span>{isCurrent ? 'Current plan' : `Switch to ${plan.name}`}</span>
              </button>
            </article>
          );
        })}
      </div>

      <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.8} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Invoice history</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th scope="col" className="py-2 pr-4 font-mono font-medium">
                  Invoice
                </th>
                <th scope="col" className="py-2 pr-4 font-mono font-medium">
                  Date
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Plan
                </th>
                <th scope="col" className="py-2 pr-4 font-mono font-medium">
                  Amount
                </th>
                <th scope="col" className="py-2 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-[var(--text-primary)]">
                    {inv.id}
                  </td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-[var(--text-muted)]">
                    {inv.date}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--text-primary)]">{inv.plan}</td>
                  <td className="py-2.5 pr-4 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {inv.amount}
                  </td>
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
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
        aria-labelledby="plan-change-dialog-title"
        className="overscroll-contain m-auto w-[min(92vw,420px)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 text-[var(--text-primary)] backdrop:bg-black/50"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Confirm Plan Change
            </p>
            <h3 id="plan-change-dialog-title" className="mt-1 text-base font-semibold">
              {pendingPlan ? `Switch to ${pendingPlan.name}` : 'Switch plan'}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={closePlanDialog}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
          {pendingPlan
            ? `Your workspace will update to ${pendingPlan.name} (${cycle}) at $${
                cycle === 'annual' ? pendingPlan.annualPrice : pendingPlan.monthlyPrice
              }/mo. Unused time is prorated automatically.`
            : 'Confirm your updated subscription tier.'}
        </p>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={closePlanDialog}
            className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmChange}
            className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            Confirm switch
          </button>
        </div>
      </dialog>
    </section>
  );
}

export default BillingAndQuotaPlans;
