/**
 * Precision Lab Recipe: Form Validation & Alert Kit
 * Includes: FormField, Checkbox, RadioGroup, AlertBanner, ConfirmAlertDialog
 * Framework-port notes:
 * - FormField wires `<label htmlFor>`, `aria-invalid`, and `aria-describedby`
 *   to persistent helper & inline error messages (`role="alert"`).
 * - Checkbox & RadioGroup wrap native inputs in >= 44px `touch-manipulation` rows.
 * - ConfirmAlertDialog uses native `<dialog role="alertdialog">` with `closedby`
 *   locked while `loading === true` and WCAG AA semantic action contrast.
 */
'use client';

import {
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  Minus,
  X,
} from 'lucide-react';

export interface FormFieldA11yProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

export interface FormFieldProps {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  onEnterSubmit?: () => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  helperText?: string;
  error?: string;
  children?: (a11yProps: FormFieldA11yProps) => ReactNode;
  className?: string;
}

export function FormField({
  label,
  value = '',
  onChange,
  onEnterSubmit,
  type = 'text',
  placeholder,
  autoComplete,
  required = false,
  disabled = false,
  helperText,
  error,
  children,
  className = '',
}: FormFieldProps) {
  const inputId = useId();
  const helperId = useId();
  const errorId = useId();

  const describedBy =
    [helperText ? helperId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const a11yProps: FormFieldA11yProps = {
    id: inputId,
    ...(error ? { 'aria-invalid': true } : {}),
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!onEnterSubmit || e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    onEnterSubmit();
  };

  return (
    <div
      data-slot="form-field"
      data-state={error ? 'invalid' : 'valid'}
      className={`min-w-0 space-y-1.5 ${className}`}
    >
      <label
        htmlFor={inputId}
        className="block text-xs font-medium text-[var(--text-primary)]"
      >
        <span>{label}</span>
        {required && (
          <span className="ml-1 text-red-700 dark:text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children ? (
        children(a11yProps)
      ) : (
        <input
          {...a11yProps}
          type={type}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className={`min-h-[44px] w-full min-w-0 touch-manipulation rounded-lg border bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-50 md:text-sm ${
            error
              ? 'border-red-600 dark:border-red-400'
              : 'border-[var(--border-hairline)] focus-visible:border-[var(--brand-primary)]'
          }`}
        />
      )}

      {helperText && (
        <p id={helperId} className="text-xs text-[var(--text-muted)]">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  indeterminate?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  indeterminate = false,
  disabled = false,
  error,
  className = '',
}: CheckboxProps) {
  const inputId = useId();
  const descId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const describedBy =
    [description ? descId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div
      data-slot="checkbox"
      data-state={indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked'}
      className={`min-w-0 ${className}`}
    >
      <label
        htmlFor={inputId}
        className={`flex min-h-[44px] cursor-pointer touch-manipulation items-start gap-3 rounded-lg py-2 ${
          disabled ? 'cursor-not-allowed opacity-50' : ''
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onCheckedChange(e.target.checked)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus-ring-color)] motion-reduce:transition-none ${
            checked || indeterminate
              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-transparent'
          }`}
        >
          {indeterminate ? (
            <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
          ) : checked ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
          ) : null}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-[var(--text-primary)]">
            {label}
          </span>
          {description && (
            <span id={descId} className="mt-0.5 block text-xs text-[var(--text-muted)]">
              {description}
            </span>
          )}
        </span>
      </label>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1 flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  legend: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
  error?: string;
  className?: string;
}

export function RadioGroup({
  legend,
  options,
  value,
  onChange,
  name,
  error,
  className = '',
}: RadioGroupProps) {
  const generatedName = useId();
  const errorId = useId();
  const groupName = name || generatedName;

  return (
    <fieldset
      data-slot="radio-group"
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? errorId : undefined}
      className={`min-w-0 space-y-2 ${className}`}
    >
      <legend className="text-xs font-medium text-[var(--text-primary)]">{legend}</legend>
      <div className="space-y-1.5">
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <label
              key={opt.value}
              data-slot="radio-item"
              data-state={isSelected ? 'checked' : 'unchecked'}
              className={`flex min-h-[44px] cursor-pointer touch-manipulation items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors motion-reduce:transition-none ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:bg-[var(--surface-elevated)]'
              } ${opt.disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={isSelected}
                disabled={opt.disabled}
                onChange={() => onChange(opt.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus-ring-color)] motion-reduce:transition-none ${
                  isSelected
                    ? 'border-[var(--brand-primary)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full transition-transform motion-reduce:transition-none ${
                    isSelected ? 'scale-100 bg-[var(--brand-primary)]' : 'scale-0'
                  }`}
                />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}

export type AlertBannerTone = 'info' | 'success' | 'warning' | 'error';

export interface AlertBannerProps {
  title: string;
  description?: string;
  tone?: AlertBannerTone;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function AlertBanner({
  title,
  description,
  tone = 'info',
  actionLabel,
  onAction,
  onDismiss,
  className = '',
}: AlertBannerProps) {
  const toneBorder =
    tone === 'error'
      ? 'border-l-red-600 dark:border-l-red-400'
      : tone === 'warning'
        ? 'border-l-amber-600 dark:border-l-amber-400'
        : tone === 'success'
          ? 'border-l-emerald-600 dark:border-l-emerald-400'
          : 'border-l-[var(--brand-primary)]';

  const toneIconClass =
    tone === 'error'
      ? 'text-red-700 dark:text-red-400'
      : tone === 'warning'
        ? 'text-amber-700 dark:text-amber-400'
        : tone === 'success'
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-[var(--brand-primary)]';

  const Icon =
    tone === 'error'
      ? AlertCircle
      : tone === 'warning'
        ? AlertTriangle
        : tone === 'success'
          ? CheckCircle2
          : Info;

  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      data-slot="alert-banner"
      data-state="open"
      data-tone={tone}
      className={`flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] border-l-4 bg-[var(--surface-elevated)] p-4 sm:flex-row sm:items-center sm:justify-between ${toneBorder} ${className}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${toneIconClass}`} strokeWidth={1.75} aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {description}
            </p>
          )}
        </div>
      </div>

      {(actionLabel || onDismiss) && (
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] motion-reduce:transition-none"
            >
              {actionLabel}
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss banner"
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export interface ConfirmAlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}

export function ConfirmAlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
}: ConfirmAlertDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      closedby={loading ? 'none' : 'any'}
      aria-labelledby={titleId}
      aria-describedby={descId}
      data-slot="confirm-alert-dialog"
      data-state={open ? 'open' : 'closed'}
      onClose={() => {
        if (!loading) onClose();
      }}
      onPointerDown={(e) => {
        if (!loading && e.target === dialogRef.current) onClose();
      }}
      className="precision-dialog max-h-[85dvh] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] shadow-lg"
    >
      <div className="space-y-4 p-5">
        <div className="space-y-1.5">
          <h2 id={titleId} className="font-site-display text-lg font-semibold text-[var(--text-primary)]">
            {title}
          </h2>
          <p id={descId} className="text-sm leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] disabled:opacity-50 motion-reduce:transition-none"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-50 motion-reduce:transition-none ${
              destructive
                ? 'bg-red-700 text-red-50 hover:bg-red-800'
                : 'bg-[var(--brand-primary)] text-[var(--brand-foreground)] hover:opacity-90'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
