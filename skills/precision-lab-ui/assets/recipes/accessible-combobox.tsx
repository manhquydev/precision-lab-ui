/**
 * Precision Lab Recipe: Accessible Combobox
 * Includes: Combobox
 * Framework-port notes:
 * - WAI-ARIA 1.2 combobox (`role="combobox"`, `aria-autocomplete="list"`,
 *   `aria-controls`, `aria-activedescendant`, `role="listbox"`).
 * - IME-safe Enter/Escape handling (`!e.nativeEvent.isComposing && e.keyCode !== 229`)
 *   and `text-base md:text-sm` to prevent iOS Safari focus zoom.
 * - Order-preserving clear resets selection/query without mutating or reordering `options`.
 */
'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label: string;
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  emptyText?: string;
  helperText?: string;
  error?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Combobox({
  label,
  options,
  value,
  onChange,
  placeholder = 'Search or select...',
  emptyText = 'No matching options.',
  helperText,
  error,
  clearable = true,
  disabled = false,
  className = '',
}: ComboboxProps) {
  const inputId = useId();
  const listboxId = useId();
  const helperId = useId();
  const errorId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selectedOption?.label ?? '');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setQuery(selectedOption?.label ?? '');
  }, [selectedOption]);

  // Preserve original option order while filtering
  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized || (selectedOption && query === selectedOption.label)) {
      return options;
    }
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(normalized) ||
        (opt.description && opt.description.toLowerCase().includes(normalized))
    );
  }, [options, query, selectedOption]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery(selectedOption?.label ?? '');
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, selectedOption]);

  useEffect(() => {
    if (!open) return;
    const activeEl = optionRefs.current[activeIndex];
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const selectOption = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setQuery(opt.label);
    setOpen(false);
  };

  const handleClear = () => {
    onChange(null);
    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const moveActiveIndex = (direction: 1 | -1) => {
    if (filteredOptions.length === 0) return;
    for (let step = 1; step <= filteredOptions.length; step += 1) {
      const candidate =
        (activeIndex + direction * step + filteredOptions.length) %
        filteredOptions.length;
      if (!filteredOptions[candidate]?.disabled) {
        setActiveIndex(candidate);
        return;
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const firstEnabled = filteredOptions.findIndex((o) => !o.disabled);
        setActiveIndex(firstEnabled >= 0 ? firstEnabled : 0);
      } else {
        moveActiveIndex(1);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const lastEnabled = [...filteredOptions]
          .reverse()
          .findIndex((o) => !o.disabled);
        setActiveIndex(
          lastEnabled >= 0 ? filteredOptions.length - 1 - lastEnabled : 0
        );
      } else {
        moveActiveIndex(-1);
      }
      return;
    }

    if (e.key === 'Enter' && open) {
      const target = filteredOptions[activeIndex];
      if (target && !target.disabled) {
        e.preventDefault();
        selectOption(target);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setQuery(selectedOption?.label ?? '');
      } else if (clearable && (value !== null || query.length > 0)) {
        e.preventDefault();
        handleClear();
      }
    }
  };

  const describedBy =
    [helperText ? helperId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const activeOption = open ? filteredOptions[activeIndex] : undefined;

  return (
    <div
      ref={containerRef}
      data-slot="combobox"
      data-state={open ? 'open' : 'closed'}
      className={`relative min-w-0 ${className}`}
    >
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
      >
        {label}
      </label>

      <div
        className={`flex min-h-[44px] w-full min-w-0 items-center rounded-lg border bg-[var(--surface-canvas)] transition-colors motion-reduce:transition-none ${
          error
            ? 'border-red-600 dark:border-red-400'
            : 'border-[var(--border-hairline)] focus-within:border-[var(--brand-primary)]'
        } ${disabled ? 'opacity-50' : ''}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          disabled={disabled}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={
            activeOption ? `${listboxId}-opt-${activeOption.value}` : undefined
          }
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          data-slot="combobox-input"
          className="min-h-[44px] w-full min-w-0 touch-manipulation rounded bg-transparent px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 md:text-sm"
        />

        {clearable && !disabled && (value !== null || query.length > 0) && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear selection"
            data-slot="combobox-clear"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => {
            setOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          aria-label="Toggle options"
          data-slot="combobox-trigger"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-r-lg text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] motion-reduce:transition-none"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {helperText && (
        <p id={helperId} className="mt-1.5 text-xs text-[var(--text-muted)]">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          data-slot="combobox-listbox"
          data-state="open"
          className="absolute z-40 mt-1.5 max-h-[40dvh] w-full overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1 shadow-md"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-3 text-sm text-[var(--text-muted)]">
              {emptyText}
            </li>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  id={`${listboxId}-opt-${opt.value}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  data-slot="combobox-option"
                  data-state={isSelected ? 'selected' : isHighlighted ? 'highlighted' : 'idle'}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectOption(opt)}
                  className={`flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors motion-reduce:transition-none ${
                    opt.disabled
                      ? 'cursor-not-allowed opacity-40'
                      : isHighlighted
                        ? 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{opt.label}</span>
                    {opt.description && (
                      <span className="block truncate text-xs text-[var(--text-muted)]">
                        {opt.description}
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
