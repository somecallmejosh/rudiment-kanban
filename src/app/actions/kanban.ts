"use server";

import { and, asc, eq, notInArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

const { boards, columns, tasks, subtasks } = schema;

/* ---------- validation ---------- */

const id = z.uuid();
const name = z.string().trim().min(1, "Can't be empty").max(200);

const BoardInput = z.object({
  name,
  columns: z.array(z.object({ id: id.optional(), name })).max(20),
});
const TaskInput = z.object({
  title: name,
  description: z.string().trim().max(5000),
  columnId: id,
  subtasks: z.array(z.object({ id: id.optional(), title: name })).max(50),
});
const Move = z.object({
  cardId: id,
  fromColumnId: id,
  toColumnId: id,
  fromIndex: z.number().int().min(0),
  toIndex: z.number().int().min(0),
});

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (error: string) => ({ ok: false as const, error });
const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Invalid input";

/* ---------- ownership: every lookup joins back to boards.user_id ---------- */

async function ownedBoard(userId: string, boardId: string) {
  const [row] = await db
    .select({ id: boards.id })
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.userId, userId)))
    .limit(1);
  return row ?? null;
}

async function ownedColumn(userId: string, columnId: string) {
  const [row] = await db
    .select({ id: columns.id, boardId: columns.boardId })
    .from(columns)
    .innerJoin(boards, eq(boards.id, columns.boardId))
    .where(and(eq(columns.id, columnId), eq(boards.userId, userId)))
    .limit(1);
  return row ?? null;
}

async function ownedTask(userId: string, taskId: string) {
  const [row] = await db
    .select({ id: tasks.id, columnId: tasks.columnId, boardId: columns.boardId })
    .from(tasks)
    .innerJoin(columns, eq(columns.id, tasks.columnId))
    .innerJoin(boards, eq(boards.id, columns.boardId))
    .where(and(eq(tasks.id, taskId), eq(boards.userId, userId)))
    .limit(1);
  return row ?? null;
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Rewrites positions 0..n-1 for the given ordered task ids. */
async function writeTaskOrder(tx: Tx, columnId: string, orderedIds: string[]) {
  for (const [position, taskId] of orderedIds.entries()) {
    await tx.update(tasks).set({ columnId, position }).where(eq(tasks.id, taskId));
  }
}

async function columnTaskIds(tx: Tx, columnId: string) {
  const rows = await tx
    .select({ id: tasks.id })
    .from(tasks)
    .where(eq(tasks.columnId, columnId))
    .orderBy(asc(tasks.position));
  return rows.map((r) => r.id);
}

/* ---------- boards ---------- */

export async function createBoard(input: z.input<typeof BoardInput>): Promise<Result<{ boardId: string }>> {
  const user = await requireUser();
  const parsed = BoardInput.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { name, columns: cols } = parsed.data;

  const count = await db.$count(boards, eq(boards.userId, user.id));
  const boardId = await db.transaction(async (tx) => {
    const [board] = await tx
      .insert(boards)
      .values({ userId: user.id, name, position: count })
      .returning({ id: boards.id });
    if (cols.length) {
      await tx
        .insert(columns)
        .values(cols.map((c, position) => ({ boardId: board.id, name: c.name, position })));
    }
    return board.id;
  });
  refresh();
  return { ok: true, boardId };
}

/** Renames the board and syncs its columns: kept ids are renamed and reordered, missing ones deleted (with their tasks), new ones inserted. */
export async function updateBoard(
  boardId: string,
  input: z.input<typeof BoardInput>,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = BoardInput.safeParse(input);
  if (!parsed.success || !id.safeParse(boardId).success) {
    return fail(parsed.success ? "Board not found" : firstIssue(parsed.error));
  }
  if (!(await ownedBoard(user.id, boardId))) return fail("Board not found");
  const { name, columns: cols } = parsed.data;

  await db.transaction(async (tx) => {
    await tx.update(boards).set({ name }).where(eq(boards.id, boardId));
    const keepIds = cols.flatMap((c) => (c.id ? [c.id] : []));
    await tx
      .delete(columns)
      .where(
        keepIds.length
          ? and(eq(columns.boardId, boardId), notInArray(columns.id, keepIds))
          : eq(columns.boardId, boardId),
      );
    for (const [position, c] of cols.entries()) {
      if (c.id) {
        // boardId in the WHERE keeps a forged column id from touching another board.
        await tx
          .update(columns)
          .set({ name: c.name, position })
          .where(and(eq(columns.id, c.id), eq(columns.boardId, boardId)));
      } else {
        await tx.insert(columns).values({ boardId, name: c.name, position });
      }
    }
  });
  refresh();
  return { ok: true };
}

export async function deleteBoard(boardId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!id.safeParse(boardId).success) return fail("Board not found");
  await db.delete(boards).where(and(eq(boards.id, boardId), eq(boards.userId, user.id)));
  refresh();
  return { ok: true };
}

/* ---------- tasks ---------- */

