"use client";

import { useMemo, useSyncExternalStore } from "react";
import { RudiButton, RudiEmptyState, RudiKanbanBoard, RudiKanbanCard, type RudiKanbanItem } from "rudiment-ui";
import type { CardMove, Column, Task } from "@/lib/types";

type Props = {
  columns: Column[];
  onMove: (move: CardMove) => void;
  onOpenTask: (taskId: string) => void;
  onAddColumn: () => void;
};

const noop = () => () => {};
/** False during SSR and hydration, true afterwards. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function Board({ columns, onMove, onOpenTask, onAddColumn }: Props) {
  const hydrated = useHydrated();
  const tasksById = useMemo(
    () => new Map<string, Task>(columns.flatMap((c) => c.tasks.map((t) => [t.id, t] as const))),
    [columns],
  );
  const kanbanColumns = useMemo(
    () => columns.map((c) => ({ id: c.id, title: c.name, items: c.tasks.map((t) => ({ id: t.id })) })),
    [columns],
  );

  if (!columns.length) {
    return (
      <div className="grid h-full place-items-center">
        <RudiEmptyState
          title="This board is empty. Create a new column to get started."
          headingLevel={2}
          className="kb-empty"
          action={
            <RudiButton size="lg" onPress={onAddColumn}>
              + Add New Column
            </RudiButton>
          }
        />
      </div>
    );
  }

  const cardBody = (task: Task) => {
    const done = task.subtasks.filter((s) => s.isCompleted).length;
    return (
      /* #4 in docs/custom-ui.md: RudiKanbanCard has no press handler, so the content is a button. */
      <button type="button" className="kb-card-open" onClick={() => onOpenTask(task.id)}>
        <span className="kb-card-title">{task.title}</span>
        <span className="kb-card-meta">
          {done} of {task.subtasks.length} subtasks
        </span>
      </button>
    );
  };

  const renderCard = (item: RudiKanbanItem) => {
    const task = tasksById.get(item.id);
    if (!task) return null;
    return (
      <RudiKanbanCard key={task.id} id={task.id} label={task.title} className="kb-card">
        {cardBody(task)}
      </RudiKanbanCard>
    );
  };

  return (
    <div className="kb-board">
      {hydrated ? (
        <RudiKanbanBoard
          columns={kanbanColumns}
          onCardMove={onMove}
          renderCard={renderCard}
          getCardLabel={(item) => tasksById.get(item.id)?.title ?? item.id}
        />
      ) : (
        <StaticBoard columns={columns} cardBody={cardBody} />
      )}
      {/* #3 in docs/custom-ui.md: RudiKanbanBoard has no trailing slot for an "add column" target. */}
      <button type="button" className="kb-new-column" onClick={onAddColumn}>
        + New Column
      </button>
    </div>
  );
}

/**
 * Server/hydration render of the board using Rudiment's own kanban classes. dnd-kit generates
 * aria-describedby ids with a global counter, which never match between server and client, so
 * the draggable RudiKanbanBoard mounts right after hydration and replaces this identical markup.
 */
function StaticBoard({ columns, cardBody }: { columns: Column[]; cardBody: (t: Task) => React.ReactNode }) {
  return (
    <div className="rudi-kanban">
      {columns.map((c) => (
        <div key={c.id} className="rudi-kanban__column" role="region" aria-label={c.name}>
          <div className="rudi-kanban__column-header">
            <span className="rudi-kanban__column-title">{c.name}</span>
            <span className="rudi-kanban__column-count">{c.tasks.length}</span>
          </div>
          <div className="rudi-kanban__column-body">
            {c.tasks.map((t) => (
              <div key={t.id} className="rudi-kanban__card kb-card">
                <span className="rudi-kanban__card-handle" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                    {[2, 6, 10].flatMap((cy) => [3.5, 8.5].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.25" />))}
                  </svg>
                </span>
                <div className="rudi-kanban__card-content">{cardBody(t)}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
