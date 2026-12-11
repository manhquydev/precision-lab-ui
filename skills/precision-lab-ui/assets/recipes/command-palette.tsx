/**
 * Precision Lab Recipe: Native <dialog> Command Palette (Cmd/Ctrl+K)
 * Framework-port notes:
 * - Vue / Svelte / Vanilla: bind `HTMLDialogElement.showModal()` + `close()`,
 *   keep `AbortController` for live search, and use `@starting-style` in CSS.
 * - Hydration safety: gate theme-dependent labels with `mounted` state.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Command, Search, X } from 'lucide-react';

export interface CommandItem {
  id: string;
  label: string;
  section: string;
  shortcut?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  items: CommandItem[];
  onSearch?: (query: string, signal: AbortSignal) => Promise<CommandItem[]>;
  placeholder?: string;
}

export function CommandPalette({
  items,
  onSearch,
  placeholder = 'Search commands or pages...',
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [remoteItems, setRemoteItems] = useState<CommandItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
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
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, onSearch]);

  const filtered = query.trim()
    ? [
        ...items.filter((item) =>
          item.label.toLowerCase().includes(query.toLowerCase())
        ),
        ...remoteItems,
      ]
    : items;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-mono text-neutral-600 transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-300 dark:hover:border-white/20"
        aria-label="Open command palette"
      >
        <Command className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden sm:inline">Search</span>
        <kbd className="rounded border border-neutral-200 px-1.5 py-0.5 text-[10px] dark:border-white/10">
          {mounted ? '⌘K' : 'Ctrl+K'}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="command-palette-dialog m-auto mt-4 w-[min(92vw,36rem)] max-h-[85dvh] rounded-xl border border-neutral-200 bg-white p-0 text-neutral-900 shadow-none backdrop:bg-black/60 backdrop:backdrop-blur-xs sm:mt-[15dvh] dark:border-white/10 dark:bg-[#111115] dark:text-neutral-50"
      >
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-white/10">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoFocus
            className="w-full bg-transparent py-2 text-base md:text-sm outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/5"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {loading && (
          <div className="h-0.5 w-full overflow-hidden bg-neutral-100 dark:bg-white/5">
            <div className="h-full w-1/3 animate-pulse bg-[var(--brand-primary,#0069FF)]" />
          </div>
        )}

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No matching commands.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-100 dark:hover:bg-white/5"
                  >
                    <span>
                      <span className="mr-2 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                        {item.section}
                      </span>
                      {item.label}
                    </span>
                    {item.shortcut && (
                      <kbd className="font-mono text-[11px] text-neutral-400">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
