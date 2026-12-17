/**
 * Precision Lab Recipe #35: Accessible Kanban & Board
 * Includes: AccessibleKanbanAndBoard
 *
 * Guidelines:
 * - Mobile-first responsive columns (grid-cols-1 md:grid-cols-2 xl:grid-cols-4) with min-w-0.
 * - Keyboard movement (Space/Enter grab/drop, ArrowLeft/ArrowRight/ArrowUp/ArrowDown, Escape cancel).
 * - Explicit >= 44px touch Move Left/Right buttons plus desktop pointer drag-and-drop.
 * - Optimistic move with simulated API failure rollback (role="alert" banner) and role="status" aria-live="polite".
 * - IME-safe Enter handling (!e.nativeEvent.isComposing && e.keyCode !== 229) and text-base md:text-sm inputs.
 */
'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Kanban,
  Plus,
  Search,
  X,
} from 'lucide-react';

export type KanbanColumnId = 'backlog' | 'in-progress' | 'review' | 'done';

export interface KanbanColumnDef {
  id: KanbanColumnId;
  title: string;
}

export interface KanbanCardItem {
  id: string;
  title: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
  columnId: KanbanColumnId;
}

export interface AccessibleKanbanAndBoardProps {
  title?: string;
  subtitle?: string;
  columns?: KanbanColumnDef[];
  initialCards?: KanbanCardItem[];
}