export async function createTask(input: z.input<typeof TaskInput>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = TaskInput.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { title, description, columnId, subtasks: subs } = parsed.data;
  if (!(await ownedColumn(user.id, columnId))) return fail("Column not found");

  const position = await db.$count(tasks, eq(tasks.columnId, columnId));
  await db.transaction(async (tx) => {
    const [task] = await tx
      .insert(tasks)
      .values({ columnId, title, description, position })
      .returning({ id: tasks.id });
    if (subs.length) {
      await tx
        .insert(subtasks)
        .values(subs.map((s, i) => ({ taskId: task.id, title: s.title, position: i })));
    }
  });
  refresh();
  return { ok: true };
}

export async function updateTask(taskId: string, input: z.input<typeof TaskInput>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = TaskInput.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  if (!id.safeParse(taskId).success) return fail("Task not found");
  const task = await ownedTask(user.id, taskId);
  if (!task) return fail("Task not found");
  const { title, description, columnId, subtasks: subs } = parsed.data;
  const target = await ownedColumn(user.id, columnId);
  if (!target || target.boardId !== task.boardId) return fail("Column not found");

  await db.transaction(async (tx) => {
    await tx.update(tasks).set({ title, description }).where(eq(tasks.id, taskId));
    if (columnId !== task.columnId) {
      const ids = await columnTaskIds(tx, columnId);
      await tx
        .update(tasks)
        .set({ columnId, position: ids.length })
        .where(eq(tasks.id, taskId));
      await writeTaskOrder(tx, task.columnId, await columnTaskIds(tx, task.columnId));
    }
    const keepIds = subs.flatMap((s) => (s.id ? [s.id] : []));
    await tx
      .delete(subtasks)
      .where(
        keepIds.length
          ? and(eq(subtasks.taskId, taskId), notInArray(subtasks.id, keepIds))
          : eq(subtasks.taskId, taskId),
      );
    for (const [position, s] of subs.entries()) {
      if (s.id) {
        await tx
          .update(subtasks)
          .set({ title: s.title, position })
          .where(and(eq(subtasks.id, s.id), eq(subtasks.taskId, taskId)));
      } else {
        await tx.insert(subtasks).values({ taskId, title: s.title, position });
      }
    }
  });
  refresh();
  return { ok: true };
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!id.safeParse(taskId).success) return fail("Task not found");
  const task = await ownedTask(user.id, taskId);
  if (!task) return fail("Task not found");
  await db.transaction(async (tx) => {
    await tx.delete(tasks).where(eq(tasks.id, taskId));
    await writeTaskOrder(tx, task.columnId, await columnTaskIds(tx, task.columnId));
  });
  refresh();
  return { ok: true };
}

/** Drag-and-drop move. Positions are recomputed from the database, so a stale client index can't corrupt ordering. */
export async function moveTask(input: z.input<typeof Move>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = Move.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { cardId, toColumnId, toIndex } = parsed.data;
  const task = await ownedTask(user.id, cardId);
  if (!task) return fail("Task not found");
  const target = await ownedColumn(user.id, toColumnId);
  if (!target || target.boardId !== task.boardId) return fail("Column not found");

  await db.transaction(async (tx) => {
    const targetIds = (await columnTaskIds(tx, toColumnId)).filter((x) => x !== cardId);
    targetIds.splice(Math.min(toIndex, targetIds.length), 0, cardId);
    await writeTaskOrder(tx, toColumnId, targetIds);
    if (task.columnId !== toColumnId) {
      await writeTaskOrder(tx, task.columnId, await columnTaskIds(tx, task.columnId));
    }
  });
  refresh();
  return { ok: true };
}

/** Status select in the task dialog: move the task to the end of another column. */
export async function setTaskColumn(taskId: string, columnId: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!id.safeParse(taskId).success || !id.safeParse(columnId).success) return fail("Task not found");
  const task = await ownedTask(user.id, taskId);
  if (!task) return fail("Task not found");
  if (task.columnId === columnId) return { ok: true };
  const target = await ownedColumn(user.id, columnId);
  if (!target || target.boardId !== task.boardId) return fail("Column not found");
  await db.transaction(async (tx) => {
    const ids = await columnTaskIds(tx, columnId);
    await writeTaskOrder(tx, columnId, [...ids, taskId]);
    await writeTaskOrder(tx, task.columnId, await columnTaskIds(tx, task.columnId));
  });
  refresh();
  return { ok: true };
}

export async function toggleSubtask(subtaskId: string, isCompleted: boolean): Promise<ActionResult> {
  const user = await requireUser();
  if (!id.safeParse(subtaskId).success) return fail("Subtask not found");
  const owned = await db
    .select({ id: subtasks.id })
    .from(subtasks)
    .innerJoin(tasks, eq(tasks.id, subtasks.taskId))
    .innerJoin(columns, eq(columns.id, tasks.columnId))
    .innerJoin(boards, eq(boards.id, columns.boardId))
    .where(and(eq(subtasks.id, subtaskId), eq(boards.userId, user.id)))
    .limit(1);
  if (!owned.length) return fail("Subtask not found");
  await db.update(subtasks).set({ isCompleted }).where(eq(subtasks.id, subtaskId));
  refresh();
  return { ok: true };
}

