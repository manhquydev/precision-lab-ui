import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';

export interface BookingTierOption {
  id: string;
  label: string;
  slot: string;
  priceLabel: string;
}

export interface ProgressiveBookingAndFormFlowProps {
  tiers?: BookingTierOption[];
  onConfirm?: (payload: {
    tierId: string;
    fullName: string;
    email: string;
    teamSize: string;
  }) => Promise<void> | void;
}

const DEFAULT_TIERS: BookingTierOption[] = [
  {
    id: 'starter-onboarding',
    label: 'Starter Onboarding',
    slot: 'Tue 10:00 UTC (30 min)',
    priceLabel: 'Included',
  },
  {
    id: 'architecture-review',
    label: 'Architecture Review',
    slot: 'Wed 14:30 UTC (45 min)',
    priceLabel: '$120',
  },
  {
    id: 'enterprise-migration',
    label: 'Enterprise Migration',
    slot: 'Thu 16:00 UTC (60 min)',
    priceLabel: '$290',
  },
];

export function ProgressiveBookingAndFormFlow({
  tiers = DEFAULT_TIERS,
  onConfirm,
}: ProgressiveBookingAndFormFlowProps) {
  const baseId = useId();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTierId, setSelectedTierId] = useState<string>(tiers[0]?.id ?? 'starter-onboarding');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [teamSize, setTeamSize] = useState('2-10');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const selectedTier = tiers.find((t) => t.id === selectedTierId) ?? tiers[0];
  const nameErrorId = `${baseId}-name-error`;
  const emailErrorId = `${baseId}-email-error`;

  function validateStep2(): boolean {
    let valid = true;
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setNameError('Enter your full name (at least 2 characters).');
      valid = false;
    } else {
      setNameError('');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Enter a valid work email address.');
      valid = false;
    } else {
      setEmailError('');
    }

    return valid;
  }

  function handleStep2KeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (validateStep2()) {
      setStep(3);
    }
  }

  async function handleConfirmSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || confirmed) return;
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    setIsSubmitting(true);
    try {
      await onConfirm?.({
        tierId: selectedTierId,
        fullName: fullName.trim(),
        email: email.trim(),
        teamSize,
      });
      setConfirmed(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Progressive booking and onboarding flow"
      className="mx-auto w-full max-w-2xl rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)] sm:p-6"
    >
      <header className="space-y-2 border-b border-[var(--border-hairline)] pb-4">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--brand-primary)]">
          Step {step} of 3
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Book Onboarding Session
        </h2>
        <nav aria-label="Booking progress">
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { num: 1 as const, title: '1. Select Slot/Tier' },
              { num: 2 as const, title: '2. Details & Validation' },
              { num: 3 as const, title: '3. Confirmation' },
            ].map((item) => {
              const active = step === item.num;
              const complete = step > item.num || confirmed;
              return (
                <li
                  key={item.num}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                      : complete
                        ? 'border-[var(--border-hairline)] bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)]'
                  }`}
                >
                  {item.title}
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <div className="pt-5">
        {step === 1 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Select onboarding tier">
              {tiers.map((tier) => {
                const isSelected = tier.id === selectedTierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`flex min-h-11 w-full touch-manipulation items-center justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                      isSelected
                        ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {tier.label}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                        {tier.slot}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]">
                      {tier.priceLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                Continue to Details
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={`${baseId}-name`} className="block text-xs font-medium text-[var(--text-primary)]">
                Full Name
              </label>
              <input
                id={`${baseId}-name`}
                name="name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (nameError) setNameError('');
                }}
                onKeyDown={handleStep2KeyDown}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? nameErrorId : undefined}
                placeholder="Ada Lovelace"
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
              />
              {nameError ? (
                <p id={nameErrorId} role="alert" className="text-xs text-[var(--brand-primary)]">
                  {nameError}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${baseId}-email`} className="block text-xs font-medium text-[var(--text-primary)]">
                Work Email
              </label>
              <input
                id={`${baseId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                onKeyDown={handleStep2KeyDown}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? emailErrorId : undefined}
                placeholder="ada@precisionlab.dev"
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
              />
              {emailError ? (
                <p id={emailErrorId} role="alert" className="text-xs text-[var(--brand-primary)]">
                  {emailError}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${baseId}-team`} className="block text-xs font-medium text-[var(--text-primary)]">
                Team Size
              </label>
              <select
                id={`${baseId}-team`}
                name="teamSize"
                autoComplete="organization"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
              >
                <option value="1">Solo (1)</option>
                <option value="2-10">Small Team (2-10)</option>
                <option value="11-50">Growth (11-50)</option>
                <option value="50+">Enterprise (50+)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                Review Booking
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <form onSubmit={(e) => void handleConfirmSubmit(e)} className="space-y-4">
            <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Selected Tier</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {selectedTier?.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Time Slot</span>
                <span className="font-mono text-xs text-[var(--text-primary)]">
                  {selectedTier?.slot}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Attendee</span>
                <span className="text-[var(--text-primary)]">
                  {fullName.trim()} ({email.trim()})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Team Size</span>
                <span className="font-mono text-xs text-[var(--text-primary)]">{teamSize}</span>
              </div>
            </div>

            {confirmed ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-[var(--brand-primary)] bg-[var(--surface-canvas)] p-4 text-sm font-medium text-[var(--text-primary)]"
              >
                Booking confirmed for {selectedTier?.label}. Calendar invite sent to {email.trim()}.
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  Edit Details
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </form>
        ) : null}
      </div>
    </section>
  );
}
