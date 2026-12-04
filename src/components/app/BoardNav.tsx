"use client";

import { RudiNavItem } from "rudiment-ui";
import type { BoardSummary } from "@/lib/types";

type Props = {
  boards: BoardSummary[];
  activeId: string | null;
  onCreate: () => void;
  onNavigate?: () => void;
};

/** "ALL BOARDS (n)" list shared by the sidebar and the mobile board switcher. */
export function BoardNav({ boards, activeId, onCreate, onNavigate }: Props) {
  return (
    <nav aria-label="Boards" className="kb-board-list flex flex-col">
      <h2 className="px-6 pb-5 text-xs font-bold uppercase leading-[15px] tracking-[2.4px] text-subtle">
        All boards ({boards.length})
      </h2>
      <ul className="flex flex-col">
        {boards.map((b) => (
          <li key={b.id}>
            <RudiNavItem
              label={b.name}
              icon="lucide:panels-top-left"
              href={`/board/${b.id}`}
              isActive={b.id === activeId}
              onPress={onNavigate}
            />
          </li>
        ))}
        <li>
          <RudiNavItem
            label="+ Create New Board"
            icon="lucide:panels-top-left"
            onPress={onCreate}
            className="kb-create-board"
          />
        </li>
      </ul>
    </nav>
  );
}
