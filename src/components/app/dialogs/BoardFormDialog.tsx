"use client";

import { useState, useTransition } from "react";
import { RudiButton, RudiDialog, RudiForm, RudiInput, rudiToast } from "rudiment-ui";
import { useRouter } from "next/navigation";
import { createBoard, updateBoard } from "@/app/actions/kanban";
import type { BoardDetail } from "@/lib/types";
import { EditableList, newRow, type ListRow } from "./EditableList";

type Props = { board?: BoardDetail; onClose: () => void };

/** Add Board (no `board`) or Edit Board. */
export function BoardFormDialog({ board, onClose }: Props) {
  const router = useRouter();
  const isEdit = Boolean(board);
  const [name, setName] = useState(board?.name ?? "");
  const [cols, setCols] = useState<ListRow[]>(() =>
    board ? board.columns.map((c) => newRow(c.name, c.id)) : [newRow("Todo"), newRow("Doing")],
  );
  const [showErrors, setShowErrors] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    if (!name.trim() || cols.some((c) => !c.value.trim())) {
      setShowErrors(true);
      return;
    }
    const input = { name, columns: cols.map((c) => ({ id: c.id, name: c.value })) };
    startTransition(async () => {
      if (board) {
        const res = await updateBoard(board.id, input);
        if (!res.ok) return void rudiToast.error(res.error);
        onClose();
      } else {
        const res = await createBoard(input);
        if (!res.ok) return void rudiToast.error(res.error);
        onClose();
        router.push(`/board/${res.boardId}`);
      }
    });
  };

  return (
    <RudiDialog isOpen onClose={onClose} title={isEdit ? "Edit Board" : "Add New Board"} className="kb-dialog">
      <RudiForm onSubmit={submit} className="flex flex-col gap-6">
        <RudiInput
          label="Board Name"
          value={name}
          onChange={setName}
          placeholder="e.g. Web Design"
          errorMessage={showErrors && !name.trim() ? "Can't be empty" : undefined}
          autoFocus
        />
        <EditableList
          legend="Board Columns"
          itemLabel={(i) => `Column ${i + 1}`}
          addLabel="+ Add New Column"
          rows={cols}
          onChange={setCols}
          placeholders={["e.g. Todo", "e.g. Doing", "e.g. Done"]}
          showErrors={showErrors}
        />
        <RudiButton type="submit" isLoading={pending}>
          {isEdit ? "Save Changes" : "Create New Board"}
        </RudiButton>
      </RudiForm>
    </RudiDialog>
  );
}
