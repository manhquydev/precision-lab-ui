import { useEffect, useId, useState } from 'react';
import { ChevronDown, ListTree } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export function ScrollSpyToc({ items }: { items: TocHeading[] }) {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobilePanelId = useId();

  useEffect(() => {
    setActiveId(items[0]?.id ?? '');
    if (items.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: [0, 1] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const renderLinks = (onSelect?: () => void) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onSelect}
              aria-current={isActive ? 'location' : undefined}
              className={`flex min-h-11 touch-manipulation items-center rounded-lg px-2.5 py-1.5 text-xs leading-snug transition-colors ${
                item.level > 2 ? 'pl-5' : ''
              } ${
                isActive
                  ? 'bg-[var(--surface-muted)] font-semibold text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls={mobilePanelId}
          className="flex min-h-11 w-full touch-manipulation items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
        >
          <span className="inline-flex items-center gap-2">
            <ListTree className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{t.chrome.tocToggle}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--text-muted)] transition-transform motion-reduce:transition-none ${
              mobileOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={1.75}
          />
        </button>
        {mobileOpen ? (
          <nav
            id={mobilePanelId}
            aria-label={t.chrome.tocTitle}
            className="mt-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2"
          >
            {renderLinks(() => setMobileOpen(false))}
          </nav>
        ) : null}
      </div>

      <aside className="hidden lg:col-start-2 lg:row-start-1 lg:block lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:overscroll-contain">
        <nav
          aria-label={t.chrome.tocTitle}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3"
        >
          <p className="mb-2 px-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.chrome.tocTitle}
          </p>
          {renderLinks()}
        </nav>
      </aside>
    </>
  );
}
