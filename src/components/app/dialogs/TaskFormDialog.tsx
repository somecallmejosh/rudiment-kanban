"use client";

import { useState, useTransition } from "react";
import { RudiButton, RudiDialog, RudiForm, RudiInput, RudiOption, RudiSelect, RudiTextarea, rudiToast } from "rudiment-ui";
import { createTask, updateTask } from "@/app/actions/kanban";
import type { Column, Task } from "@/lib/types";
import { EditableList, newRow, type ListRow } from "./EditableList";

type Props = { columns: Column[]; task?: Task; onClose: () => void };

/** Add New Task (no `task`) or Edit Task. */
export function TaskFormDialog({ columns, task, onClose }: Props) {
  const isEdit = Boolean(task);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [subs, setSubs] = useState<ListRow[]>(() =>
    task ? task.subtasks.map((s) => newRow(s.title, s.id)) : [newRow(), newRow()],
  );
  const [columnId, setColumnId] = useState(task?.columnId ?? columns[0]?.id ?? "");
  const [showErrors, setShowErrors] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    if (!title.trim() || subs.some((s) => !s.value.trim())) {
      setShowErrors(true);
      return;
    }
    const input = {
      title,
      description,
      columnId,
      subtasks: subs.map((s) => ({ id: s.id, title: s.value })),
    };
    startTransition(async () => {
      const res = task ? await updateTask(task.id, input) : await createTask(input);
      if (!res.ok) return void rudiToast.error(res.error);
      onClose();
    });
  };

  return (
    <RudiDialog isOpen onClose={onClose} title={isEdit ? "Edit Task" : "Add New Task"} className="kb-dialog">
      <RudiForm onSubmit={submit} className="flex flex-col gap-6">
        <RudiInput
          label="Title"
          value={title}
          onChange={setTitle}
          placeholder="e.g. Take coffee break"
          errorMessage={showErrors && !title.trim() ? "Can't be empty" : undefined}
          autoFocus
        />
        <RudiTextarea
          label="Description"
          value={description}
          onChange={setDescription}
          rows={4}
          resize="none"
          placeholder="e.g. It’s always good to take a break. This 15 minute break will recharge the batteries a little."
        />
        <EditableList
          legend="Subtasks"
          itemLabel={(i) => `Subtask ${i + 1}`}
          addLabel="+ Add New Subtask"
          rows={subs}
          onChange={setSubs}
          placeholders={["e.g. Make coffee", "e.g. Drink coffee & smile"]}
          showErrors={showErrors}
        />
        <RudiSelect
          label="Status"
          items={columns}
          selectedKey={columnId}
          onSelectionChange={(k) => k && setColumnId(String(k))}
        >
          {(c) => <RudiOption key={c.id}>{c.name}</RudiOption>}
        </RudiSelect>
        <RudiButton type="submit" isLoading={pending}>
          {isEdit ? "Save Changes" : "Create Task"}
        </RudiButton>
      </RudiForm>
    </RudiDialog>
  );
}
