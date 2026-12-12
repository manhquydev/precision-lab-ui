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
    window.requestAnimationFrame(() => {
      onSelect();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 font-mono text-xs text-neutral-700 transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300 dark:hover:border-white/20"
        aria-label={t.actions.search}
      >
        <Command className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        <span className="hidden sm:inline">{t.actions.search}</span>
        <kbd className="hidden rounded border border-[#E4E4E7] px-1.5 py-0.5 text-[10px] sm:inline dark:border-white/10">
          {mounted ? 'Cmd+K' : 'Ctrl+K'}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => {
          setOpen(false);
          setQuery('');
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        aria-label={t.actions.search}
        className="command-palette-dialog m-auto mt-4 w-[min(92vw,36rem)] max-h-[85dvh] rounded-xl border border-[#E4E4E7] bg-white p-0 text-neutral-950 backdrop:bg-black/60 md:backdrop:backdrop-blur-xs sm:mt-[15dvh] dark:border-white/10 dark:bg-[#111115] dark:text-neutral-50"
      >
        <div className="flex items-center gap-2 border-b border-[#E4E4E7] px-3 py-2 dark:border-white/10">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.75} />
          <input
            type="search"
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
              } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                const selected = filtered[activeIndex];
                if (selected) {
                  e.preventDefault();
                  runAfterClose(selected.onSelect);
                }
              }
            }}
            placeholder={t.actions.searchPlaceholder}
            autoFocus
            className="w-full bg-transparent py-2 text-base md:text-sm text-neutral-950 outline-none placeholder:text-neutral-500 dark:text-neutral-50 dark:placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/5"
            aria-label={t.actions.close}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {loading && (
          <div className="h-0.5 w-full overflow-hidden bg-neutral-100 dark:bg-white/5">
            <div className="brand-gradient-surface pl-progress-indeterminate h-full w-1/3" />
          </div>
        )}

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              {t.actions.noResults}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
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
    window.requestAnimationFrame(() => {
      onSelect();
    });
  };

  return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => runAfterClose(item.onSelect)}
                      className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-neutral-900 transition-colors dark:text-neutral-100 ${
                        isActive
                          ? 'bg-neutral-100 dark:bg-white/10'
                          : 'hover:bg-neutral-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                          {item.section}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.shortcut && (
                        <kbd className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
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
