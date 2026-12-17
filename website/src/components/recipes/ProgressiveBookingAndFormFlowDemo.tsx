import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';

interface DemoTier {
  id: string;
  label: string;
  slot: string;
  priceLabel: string;
}

const DEMO_TIERS: DemoTier[] = [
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

export function ProgressiveBookingAndFormFlowDemo() {
  const baseId = useId();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTierId, setSelectedTierId] = useState<string>(DEMO_TIERS[0].id);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [teamSize, setTeamSize] = useState('2-10');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const selectedTier = DEMO_TIERS.find((t) => t.id === selectedTierId) ?? DEMO_TIERS[0];
  const nameErrorId = `${baseId}-name-err`;
  const emailErrorId = `${baseId}-email-err`;

  function validateStep2(): boolean {
    let ok = true;
    if (fullName.trim().length < 2) {
      setNameError('Enter your full name (at least 2 characters).');
      ok = false;
    } else {
      setNameError('');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Enter a valid work email address.');
      ok = false;
    } else {
      setEmailError('');
    }
    return ok;
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    if (validateStep2()) {
      setStep(3);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || confirmed) return;
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setConfirmed(true);
    }, 220);
  }

  function handleReset() {
    setStep(1);
    setConfirmed(false);
    setIsSubmitting(false);
    setNameError('');
    setEmailError('');
  }

  return (
    <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--brand-primary)]">
            Step {step} of 3
          </p>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Progressive Booking & Onboarding Flow
          </h4>
        </div>
        {confirmed ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            Reset Demo
          </button>
        ) : null}
      </div>

      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { num: 1 as const, label: '1. Select Slot/Tier' },
          { num: 2 as const, label: '2. Details & Validation' },
          { num: 3 as const, label: '3. Confirmation' },
        ].map((item) => (
          <li
            key={item.num}
            className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
              step === item.num
                ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
            }`}
          >
            {item.label}
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <div className="space-y-3">
          <div className="space-y-2" role="radiogroup" aria-label="Select onboarding tier">
            {DEMO_TIERS.map((tier) => {
              const selected = tier.id === selectedTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`flex min-h-11 w-full touch-manipulation items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left ${
                    selected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{tier.label}</div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">{tier.slot}</div>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-primary)]">{tier.priceLabel}</span>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-foreground)]"
            >
              Continue to Details
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-3">
          <div className="space-y-1">
            <label htmlFor={`${baseId}-name`} className="block text-xs font-medium text-[var(--text-primary)]">
              Full Name
            </label>
            <input
              id={`${baseId}-name`}
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (nameError) setNameError('');
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? nameErrorId : undefined}
              placeholder="Ada Lovelace"
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] md:text-sm"
            />
            {nameError ? (
              <p id={nameErrorId} role="alert" className="text-xs text-[var(--brand-primary)]">
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label htmlFor={`${baseId}-email`} className="block text-xs font-medium text-[var(--text-primary)]">
              Work Email
            </label>
            <input
              id={`${baseId}-email`}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? emailErrorId : undefined}
              placeholder="ada@precisionlab.dev"
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] md:text-sm"
            />
            {emailError ? (
              <p id={emailErrorId} role="alert" className="text-xs text-[var(--brand-primary)]">
                {emailError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label htmlFor={`${baseId}-team`} className="block text-xs font-medium text-[var(--text-primary)]">
              Team Size
            </label>
            <select
              id={`${baseId}-team`}
              autoComplete="organization"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] md:text-sm"
            >
              <option value="1">Solo (1)</option>
              <option value="2-10">Small Team (2-10)</option>
              <option value="11-50">Growth (11-50)</option>
              <option value="50+">Enterprise (50+)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep2()) setStep(3);
              }}
              className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-foreground)]"
            >
              Review Booking
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Tier</span>
              <span className="font-semibold text-[var(--text-primary)]">{selectedTier.label}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Slot</span>
              <span className="font-mono text-[var(--text-primary)]">{selectedTier.slot}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Attendee</span>
              <span className="text-[var(--text-primary)]">{fullName.trim()} ({email.trim()})</span>
            </div>
          </div>
          {confirmed ? (
            <div role="status" className="rounded-lg border border-[var(--brand-primary)] bg-[var(--surface-elevated)] p-3 text-xs font-medium text-[var(--text-primary)]">
              Booking confirmed for {selectedTier.label}.
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setStep(2)}
                className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-60"
              >
                Edit Details
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-foreground)] disabled:opacity-60"
              >
                {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          )}
        </form>
      ) : null}
    </div>
  );
}
