"use client";

import { useTransition } from "react";
import { RudiButton, RudiDialog } from "rudiment-ui";

type Props = {
  title: string;
  message: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

export function ConfirmDeleteDialog({ title, message, onConfirm, onClose }: Props) {
  const [pending, startTransition] = useTransition();
  return (
    <RudiDialog isOpen onClose={onClose} title={title} className="kb-dialog kb-dialog--danger">
      <p className="text-[13px] leading-[23px] text-subtle">{message}</p>
      <RudiDialog.Footer>
        <RudiButton variant="destructive" isLoading={pending} onPress={() => startTransition(onConfirm)}>
          Delete
        </RudiButton>
        <RudiButton variant="secondary" onPress={onClose}>
          Cancel
        </RudiButton>
      </RudiDialog.Footer>
    </RudiDialog>
  );
}
