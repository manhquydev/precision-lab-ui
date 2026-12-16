/**
 * Precision Lab Recipe: Native <dialog> Command Palette (Cmd/Ctrl+K)
 * Framework-port notes:
 * - Uses `closedby="any"` + backdrop pointerdown fallback for Safari light-dismiss.
 * - Search input guards `isComposing || keyCode === 229` on Enter and uses
 *   `text-base md:text-sm` to prevent iOS Safari focus zoom.
 * - Loading bar uses `.cmd-scanline` (`pl-cmd-scanline-sweep`) from precision-modern-ui.css.
 */
'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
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
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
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

  const filtered = useMemo(
    () =>
      query.trim()
        ? [
            ...items.filter((item) =>
              item.label.toLowerCase().includes(query.toLowerCase())
            ),
            ...remoteItems,
          ]
        : items,
    [items, query, remoteItems]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;

    if (e.key === 'ArrowDown' && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
      return;
    }

    if (e.key === 'ArrowUp' && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      return;
    }

    if (e.key === 'Enter' && filtered.length > 0) {
      const target = filtered[activeIndex] ?? filtered[0];
      if (target) {
        e.preventDefault();
        target.onSelect();
        setOpen(false);
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-slot="command-palette-trigger"
        data-state={open ? 'open' : 'closed'}
        className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
        aria-label="Open command palette"
      >
        <Command className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="hidden sm:inline">Search</span>
        <kbd className="rounded border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px]">
          {mounted ? 'Cmd+K' : 'Ctrl+K'}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label="Command palette"
        data-slot="command-palette"
        data-state={open ? 'open' : 'closed'}
        onClose={() => setOpen(false)}
        onPointerDown={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="command-palette-dialog rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] shadow-none"
      >
        <div
          data-slot="command-palette-input-row"
          data-state={loading ? 'loading' : 'idle'}
          className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-3 py-2"
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            type="search"
            aria-label={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={placeholder}
            autoFocus
            className="min-w-0 w-full rounded bg-transparent py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 md:text-sm"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {loading && (
          <div className="h-0.5 w-full overflow-hidden bg-[var(--surface-muted)]">
            <div className="cmd-scanline" />
          </div>
        )}

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
              No matching commands.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        item.onSelect();
                        setOpen(false);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      data-slot="command-palette-item"
                      data-state={isActive ? 'active' : 'inactive'}
                      className={`flex min-h-11 w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors motion-reduce:transition-none ${
                        isActive
                          ? 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                          : 'text-[var(--text-primary)] hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        <span className="mr-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {item.section}
                        </span>
                        {item.label}
                      </span>
                      {item.shortcut && (
                        <kbd className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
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
