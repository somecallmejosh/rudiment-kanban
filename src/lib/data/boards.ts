import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { SEED_BOARDS } from "@/db/seed-data";
import type { BoardDetail, BoardSummary, Column } from "@/lib/types";

const { boards, columns, tasks, subtasks, userProfiles } = schema;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

/**
 * Copies the sample boards into a new account exactly once. The profile insert and the
 * seed run in one transaction, and ON CONFLICT makes concurrent first requests safe.
 */
export async function ensureSeeded(userId: string): Promise<void> {
  const existing = await db
    .select({ userId: userProfiles.userId })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  if (existing.length) return;

  await db.transaction(async (tx) => {
    const claimed = await tx
      .insert(userProfiles)
      .values({ userId })
      .onConflictDoNothing()
      .returning({ userId: userProfiles.userId });
    if (!claimed.length) return;

    for (const [bi, b] of SEED_BOARDS.entries()) {
      const [board] = await tx
        .insert(boards)
        .values({ userId, name: b.name, position: bi })
        .returning({ id: boards.id });
      const cols = await tx
        .insert(columns)
        .values(b.columns.map((c, ci) => ({ boardId: board.id, name: c.name, position: ci })))
        .returning({ id: columns.id, position: columns.position });
      for (const col of cols) {
        const seedTasks = b.columns[col.position].tasks;
        if (!seedTasks.length) continue;
        const inserted = await tx
          .insert(tasks)
          .values(
            seedTasks.map(([title, description], ti) => ({
              columnId: col.id,
              title,
              description,
              position: ti,
            })),
          )
          .returning({ id: tasks.id, position: tasks.position });
        const subRows = inserted.flatMap((task) =>
          seedTasks[task.position][2].map(([title, isCompleted], si) => ({
            taskId: task.id,
            title,
            isCompleted,
            position: si,
          })),
        );
        if (subRows.length) await tx.insert(subtasks).values(subRows);
      }
    }
  });
}

export async function getBoards(userId: string): Promise<BoardSummary[]> {
  return db
    .select({ id: boards.id, name: boards.name })
    .from(boards)
    .where(eq(boards.userId, userId))
    .orderBy(asc(boards.position), asc(boards.createdAt));
}

/** Board with ordered columns, tasks and subtasks, or null when missing or not owned by the user. */
export async function getBoard(userId: string, boardId: string): Promise<BoardDetail | null> {
  if (!isUuid(boardId)) return null;
  const [board] = await db
    .select({ id: boards.id, name: boards.name })
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.userId, userId)))
    .limit(1);
  if (!board) return null;

  const cols = await db
    .select({ id: columns.id, name: columns.name })
    .from(columns)
    .where(eq(columns.boardId, board.id))
    .orderBy(asc(columns.position));
  const colIds = cols.map((c) => c.id);
  const taskRows = colIds.length
    ? await db
        .select()
        .from(tasks)
        .where(inArray(tasks.columnId, colIds))
        .orderBy(asc(tasks.position))
    : [];
  const taskIds = taskRows.map((t) => t.id);
  const subRows = taskIds.length
    ? await db
        .select()
        .from(subtasks)
        .where(inArray(subtasks.taskId, taskIds))
        .orderBy(asc(subtasks.position))
    : [];

  const result: Column[] = cols.map((c) => ({
    id: c.id,
    name: c.name,
    tasks: taskRows
      .filter((t) => t.columnId === c.id)
      .map((t) => ({
        id: t.id,
        columnId: t.columnId,
        title: t.title,
        description: t.description,
        subtasks: subRows
          .filter((s) => s.taskId === t.id)
          .map((s) => ({ id: s.id, title: s.title, isCompleted: s.isCompleted })),
      })),
  }));
  return { ...board, columns: result };
}
