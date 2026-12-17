import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, GripVertical, Kanban, Plus, Search, X } from 'lucide-react';

type ColumnId = 'backlog' | 'in-progress' | 'review' | 'done';

interface DemoCard {
  id: string;
  title: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
  columnId: ColumnId;
}

const COLUMNS: Array<{ id: ColumnId; title: string }> = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

const INITIAL_CARDS: DemoCard[] = [
  { id: 'c-1', title: 'Audit chart keyboard focus rings', assignee: 'M. Tran', priority: 'high', columnId: 'backlog' },
  { id: 'c-2', title: 'Wire telemetry table toggle', assignee: 'A. Patel', priority: 'medium', columnId: 'backlog' },
  { id: 'c-3', title: 'Verify OKLCH contrast tokens', assignee: 'L. Chen', priority: 'high', columnId: 'in-progress' },
  { id: 'c-4', title: 'Add IME guard on quick-add', assignee: 'K. Sato', priority: 'medium', columnId: 'review' },
  { id: 'c-5', title: 'Ship 44px touch move controls', assignee: 'S. Park', priority: 'low', columnId: 'done' },
];

export function AccessibleKanbanAndBoardDemo() {
  const headingId = useId();
  const filterId = useId();
  const addId = useId();

  const [cards, setCards] = useState<DemoCard[]>(INITIAL_CARDS);
  const [filterQuery, setFilterQuery] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const [grabbed, setGrabbed] = useState<{ cardId: string; origin: DemoCard[] } | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [liveMsg, setLiveMsg] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counterRef = useRef(20);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const colTitle = (id: ColumnId) => COLUMNS.find((c) => c.id === id)?.title ?? id;

  function applyMove(source: DemoCard[], cardId: string, targetCol: ColumnId, targetIdx?: number): DemoCard[] {
    const card = source.find((c) => c.id === cardId);
    if (!card) return source;
    const rest = source.filter((c) => c.id !== cardId);
    const updated: DemoCard = { ...card, columnId: targetCol };
    const colItems = rest.filter((c) => c.columnId === targetCol);
    const clamped = targetIdx === undefined ? colItems.length : Math.max(0, Math.min(colItems.length, targetIdx));
    if (clamped === colItems.length) return [...rest, updated];
    const anchor = colItems[clamped];
    const insertAt = rest.findIndex((c) => c.id === anchor.id);
    return insertAt === -1 ? [...rest, updated] : [...rest.slice(0, insertAt), updated, ...rest.slice(insertAt)];
  }

  function commitMove(prev: DemoCard[], next: DemoCard[], cardTitle: string, targetCol: ColumnId) {
    setCards(next);
    setErrorBanner(null);
    setLiveMsg(`Moved ${cardTitle} to ${colTitle(targetCol)}.`);

    if (simulateError) {
      if (timerRef.current) clearTimeout(timerRef.current);
      const prevCard = prev.find((c) => c.title === cardTitle);
      const prevCol = prevCard?.columnId ?? targetCol;
      timerRef.current = setTimeout(() => {
        setCards(prev);
        const msg = `Failed to save move for "${cardTitle}". Restored to ${colTitle(prevCol)}.`;
        setErrorBanner(msg);
        setLiveMsg(msg);
      }, 420);
    }
  }

  function stepMove(cardId: string, delta: -1 | 1) {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    const idx = COLUMNS.findIndex((c) => c.id === card.columnId);
    const nextCol = COLUMNS[idx + delta];
    if (!nextCol) return;
    commitMove(cards, applyMove(cards, cardId, nextCol.id), card.title, nextCol.id);
  }

  function addCard() {
    const trimmed = draftTitle.trim();
    if (!trimmed) return;
    counterRef.current += 1;
    setCards((prev) => [
      { id: `c-${counterRef.current}`, title: trimmed, assignee: 'Unassigned', priority: 'medium', columnId: 'backlog' },
      ...prev,
    ]);
    setDraftTitle('');
    setLiveMsg(`Added ${trimmed} to Backlog.`);
  }

  function handleGrabToggle(card: DemoCard) {
    if (grabbed && grabbed.cardId === card.id) {
      const origin = grabbed.origin;
      setGrabbed(null);
      commitMove(origin, cards, card.title, card.columnId);
      return;
    }
    setGrabbed({ cardId: card.id, origin: cards });
    setLiveMsg(`Grabbed ${card.title}. Use arrow keys to move, Space or Enter to drop, Escape to cancel.`);
  }

  function handleCardKeyDown(e: KeyboardEvent<HTMLButtonElement>, card: DemoCard) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleGrabToggle(card);
      return;
    }
    if (!grabbed || grabbed.cardId !== card.id) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setCards(grabbed.origin);
      setGrabbed(null);
      setLiveMsg(`Cancelled move for ${card.title}.`);
      return;
    }
    const colIdx = COLUMNS.findIndex((c) => c.id === card.columnId);
    const colCards = cards.filter((c) => c.columnId === card.columnId);
    const rowIdx = colCards.findIndex((c) => c.id === card.id);
    if (e.key === 'ArrowLeft' && colIdx > 0) {
      e.preventDefault();
      setCards((prev) => applyMove(prev, card.id, COLUMNS[colIdx - 1].id, rowIdx));
    } else if (e.key === 'ArrowRight' && colIdx < COLUMNS.length - 1) {
      e.preventDefault();
      setCards((prev) => applyMove(prev, card.id, COLUMNS[colIdx + 1].id, rowIdx));
    } else if (e.key === 'ArrowUp' && rowIdx > 0) {
      e.preventDefault();
      setCards((prev) => applyMove(prev, card.id, card.columnId, rowIdx - 1));
    } else if (e.key === 'ArrowDown' && rowIdx < colCards.length - 1) {
      e.preventDefault();
      setCards((prev) => applyMove(prev, card.id, card.columnId, rowIdx + 1));
    }
  }

  const q = filterQuery.trim().toLowerCase();

  return (
    <section
      aria-labelledby={headingId}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <Kanban className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <h3 id={headingId} className="text-sm font-semibold text-[var(--text-primary)]">
              Operations Kanban Board
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Press Space/Enter on a card handle to grab, Arrow keys to move, or toggle API failure rollback.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={simulateError}
          onClick={() => setSimulateError((v) => !v)}
          className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
            simulateError
              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{simulateError ? 'API failure: ON' : 'Simulate API failure'}</span>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={filterId} className="sr-only">
            Filter cards
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
            <input
              id={filterId}
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              onKeyDown={(e) => {
                if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') setFilterQuery('');
              }}
              placeholder="Filter cards..."
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] md:text-sm"
            />
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor={addId} className="sr-only">
            New card title
          </label>
          <input
            id={addId}
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Enter') {
                e.preventDefault();
                addCard();
              }
            }}
            placeholder="Quick-add task to Backlog..."
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm"
          />
          <button
            type="button"
            onClick={addCard}
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          <span className="font-medium">{errorBanner}</span>
          <button
            type="button"
            aria-label="Dismiss alert"
            onClick={() => setErrorBanner(null)}
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {liveMsg}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col, colIdx) => {
          const colCards = cards.filter(
            (c) =>
              c.columnId === col.id &&
              (!q || c.title.toLowerCase().includes(q) || c.assignee.toLowerCase().includes(q)),
          );
          return (
            <section
              key={col.id}
              aria-label={col.title}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!draggedId) return;
                const dragged = cards.find((c) => c.id === draggedId);
                setDraggedId(null);
                if (!dragged || dragged.columnId === col.id) return;
                commitMove(cards, applyMove(cards, dragged.id, col.id), dragged.title, col.id);
              }}
              className="flex min-w-0 flex-col gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3"
            >
              <header className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">{col.title}</h4>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{colCards.length}</span>
              </header>
              <ul className="space-y-2">
                {colCards.map((card) => {
                  const isGrabbed = grabbed?.cardId === card.id;
                  return (
                    <li key={card.id}>
                      <article
                        draggable
                        onDragStart={() => setDraggedId(card.id)}
                        onDragEnd={() => setDraggedId(null)}
                        className={`rounded-lg border p-2.5 ${
                          isGrabbed
                            ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] ring-2 ring-[var(--brand-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={isGrabbed}
                          onClick={() => handleGrabToggle(card)}
                          onKeyDown={(e) => handleCardKeyDown(e, card)}
                          className="inline-flex min-h-11 min-w-11 w-full touch-manipulation items-center gap-1.5 rounded text-left text-xs font-semibold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                        >
                          <GripVertical className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                          <span>{card.title}</span>
                        </button>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">{card.assignee}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              aria-label={`Move ${card.title} left`}
                              onClick={() => stepMove(card.id, -1)}
                              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] disabled:opacity-40"
                            >
                              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={colIdx === COLUMNS.length - 1}
                              aria-label={`Move ${card.title} right`}
                              onClick={() => stepMove(card.id, 1)}
                              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] disabled:opacity-40"
                            >
                              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
