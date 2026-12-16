/**
 * Precision Lab Recipe: Tabs & Accordion Primitives
 * Includes: Tabs, Accordion
 * Framework-port notes:
 * - Tabs implements WAI-ARIA `role="tablist"`, `role="tab"`, `role="tabpanel"`
 *   with roving `tabIndex` and Arrow/Home/End keyboard navigation.
 * - Accordion uses native `<button aria-expanded>` and CSS grid collapse guarded
 *   by `motion-reduce:transition-none` with `invisible` focus-skip when closed.
 */
'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  ariaLabel?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  ariaLabel = 'Sections',
  orientation = 'horizontal',
  className = '',
}: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstEnabled = items.find((item) => !item.disabled)?.id ?? '';
  const [internalValue, setInternalValue] = useState(defaultValue ?? firstEnabled);

  const activeValue = value !== undefined ? value : internalValue;
  const setActive = (nextId: string) => {
    if (value === undefined) setInternalValue(nextId);
    onValueChange?.(nextId);
  };

  const focusAndSelect = (index: number) => {
    const target = items[index];
    if (!target || target.disabled) return;
    setActive(target.id);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    if (e.key === nextKey || e.key === prevKey) {
      e.preventDefault();
      const dir = e.key === nextKey ? 1 : -1;
      for (let step = 1; step <= items.length; step += 1) {
        const candidate = (currentIdx + dir * step + items.length) % items.length;
        if (!items[candidate]?.disabled) {
          focusAndSelect(candidate);
          return;
        }
      }
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      const firstIdx = items.findIndex((i) => !i.disabled);
      if (firstIdx >= 0) focusAndSelect(firstIdx);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      const revIdx = [...items].reverse().findIndex((i) => !i.disabled);
      if (revIdx >= 0) focusAndSelect(items.length - 1 - revIdx);
    }
  };

  return (
    <div
      data-slot="tabs"
      data-orientation={orientation}
      className={`min-w-0 ${orientation === 'vertical' ? 'flex flex-col gap-4 md:flex-row' : 'space-y-4'} ${className}`}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        data-slot="tabs-list"
        className={`flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain border-[var(--border-hairline)] ${
          orientation === 'vertical'
            ? 'shrink-0 border-b pb-1 md:flex-col md:border-r md:border-b-0 md:pr-2 md:pb-0'
            : 'border-b'
        }`}
      >
        {items.map((item, idx) => {
          const isActive = item.id === activeValue;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              disabled={item.disabled}
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls={panelId}
              data-slot="tabs-trigger"
              data-state={isActive ? 'active' : 'inactive'}
              onClick={() => !item.disabled && setActive(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex min-h-[44px] shrink-0 touch-manipulation items-center border-b-2 px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-40 ${
                orientation === 'vertical' ? 'md:border-r-2 md:border-b-0 md:justify-start' : ''
              } ${
                isActive
                  ? 'border-[var(--brand-primary)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="min-w-0 flex-1">
        {items.map((item) => {
          const isActive = item.id === activeValue;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <div
              key={item.id}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              tabIndex={0}
              hidden={!isActive}
              data-slot="tabs-panel"
              data-state={isActive ? 'active' : 'inactive'}
              className="min-w-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40"
            >
              {isActive ? item.content : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  type?: 'single' | 'multiple';
  defaultOpenIds?: string[];
  openIds?: string[];
  onOpenIdsChange?: (ids: string[]) => void;
  className?: string;
}

export function Accordion({
  items,
  type = 'single',
  defaultOpenIds = [],
  openIds,
  onOpenIdsChange,
  className = '',
}: AccordionProps) {
  const baseId = useId();
  const [internalOpen, setInternalOpen] = useState<string[]>(defaultOpenIds);
  const currentOpen = openIds !== undefined ? openIds : internalOpen;

  const toggleItem = (id: string) => {
    const isOpen = currentOpen.includes(id);
    let next: string[];
    if (isOpen) {
      next = currentOpen.filter((item) => item !== id);
    } else if (type === 'single') {
      next = [id];
    } else {
      next = [...currentOpen, id];
    }
    if (openIds === undefined) setInternalOpen(next);
    onOpenIdsChange?.(next);
  };

  return (
    <div
      data-slot="accordion"
      className={`divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] ${className}`}
    >
      {items.map((item) => {
        const isOpen = currentOpen.includes(item.id);
        const triggerId = `${baseId}-acc-trigger-${item.id}`;
        const panelId = `${baseId}-acc-panel-${item.id}`;

        return (
          <div
            key={item.id}
            data-slot="accordion-item"
            data-state={isOpen ? 'open' : 'closed'}
            className="min-w-0"
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                disabled={item.disabled}
                aria-expanded={isOpen}
                aria-controls={panelId}
                data-slot="accordion-trigger"
                data-state={isOpen ? 'open' : 'closed'}
                onClick={() => !item.disabled && toggleItem(item.id)}
                className="flex min-h-[44px] w-full touch-manipulation items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
              >
                <span className="min-w-0 truncate">{item.title}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 motion-reduce:transition-none ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!isOpen}
              data-slot="accordion-content"
              data-state={isOpen ? 'open' : 'closed'}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                isOpen
                  ? 'visible grid-rows-[1fr] opacity-100'
                  : 'invisible grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="min-w-0 overflow-hidden">
                <div className="px-4 pb-4 text-sm leading-relaxed text-[var(--text-muted)]">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
