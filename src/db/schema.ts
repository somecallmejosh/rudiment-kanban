import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Every board belongs to one Netlify Identity user (`userId` = Identity `sub`).
 * Columns, tasks and subtasks inherit ownership through their board, so every
 * query that touches them must join back to `boards.userId`.
 */
export const boards = pgTable(
  "boards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("boards_user_id_idx").on(t.userId)],
);

export const columns = pgTable(
  "columns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boardId: uuid("board_id")
      .notNull()
      .references(() => boards.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("columns_board_id_idx").on(t.boardId)],
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    columnId: uuid("column_id")
      .notNull()
      .references(() => columns.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("tasks_column_id_idx").on(t.columnId)],
);

export const subtasks = pgTable(
  "subtasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    taskId: uuid("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    isCompleted: boolean("is_completed").notNull().default(false),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("subtasks_task_id_idx").on(t.taskId)],
);

/** One row per user once their sample boards have been seeded, so deleting every board never re-seeds. */
export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id").primaryKey(),
  seededAt: timestamp("seeded_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
