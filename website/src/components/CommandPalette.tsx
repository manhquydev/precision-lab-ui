import { useEffect, useMemo, useRef, useState } from 'react';
import { Command, Search, X } from 'lucide-react';
import { normalizeVietnamese, useI18n } from '@/lib/i18n';

export interface CommandItem {
  id: string;
  label: string;
  section: string;
  keywords?: string;
  shortcut?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  items: CommandItem[];
  onSearch?: (query: string, signal: AbortSignal) => Promise<CommandItem[]>;
}

export function CommandPalette({ items, onSearch }: CommandPaletteProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteItems, setRemoteItems] = useState<CommandItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!onSearch || !query.trim()) {
      setRemoteItems([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    onSearch(query.trim(), controller.signal)
      .then((results) => {
        if (!controller.signal.aborted) {
          setRemoteItems(results);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [query, onSearch]);

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeVietnamese(query);
    if (!normalizedQuery) return items;

    const localMatches = items.filter((item) => {
      const haystack = normalizeVietnamese(
        `${item.section} ${item.label} ${item.keywords ?? ''}`
      );
      return haystack.includes(normalizedQuery);
    });

    return [...localMatches, ...remoteItems];
  }, [items, remoteItems, query]);

  const runAfterClose = (onSelect: () => void) => {
    dialogRef.current?.close();
    setOpen(false);
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
      document.documentElement.dataset.motion !== 'full'
    ) {
      onSelect();
      return;
    }
    window.setTimeout(() => {
      onSelect();
    }, 0);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
        aria-label={t.actions.search}
      >
        <Command className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        <span className="hidden xl:inline">{t.actions.search}</span>
        <kbd className="hidden rounded border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] sm:inline">
          {mounted ? 'Cmd+K' : 'Ctrl+K'}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          setOpen(false);
          setQuery('');
        }}
        onPointerDown={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        aria-label={t.actions.search}
        className="command-palette-dialog overscroll-contain m-auto mt-4 w-[min(92vw,36rem)] max-h-[85dvh] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] backdrop:bg-black/60 md:backdrop:backdrop-blur-xs sm:mt-[15dvh]"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            type="search"
            aria-label={t.actions.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length > 0 ? (prev + 1) % filtered.length : 0
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
                );
              } else if (
                e.key === 'Enter' &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                const selected = filtered[activeIndex];
                if (selected) {
                  e.preventDefault();
                  runAfterClose(selected.onSelect);
                }
              }
            }}
            placeholder={t.actions.searchPlaceholder}
            autoFocus
            className="w-full bg-transparent py-2 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            aria-label={t.actions.close}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {loading && (
          <div className="h-0.5 w-full overflow-hidden bg-[var(--surface-muted)]">
            <div className="brand-gradient-surface pl-progress-indeterminate h-full w-1/3" />
          </div>
        )}

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
              {t.actions.noResults}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runAfterClose(item.onSelect)}
                      className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] transition-colors ${
                        isActive
                          ? 'bg-[var(--surface-muted)]'
                          : 'hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {item.section}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.shortcut && (
                        <kbd className="font-mono text-[11px] text-[var(--text-muted)]">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
