/**
 * Precision Lab Recipe: Pricing Tier Matrix & Booking Checkout Trust
 * Includes: PricingTierMatrix, BookingCheckoutTrustCard
 * Framework-port notes:
 * - PricingTierMatrix uses a `role="radiogroup"` billing-interval toggle with `tabular-nums`
 *   savings badges, an asymmetric 3-tier grid collapsing cleanly at 375px (`min-w-0`),
 *   and highlights the recommended tier via `--brand-primary` / `--brand-foreground`.
 * - BookingCheckoutTrustCard pairs >= 44px (`min-h-11`) date and time-slot selectors with
 *   an itemized `tabular-nums` summary and a VietQR / instant-reservation trust footer.
 */
'use client';

import { useState } from 'react';
import { Calendar, Check, Clock, QrCode, ShieldCheck } from 'lucide-react';

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  recommended?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface PricingTierMatrixProps {
  tiers?: PricingTier[];
  currencySymbol?: string;
  annualDiscountLabel?: string;
  onSelectTier?: (tierId: string, interval: 'monthly' | 'annual') => void;
  className?: string;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Solo builders & side projects',
    monthlyPrice: 19,
    annualPrice: 15,
    ctaLabel: 'Start Starter',
    features: ['3 active workspaces', 'Core token presets', 'Community support'],
  },
  {
    id: 'pro',
    name: 'Studio Pro',
    tagline: 'Production teams shipping weekly',
    monthlyPrice: 49,
    annualPrice: 39,
    recommended: true,
    ctaLabel: 'Choose Studio Pro',
    features: [
      'Unlimited workspaces',
      'Automated contrast & layout audit',
      'CI visual regression gates',
      'Priority engineering support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Multi-brand design systems',
    monthlyPrice: 149,
    annualPrice: 119,
    ctaLabel: 'Contact Sales',
    features: ['Custom SAML / SSO', 'Dedicated SLA & audit log', 'Private token registry'],
  },
];

export function PricingTierMatrix({
  tiers = DEFAULT_TIERS,
  currencySymbol = '$',
  annualDiscountLabel = 'Save 20%',
  onSelectTier,
  className = '',
}: PricingTierMatrixProps) {
  const [interval, setInterval] = useState<'monthly' | 'annual'>('annual');

  return (
    <section data-slot="pricing-tier-matrix" className={`min-w-0 space-y-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Transparent Licensing
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Predictable plans for every stage
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={interval === 'monthly'}
            onClick={() => setInterval('monthly')}
            className={`min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              interval === 'monthly'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={interval === 'annual'}
            onClick={() => setInterval('annual')}
            className={`inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
              interval === 'annual'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Annual</span>
            <span className="rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ring-1 ring-current/30">
              {annualDiscountLabel}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.15fr_1fr] md:items-stretch">
        {tiers.map((tier) => {
          const price = interval === 'annual' ? tier.annualPrice : tier.monthlyPrice;
          return (
            <article
              key={tier.id}
              data-slot="pricing-tier-card"
              data-state={tier.recommended ? 'recommended' : 'standard'}
              className={`min-w-0 flex flex-col justify-between rounded-xl border p-5 ${
                tier.recommended
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] shadow-sm'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
              }`}
            >
              <div className="min-w-0 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {tier.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">{tier.tagline}</p>
                  </div>
                  {tier.recommended && (
                    <span className="shrink-0 rounded-full bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--brand-foreground)]">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1.5 border-y border-[var(--border-hairline)] py-3">
                  <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                    {currencySymbol}
                    {price}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    / seat / mo
                  </span>
                </div>

                <ul className="space-y-2 text-xs text-[var(--text-primary)]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier?.(tier.id, interval)}
                className={`mt-6 inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-lg px-4 text-sm font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                  tier.recommended
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)] hover:opacity-90'
                    : 'border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {tier.ctaLabel}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export interface BookingDateOption {
  id: string;
  label: string;
  sublabel: string;
}

export interface BookingSlotOption {
  id: string;
  label: string;
  available: boolean;
}

export interface BookingLineItem {
  label: string;
  amount: string;
}

export interface BookingCheckoutTrustCardProps {
  title?: string;
  dates?: BookingDateOption[];
  slots?: BookingSlotOption[];
  lineItems?: BookingLineItem[];
  totalAmount?: string;
  onConfirmBooking?: (payload: { dateId: string; slotId: string }) => void;
  className?: string;
}

const DEFAULT_DATES: BookingDateOption[] = [
  { id: 'thu-18', label: 'Thu, Dec 18', sublabel: '3 slots' },
  { id: 'fri-19', label: 'Fri, Dec 19', sublabel: '5 slots' },
  { id: 'mon-22', label: 'Mon, Dec 22', sublabel: '4 slots' },
];

const DEFAULT_SLOTS: BookingSlotOption[] = [
  { id: '09:30', label: '09:30', available: true },
  { id: '11:00', label: '11:00', available: true },
  { id: '14:30', label: '14:30', available: false },
  { id: '16:00', label: '16:00', available: true },
];

const DEFAULT_ITEMS: BookingLineItem[] = [
  { label: 'Design Systems Architecture Audit (60m)', amount: '1,200,000 VND' },
  { label: 'Token & Accessibility Remediation Brief', amount: '300,000 VND' },
];

export function BookingCheckoutTrustCard({
  title = 'Reserve live engineering review',
  dates = DEFAULT_DATES,
  slots = DEFAULT_SLOTS,
  lineItems = DEFAULT_ITEMS,
  totalAmount = '1,500,000 VND',
  onConfirmBooking,
  className = '',
}: BookingCheckoutTrustCardProps) {
  const [selectedDate, setSelectedDate] = useState(dates[0]?.id ?? '');
  const [selectedSlot, setSelectedSlot] = useState(
    slots.find((slot) => slot.available)?.id ?? ''
  );

  return (
    <section
      data-slot="booking-checkout-trust-card"
      className={`min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Instant Reservation
          </p>
          <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">{title}</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)]">
          <Clock className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
          <span>UTC+07</span>
        </span>
      </div>

      <div className="space-y-4">
        <div className="min-w-0 space-y-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <span>Select date</span>
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {dates.map((date) => {
              const active = selectedDate === date.id;
              return (
                <button
                  key={date.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedDate(date.id)}
                  className={`flex min-h-11 touch-manipulation flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <span className="text-xs font-medium">{date.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'opacity-85' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {date.sublabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 space-y-2">
          <span className="block text-xs font-medium text-[var(--text-primary)]">
            Select time slot
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {slots.map((slot) => {
              const active = selectedSlot === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.available}
                  aria-pressed={active}
                  onClick={() => setSelectedSlot(slot.id)}
                  className={`min-h-11 touch-manipulation rounded-lg border px-3 font-mono text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <dl className="space-y-2 text-xs">
            {lineItems.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 text-[var(--text-muted)]">{item.label}</dt>
                <dd className="shrink-0 font-mono tabular-nums text-[var(--text-primary)]">
                  {item.amount}
                </dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border-hairline)] pt-2.5 text-sm font-semibold">
              <dt className="text-[var(--text-primary)]">Total due</dt>
              <dd className="shrink-0 font-mono tabular-nums text-[var(--text-primary)]">
                {totalAmount}
              </dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={() => onConfirmBooking?.({ dateId: selectedDate, slotId: selectedSlot })}
          className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
        >
          Confirm & generate VietQR
        </button>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <QrCode className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <span>VietQR 24/7 instant bank settlement</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <span>Instant calendar lock & zero hidden fees</span>
          </span>
        </footer>
      </div>
    </section>
  );
}
