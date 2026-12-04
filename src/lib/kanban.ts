import type { CardMove, Column } from "./types";

/**
 * Applies a move to the columns immutably: splice out of the source column, then splice
 * into the target at `toIndex`. Returns the input unchanged when the move doesn't match
 * the current state (stale event), so callers can safely use it for optimistic updates.
 */
export function applyMove(columns: Column[], move: CardMove): Column[] {
  const from = columns.find((c) => c.id === move.fromColumnId);
  const to = columns.find((c) => c.id === move.toColumnId);
  if (!from || !to) return columns;
  const task = from.tasks[move.fromIndex];
  if (!task || task.id !== move.cardId) return columns;

  const fromTasks = from.tasks.filter((_, i) => i !== move.fromIndex);
  const toTasks = from === to ? fromTasks : [...to.tasks];
  const index = Math.max(0, Math.min(move.toIndex, toTasks.length));
  toTasks.splice(index, 0, { ...task, columnId: to.id });

  return columns.map((c) => {
    if (c.id === to.id) return { ...c, tasks: toTasks };
    if (c.id === from.id) return { ...c, tasks: fromTasks };
    return c;
  });
}

/** Moves a task to the end of another column (used by the status select). */
export function moveToColumnEnd(columns: Column[], taskId: string, toColumnId: string): Column[] {
  const from = columns.find((c) => c.tasks.some((t) => t.id === taskId));
  const to = columns.find((c) => c.id === toColumnId);
  if (!from || !to || from.id === to.id) return columns;
  return applyMove(columns, {
    cardId: taskId,
    fromColumnId: from.id,
    toColumnId: to.id,
    fromIndex: from.tasks.findIndex((t) => t.id === taskId),
    toIndex: to.tasks.length,
  });
}