const DEFAULT_COLUMNS: KanbanColumnDef[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

const DEFAULT_CARDS: KanbanCardItem[] = [
  {
    id: 'card-1',
    title: 'Audit chart keyboard focus rings',
    assignee: 'M. Tran',
    priority: 'high',
    columnId: 'backlog',
  },
  {
    id: 'card-2',
    title: 'Wire telemetry table toggle',
    assignee: 'A. Patel',
    priority: 'medium',
    columnId: 'backlog',
  },
  {
    id: 'card-3',
    title: 'Verify OKLCH contrast tokens',
    assignee: 'L. Chen',
    priority: 'high',
    columnId: 'in-progress',
  },
  {
    id: 'card-4',
    title: 'Add IME guard on quick-add',
    assignee: 'K. Sato',
    priority: 'medium',
    columnId: 'review',
  },
  {
    id: 'card-5',
    title: 'Ship 44px touch move controls',
    assignee: 'S. Park',
    priority: 'low',
    columnId: 'done',
  },
];

interface GrabState {
  cardId: string;
  originCards: KanbanCardItem[];
}

export function AccessibleKanbanAndBoard({
  title = 'Operations Kanban Board',
  subtitle = 'Keyboard grab/drop, 44px touch move controls, and optimistic rollback on API failure.',
  columns = DEFAULT_COLUMNS,
  initialCards = DEFAULT_CARDS,
}: AccessibleKanbanAndBoardProps) {
  const headingId = useId();
  const filterInputId = useId();
  const addInputId = useId();

  const [cards, setCards] = useState<KanbanCardItem[]>(initialCards);
  const [filterQuery, setFilterQuery] = useState('');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const [grabState, setGrabState] = useState<GrabState | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const rollbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextIdCounterRef = useRef(100);

  useEffect(() => {
    return () => {
      if (rollbackTimerRef.current) {
        clearTimeout(rollbackTimerRef.current);
      }
    };
  }, []);

  function getColumnTitle(columnId: KanbanColumnId): string {
    return columns.find((c) => c.id === columnId)?.title ?? columnId;
  }

  function applyCardMove(
    sourceCards: KanbanCardItem[],
    cardId: string,
    targetColumnId: KanbanColumnId,
    targetIndexInColumn?: number,
  ): KanbanCardItem[] {
    const movingCard = sourceCards.find((c) => c.id === cardId);
    if (!movingCard) return sourceCards;

    const remaining = sourceCards.filter((c) => c.id !== cardId);
    const updatedCard: KanbanCardItem = { ...movingCard, columnId: targetColumnId };

    const targetColumnCards = remaining.filter((c) => c.columnId === targetColumnId);
    const clampedIndex =
      targetIndexInColumn === undefined
        ? targetColumnCards.length
        : Math.max(0, Math.min(targetColumnCards.length, targetIndexInColumn));

    if (clampedIndex === targetColumnCards.length) {
      return [...remaining, updatedCard];
    }

    const anchorCard = targetColumnCards[clampedIndex];
    const insertAt = remaining.findIndex((c) => c.id === anchorCard.id);
    if (insertAt === -1) {
      return [...remaining, updatedCard];
    }

    return [...remaining.slice(0, insertAt), updatedCard, ...remaining.slice(insertAt)];
  }

  function commitMoveWithRollback(
    previousCards: KanbanCardItem[],
    nextCards: KanbanCardItem[],
    cardTitle: string,
    targetColumnId: KanbanColumnId,
  ) {
    setCards(nextCards);
    setErrorBanner(null);

    const prevCard = previousCards.find((c) => c.title === cardTitle);
    const prevColId = prevCard?.columnId ?? targetColumnId;
    const prevColCards = previousCards.filter((c) => c.columnId === prevColId);
    const prevIdx = prevCard ? prevColCards.findIndex((c) => c.id === prevCard.id) : 0;

    setAnnouncement(`Moved ${cardTitle} to ${getColumnTitle(targetColumnId)}.`);

    if (simulateError) {
      if (rollbackTimerRef.current) {
        clearTimeout(rollbackTimerRef.current);
      }
      rollbackTimerRef.current = setTimeout(() => {
        setCards(previousCards);
        const message = `Failed to save move for "${cardTitle}". Restored to ${getColumnTitle(prevColId)} (position ${prevIdx + 1}).`;
        setErrorBanner(message);
        setAnnouncement(message);
      }, 450);
    }
  }

  function handleStepMove(cardId: string, direction: -1 | 1) {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    const currentColIdx = columns.findIndex((c) => c.id === card.columnId);
    const nextColIdx = currentColIdx + direction;
    if (nextColIdx < 0 || nextColIdx >= columns.length) return;

    const targetColumnId = columns[nextColIdx].id;
    const nextCards = applyCardMove(cards, cardId, targetColumnId);
    commitMoveWithRollback(cards, nextCards, card.title, targetColumnId);
  }

  function handleAddCard() {
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    nextIdCounterRef.current += 1;
    const newCard: KanbanCardItem = {
      id: `card-${nextIdCounterRef.current}`,
      title: trimmed,
      assignee: 'Unassigned',
      priority: 'medium',
      columnId: columns[0]?.id ?? 'backlog',
    };
    setCards((prev) => [newCard, ...prev]);
    setNewCardTitle('');
    setAnnouncement(`Added "${trimmed}" to ${getColumnTitle(newCard.columnId)}.`);
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>, action: 'add' | 'filter') {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (action === 'add' && e.key === 'Enter') {
      e.preventDefault();
      handleAddCard();
    } else if (action === 'filter' && e.key === 'Escape') {
      setFilterQuery('');
    }
  }

  function handleCardGrabToggle(card: KanbanCardItem) {
    if (grabState && grabState.cardId === card.id) {
      const originCards = grabState.originCards;
      setGrabState(null);
      commitMoveWithRollback(originCards, cards, card.title, card.columnId);
      return;
    }

    setGrabState({ cardId: card.id, originCards: cards });
    setAnnouncement(
      `Grabbed ${card.title} in ${getColumnTitle(card.columnId)}. Use arrow keys to move, Space or Enter to drop, Escape to cancel.`,
    );
  }

  function handleCardKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, card: KanbanCardItem) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleCardGrabToggle(card);
      return;
    }

    if (!grabState || grabState.cardId !== card.id) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setCards(grabState.originCards);
      setGrabState(null);
      setAnnouncement(`Cancelled move for ${card.title}.`);
      return;
    }

    const colIdx = columns.findIndex((c) => c.id === card.columnId);
    const colCards = cards.filter((c) => c.columnId === card.columnId);
    const rowIdx = colCards.findIndex((c) => c.id === card.id);

    if (e.key === 'ArrowLeft' && colIdx > 0) {
      e.preventDefault();
      const targetCol = columns[colIdx - 1];
      setCards((prev) => applyCardMove(prev, card.id, targetCol.id, rowIdx));
      setAnnouncement(`${card.title} moved to ${targetCol.title}. Press Space or Enter to drop.`);
    } else if (e.key === 'ArrowRight' && colIdx < columns.length - 1) {
      e.preventDefault();
      const targetCol = columns[colIdx + 1];
      setCards((prev) => applyCardMove(prev, card.id, targetCol.id, rowIdx));
      setAnnouncement(`${card.title} moved to ${targetCol.title}. Press Space or Enter to drop.`);
    } else if (e.key === 'ArrowUp' && rowIdx > 0) {
      e.preventDefault();
      setCards((prev) => applyCardMove(prev, card.id, card.columnId, rowIdx - 1));
      setAnnouncement(`${card.title} moved to position ${rowIdx} in ${getColumnTitle(card.columnId)}.`);
    } else if (e.key === 'ArrowDown' && rowIdx < colCards.length - 1) {
      e.preventDefault();
      setCards((prev) => applyCardMove(prev, card.id, card.columnId, rowIdx + 1));
      setAnnouncement(`${card.title} moved to position ${rowIdx + 2} in ${getColumnTitle(card.columnId)}.`);
    }
  }

  const normalizedFilter = filterQuery.trim().toLowerCase();

  return (
    <section
      aria-labelledby={headingId}
      data-slot="accessible-kanban-and-board"
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <Kanban className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <h2 id={headingId} className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">{subtitle}</p>
        </div>

        <button
          type="button"
          aria-pressed={simulateError}
          onClick={() => setSimulateError((prev) => !prev)}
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

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={filterInputId} className="sr-only">
            Filter cards
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id={filterInputId}
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              onKeyDown={(e) => handleInputKeyDown(e, 'filter')}
              placeholder="Filter cards by title or assignee..."
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-9 pr-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
            />
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor={addInputId} className="sr-only">
            New card title
          </label>
          <input
            id={addInputId}
            type="text"
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            onKeyDown={(e) => handleInputKeyDown(e, 'add')}
            placeholder="Quick-add task to Backlog..."
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] md:text-sm"
          />
          <button
            type="button"
            onClick={handleAddCard}
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          <div className="flex min-w-0 items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="min-w-0 break-words font-medium">{errorBanner}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss error alert"
            onClick={() => setErrorBanner(null)}
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((column, colIndex) => {
          const columnCards = cards.filter((c) => {
            if (c.columnId !== column.id) return false;
            if (!normalizedFilter) return true;
            return (
              c.title.toLowerCase().includes(normalizedFilter) ||
              c.assignee.toLowerCase().includes(normalizedFilter)
            );
          });

          return (
            <section
              key={column.id}
              aria-label={`${column.title} (${columnCards.length})`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!draggedCardId) return;
                const dragged = cards.find((c) => c.id === draggedCardId);
                setDraggedCardId(null);
                if (!dragged || dragged.columnId === column.id) return;
                const nextCards = applyCardMove(cards, dragged.id, column.id);
                commitMoveWithRollback(cards, nextCards, dragged.title, column.id);
              }}
              className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3"
            >
              <header className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                <h3 className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {column.title}
                </h3>
                <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {columnCards.length}
                </span>
              </header>

              {columnCards.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">No matching cards</p>
              ) : (
                <ul className="space-y-2.5">
                  {columnCards.map((card) => {
                    const isGrabbed = grabState?.cardId === card.id;
                    return (
                      <li key={card.id} className="min-w-0">
                        <article
                          draggable
                          onDragStart={() => setDraggedCardId(card.id)}
                          onDragEnd={() => setDraggedCardId(null)}
                          data-grabbed={isGrabbed ? 'true' : 'false'}
                          className={`min-w-0 rounded-lg border p-3 transition-colors motion-reduce:transition-none ${
                            isGrabbed
                              ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] ring-2 ring-[var(--brand-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              aria-pressed={isGrabbed}
                              aria-label={`${card.title}. ${isGrabbed ? 'Grabbed. Use arrow keys to move, Space or Enter to drop.' : 'Press Space or Enter to grab and move.'}`}
                              onClick={() => handleCardGrabToggle(card)}
                              onKeyDown={(e) => handleCardKeyDown(e, card)}
                              className="inline-flex min-h-11 min-w-11 flex-1 touch-manipulation items-center gap-2 rounded-md px-1.5 text-left text-xs font-semibold text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                            >
                              <GripVertical
                                className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span className="min-w-0 break-words">{card.title}</span>
                            </button>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                              <span>{card.assignee}</span>
                              <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-1.5 py-0.5 uppercase">
                                {card.priority}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={colIndex === 0}
                                aria-label={`Move ${card.title} left`}
                                onClick={() => handleStepMove(card.id, -1)}
                                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                              >
                                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={colIndex === columns.length - 1}
                                aria-label={`Move ${card.title} right`}
                                onClick={() => handleStepMove(card.id, 1)}
                                className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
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
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
