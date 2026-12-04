"use client";

import {
  RudiCheckbox,
  RudiDialog,
  RudiIcon,
  RudiIconButton,
  RudiMenu,
  RudiMenuItem,
  RudiMenuTrigger,
  RudiOption,
  RudiSelect,
} from "rudiment-ui";
import type { Column, Task } from "@/lib/types";

type Props = {
  task: Task;
  columns: Column[];
  onClose: () => void;
  onToggleSubtask: (subtaskId: string, isCompleted: boolean) => void;
  onChangeColumn: (columnId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function ViewTaskDialog({ task, columns, onClose, onToggleSubtask, onChangeColumn, onEdit, onDelete }: Props) {
  const done = task.subtasks.filter((s) => s.isCompleted).length;
  return (
    <RudiDialog isOpen onClose={onClose} title={task.title} className="kb-dialog kb-dialog--view">
      <div className="kb-dialog-menu">
        <RudiMenuTrigger>
          <RudiIconButton aria-label="Task options" variant="ghost">
            <RudiIcon icon="lucide:ellipsis-vertical" />
          </RudiIconButton>
          <RudiMenu
            aria-label="Task options"
            onAction={(key) => (key === "edit" ? onEdit() : onDelete())}
          >
            <RudiMenuItem id="edit" label="Edit Task" />
            <RudiMenuItem id="delete" label="Delete Task" isDestructive />
          </RudiMenu>
        </RudiMenuTrigger>
      </div>

      {task.description ? (
        <p className="text-[13px] leading-[23px] text-subtle">{task.description}</p>
      ) : null}

      <section aria-labelledby="kb-subtasks-heading" className="flex flex-col gap-2">
        <h3 id="kb-subtasks-heading" className="kb-field-label mb-2">
          Subtasks ({done} of {task.subtasks.length})
        </h3>
        {task.subtasks.map((s) => (
          <div key={s.id} className={`kb-subtask ${s.isCompleted ? "kb-subtask--done" : ""}`}>
            <RudiCheckbox isSelected={s.isCompleted} onChange={(v) => onToggleSubtask(s.id, v)}>
              {s.title}
            </RudiCheckbox>
          </div>
        ))}
      </section>

      <RudiSelect
        label="Current Status"
        items={columns}
        selectedKey={task.columnId}
        onSelectionChange={(k) => k && String(k) !== task.columnId && onChangeColumn(String(k))}
      >
        {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
      </RudiSelect>
    </RudiDialog>
  );
}
