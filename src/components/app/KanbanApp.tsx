"use client";

import { logout } from "@netlify/identity";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import {
  RudiAppShell,
  RudiButton,
  RudiDialog,
  RudiIcon,
  RudiIconButton,
  RudiMenu,
  RudiMenuItem,
  RudiMenuTrigger,
  RudiTopBar,
  rudiToast,
} from "rudiment-ui";
import { deleteBoard, deleteTask, moveTask, setTaskColumn, toggleSubtask } from "@/app/actions/kanban";
import { applyMove, moveToColumnEnd } from "@/lib/kanban";
import { usePreference } from "@/lib/preferences";
import type { ActionResult, BoardDetail, BoardSummary, CardMove, Column } from "@/lib/types";
import { Board } from "./Board";
import { BoardNav } from "./BoardNav";
import { Logo, LogoMark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { BoardFormDialog } from "./dialogs/BoardFormDialog";
import { ConfirmDeleteDialog } from "./dialogs/ConfirmDeleteDialog";
import { TaskFormDialog } from "./dialogs/TaskFormDialog";
import { ViewTaskDialog } from "./dialogs/ViewTaskDialog";

type DialogState =
  | { kind: "viewTask"; taskId: string }
  | { kind: "addTask" }
  | { kind: "editTask"; taskId: string }
  | { kind: "deleteTask"; taskId: string }
  | { kind: "addBoard" }
  | { kind: "editBoard" }
  | { kind: "deleteBoard" }
  | { kind: "switchBoard" }
  | null;

type Optimistic =
  | { type: "move"; move: CardMove }
  | { type: "column"; taskId: string; columnId: string }
  | { type: "subtask"; subtaskId: string; isCompleted: boolean };

function reduce(columns: Column[], a: Optimistic): Column[] {
  switch (a.type) {
    case "move":
      return applyMove(columns, a.move);
    case "column":
      return moveToColumnEnd(columns, a.taskId, a.columnId);
    case "subtask":
      return columns.map((c) => ({
        ...c,
        tasks: c.tasks.map((t) => ({
          ...t,
          subtasks: t.subtasks.map((s) => (s.id === a.subtaskId ? { ...s, isCompleted: a.isCompleted } : s)),
        })),
      }));
  }
}

type Props = { boards: BoardSummary[]; board: BoardDetail | null };

export function KanbanApp({ boards, board }: Props) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [sidebar, setSidebar] = usePreference<"shown" | "hidden">("kb-sidebar", "shown");
  const sidebarHidden = sidebar === "hidden";
  const setHidden = (hidden: boolean) => setSidebar(hidden ? "hidden" : "shown");
  const [columns, applyOptimistic] = useOptimistic(board?.columns ?? [], reduce);
  const [, startTransition] = useTransition();
  const close = () => setDialog(null);

  /** Applies an optimistic change, runs the action, and reports failures (the server state then wins). */
  const mutate = (change: Optimistic, action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      applyOptimistic(change);
      const res = await action();
      if (!res.ok) rudiToast.error(res.error);
    });

  const findTask = (id: string) => columns.flatMap((c) => c.tasks).find((t) => t.id === id);

  const signOut = async () => {
    try {
      await logout();
    } finally {
      // Full navigation so the server stops seeing the cleared nf_jwt cookie immediately.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }
  };

  const boardMenu = (
    <RudiMenuTrigger>
      <RudiIconButton aria-label="Board options" variant="ghost" isDisabled={!board}>
        <RudiIcon icon="lucide:ellipsis-vertical" />
      </RudiIconButton>
      <RudiMenu
        aria-label="Board options"
        onAction={(key) => setDialog({ kind: key === "edit" ? "editBoard" : "deleteBoard" })}
      >
        <RudiMenuItem id="edit" label="Edit Board" />
        <RudiMenuItem id="delete" label="Delete Board" isDestructive />
      </RudiMenu>
    </RudiMenuTrigger>
  );

  const title = board?.name ?? "No boards";
  const canAddTask = Boolean(board && columns.length);

  return (
    <RudiAppShell className="kb-shell" data-sidebar={sidebarHidden ? "hidden" : "shown"}>
      <RudiAppShell.Sidebar aria-label="Boards and settings">
        <div className="flex h-[81px] desktop:h-[97px] shrink-0 items-center px-6 desktop:px-8">
          <Logo />
        </div>
        <div className="pt-4 desktop:pt-8">
          <BoardNav boards={boards} activeId={board?.id ?? null} onCreate={() => setDialog({ kind: "addBoard" })} />
        </div>
        <div className="mt-auto flex flex-col gap-2 pb-8">
          <ThemeToggle />
          <div className="flex flex-col pt-2">
            <button type="button" className="kb-sidebar-link" onClick={() => setHidden(true)}>
              <RudiIcon icon="lucide:eye-off" size={18} />
              Hide Sidebar
            </button>
            <button type="button" className="kb-sidebar-link" onClick={signOut}>
              <RudiIcon icon="lucide:log-out" size={18} />
              Log Out
            </button>
          </div>
        </div>
      </RudiAppShell.Sidebar>

      <RudiAppShell.Content>
        <RudiTopBar
          className="kb-header"
          start={
            <div className="flex min-w-0 items-center gap-4">
              {/* Mobile: logo mark + board-switcher trigger (#6 in docs/custom-ui.md) */}
              <span className="tablet:hidden">
                <LogoMark />
              </span>
              <button
                type="button"
                className="kb-switcher-trigger"
                aria-haspopup="dialog"
                onClick={() => setDialog({ kind: "switchBoard" })}
              >
                <span className="truncate">{title}</span>
                <RudiIcon icon={dialog?.kind === "switchBoard" ? "lucide:chevron-up" : "lucide:chevron-down"} size={14} />
              </button>
              {sidebarHidden ? (
                <span className="kb-header-logo hidden tablet:flex">
                  <Logo />
                </span>
              ) : null}
              <h1 className="hidden truncate tablet:block text-xl desktop:text-2xl font-bold">{title}</h1>
            </div>
          }
          end={
            <div className="flex items-center gap-2 tablet:gap-4">
              <RudiButton
                className="kb-add-task"
                size="lg"
                isDisabled={!canAddTask}
                onPress={() => setDialog({ kind: "addTask" })}
                aria-label="Add New Task"
              >
                <span aria-hidden="true">+</span>
                <span className="hidden tablet:inline"> Add New Task</span>
              </RudiButton>
              {boardMenu}
            </div>
          }
        />
        <RudiAppShell.Main maxWidth="none">
          {board ? (
            <Board
              columns={columns}
              onOpenTask={(taskId) => setDialog({ kind: "viewTask", taskId })}
              onAddColumn={() => setDialog({ kind: "editBoard" })}
              onMove={(move) => mutate({ type: "move", move }, () => moveTask(move))}
            />
          ) : (
            <div className="grid h-full place-items-center text-center">
              <div className="flex flex-col items-center gap-6">
                <p className="text-lg font-bold text-subtle">You don’t have any boards yet.</p>
                <RudiButton size="lg" onPress={() => setDialog({ kind: "addBoard" })}>
                  + Create New Board
                </RudiButton>
              </div>
            </div>
          )}
        </RudiAppShell.Main>
      </RudiAppShell.Content>

      {sidebarHidden ? (
        <button type="button" className="kb-show-sidebar" aria-label="Show sidebar" onClick={() => setHidden(false)}>
          <RudiIcon icon="lucide:eye" size={18} />
        </button>
      ) : null}

      {renderDialog()}
    </RudiAppShell>
  );

  function renderDialog() {
    if (!dialog) return null;
    switch (dialog.kind) {
      case "viewTask": {
        const task = findTask(dialog.taskId);
        if (!task) return null;
        return (
          <ViewTaskDialog
            task={task}
            columns={columns}
            onClose={close}
            onToggleSubtask={(subtaskId, isCompleted) =>
              mutate({ type: "subtask", subtaskId, isCompleted }, () => toggleSubtask(subtaskId, isCompleted))
            }
            onChangeColumn={(columnId) =>
              mutate({ type: "column", taskId: task.id, columnId }, () => setTaskColumn(task.id, columnId))
            }
            onEdit={() => setDialog({ kind: "editTask", taskId: task.id })}
            onDelete={() => setDialog({ kind: "deleteTask", taskId: task.id })}
          />
        );
      }
      case "addTask":
        return <TaskFormDialog columns={columns} onClose={close} />;
      case "editTask": {
        const task = findTask(dialog.taskId);
        return task ? <TaskFormDialog columns={columns} task={task} onClose={close} /> : null;
      }
      case "deleteTask": {
        const task = findTask(dialog.taskId);
        if (!task) return null;
        return (
          <ConfirmDeleteDialog
            title="Delete this task?"
            message={`Are you sure you want to delete the ‘${task.title}’ task and its subtasks? This action cannot be reversed.`}
            onClose={close}
            onConfirm={async () => {
              const res = await deleteTask(task.id);
              if (!res.ok) return void rudiToast.error(res.error);
              close();
            }}
          />
        );
      }
      case "addBoard":
        return <BoardFormDialog onClose={close} />;
      case "editBoard":
        return board ? <BoardFormDialog board={{ ...board, columns }} onClose={close} /> : null;
      case "deleteBoard":
        if (!board) return null;
        return (
          <ConfirmDeleteDialog
            title="Delete this board?"
            message={`Are you sure you want to delete the ‘${board.name}’ board? This action will remove all columns and tasks and cannot be reversed.`}
            onClose={close}
            onConfirm={async () => {
              const res = await deleteBoard(board.id);
              if (!res.ok) return void rudiToast.error(res.error);
              close();
              router.push("/");
            }}
          />
        );
      case "switchBoard":
        return (
          <RudiDialog isOpen onClose={close} title="Boards" className="kb-dialog kb-switcher">
            <div>
              <BoardNav
                boards={boards}
                activeId={board?.id ?? null}
                onCreate={() => setDialog({ kind: "addBoard" })}
                onNavigate={close}
              />
            </div>
            <ThemeToggle />
            <RudiButton variant="ghost" onPress={signOut}>
              Log Out
            </RudiButton>
          </RudiDialog>
        );
    }
  }
}
