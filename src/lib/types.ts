export type Subtask = { id: string; title: string; isCompleted: boolean };
export type Task = {
  id: string;
  columnId: string;
  title: string;
  description: string;
  subtasks: Subtask[];
};
export type Column = { id: string; name: string; tasks: Task[] };
export type BoardSummary = { id: string; name: string };
export type BoardDetail = { id: string; name: string; columns: Column[] };

/** Mirrors Rudiment's RudiKanbanCardMoveEvent. `toIndex` is counted with the card removed from its source. */
export type CardMove = {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  fromIndex: number;
  toIndex: number;
};

export type ActionResult = { ok: true } | { ok: false; error: string };
