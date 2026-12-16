/**
 * Precision Lab Recipe: Auth & Account Settings Flow
 * Includes: AuthSignInCard, OtpVerificationCard, AccountApiKeySettings
 * Framework-port notes:
 * - AuthSignInCard wires `autoComplete="username"` and `autoComplete="current-password"`,
 *   a >= 44px (`min-h-11 min-w-11`) password reveal toggle with `aria-label` and `aria-pressed`,
 *   Passkey / Magic-Link triggers, and an inline `role="alert"` error banner bound via `aria-describedby`.
 * - OtpVerificationCard uses `inputMode="numeric"`, `autoComplete="one-time-code"`,
 *   and a `tabular-nums` resend countdown.
 * - AccountApiKeySettings provides a masked API key readout, `min-h-11` copy/rotate actions,
 *   and IME-safe profile saving with `text-base md:text-sm` inputs to prevent iOS Safari zoom.
 */
'use client';

import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

export interface AuthSignInCardProps {
  initialEmail?: string;
  errorMessage?: string;
  loading?: boolean;
  onSubmit?: (payload: { email: string; password: string }) => void;
  onPasskey?: () => void;
  onMagicLink?: (email: string) => void;
  className?: string;
}

export function AuthSignInCard({
  initialEmail = '',
  errorMessage,
  loading = false,
  onSubmit,
  onPasskey,
  onMagicLink,
  className = '',
}: AuthSignInCardProps) {
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    onSubmit?.({ email: email.trim(), password });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) {
      e.preventDefault();
    }
  };

  return (
    <section
      data-slot="auth-sign-in-card"
      data-state={errorMessage ? 'error' : loading ? 'loading' : 'idle'}
      className={`min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6 ${className}`}
    >
      <div className="mb-5 min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Workspace Authentication
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
          Sign in to your account
        </h2>
      </div>

      {errorMessage && (
        <div
          id={errorId}
          role="alert"
          aria-live="assertive"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="min-w-0 break-words">{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor={emailId}
            className="block text-xs font-medium text-[var(--text-primary)]"
          >
            Work email
          </label>
          <input
            id={emailId}
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-invalid={errorMessage ? true : undefined}
            aria-describedby={errorMessage ? errorId : undefined}
            placeholder="engineer@company.com"
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor={passwordId}
            className="block text-xs font-medium text-[var(--text-primary)]"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id={passwordId}
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={errorMessage ? errorId : undefined}
              placeholder="Enter your password"
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-3 pr-12 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-0 inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-r-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:opacity-50 motion-reduce:transition-none"
        >
          {loading ? 'Signing in...' : 'Continue with password'}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--border-hairline)]" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-[var(--border-hairline)]" />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onPasskey?.()}
          className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
        >
          <KeyRound className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Passkey</span>
        </button>
        <button
          type="button"
          onClick={() => onMagicLink?.(email.trim())}
          className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
        >
          <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Magic link</span>
        </button>
      </div>
    </section>
  );
}

export interface OtpVerificationCardProps {
  destination?: string;
  initialSeconds?: number;
  errorMessage?: string;
  onVerify?: (code: string) => void;
  onResend?: () => void;
  className?: string;
}

export function OtpVerificationCard({
  destination = 'e***@company.com',
  initialSeconds = 30,
  errorMessage,
  onVerify,
  onResend,
  className = '',
}: OtpVerificationCardProps) {
  const otpId = useId();
  const errorId = useId();

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleCodeChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 6);
    setCode(digitsOnly);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (code.length !== 6) return;
    onVerify?.(code);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(initialSeconds);
    onResend?.();
  };

  return (
    <section
      data-slot="otp-verification-card"
      data-state={code.length === 6 ? 'ready' : 'pending'}
      className={`min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6 ${className}`}
    >
      <div className="mb-4 flex items-start gap-3">
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--brand-primary)]">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Two-step verification
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Enter the 6-digit code sent to{' '}
            <span className="font-mono text-[var(--text-primary)]">{destination}</span>.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div
          id={errorId}
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="min-w-0 break-words">{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor={otpId}
            className="block text-xs font-medium text-[var(--text-primary)]"
          >
            6-digit verification code
          </label>
          <input
            id={otpId}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            aria-invalid={errorMessage ? true : undefined}
            aria-describedby={errorMessage ? errorId : undefined}
            placeholder="000000"
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-center font-mono text-base tracking-[0.35em] tabular-nums text-[var(--text-primary)] placeholder:tracking-[0.35em] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={code.length !== 6}
            className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:opacity-45 motion-reduce:transition-none"
          >
            Verify code
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={secondsLeft > 0}
            className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] disabled:opacity-60 motion-reduce:transition-none"
          >
            {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend code'}
          </button>
        </div>
      </form>
    </section>
  );
}

export interface AccountApiKeySettingsProps {
  initialDisplayName?: string;
  maskedKey?: string;
  onCopyKey?: () => void;
  onRotateKey?: () => void;
  onSaveProfile?: (displayName: string) => void;
  className?: string;
}

export function AccountApiKeySettings({
  initialDisplayName = 'Precision Ops',
  maskedKey = 'plui_live_••••••••••••8f4a',
  onCopyKey,
  onRotateKey,
  onSaveProfile,
  className = '',
}: AccountApiKeySettingsProps) {
  const nameId = useId();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCopy = () => {
    onCopyKey?.();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleProfileKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    handleSave();
  };

  const handleSave = () => {
    onSaveProfile?.(displayName.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <section
      data-slot="account-api-key-settings"
      className={`min-w-0 space-y-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6 ${className}`}
    >
      <div className="min-w-0 border-b border-[var(--border-hairline)] pb-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Security & Profile
        </p>
        <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
          API credentials & workspace identity
        </h2>
      </div>

      <div className="min-w-0 space-y-2">
        <span className="block text-xs font-medium text-[var(--text-primary)]">
          Active production key
        </span>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2.5 font-mono text-xs tabular-nums text-[var(--text-primary)]">
            <span className="block truncate">{maskedKey}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Copied API key' : 'Copy API key'}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => onRotateKey?.()}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Rotate</span>
            </button>
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-2 border-t border-[var(--border-hairline)] pt-4">
        <label
          htmlFor={nameId}
          className="block text-xs font-medium text-[var(--text-primary)]"
        >
          Workspace display name
        </label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            id={nameId}
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            onKeyDown={handleProfileKeyDown}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
          >
            {savedNotice ? 'Saved' : 'Save profile'}
          </button>
        </div>
      </div>
    </section>
  );
}
