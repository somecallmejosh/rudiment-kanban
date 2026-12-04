import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppSkeleton } from "@/components/app/AppSkeleton";
import { KanbanApp } from "@/components/app/KanbanApp";
import { requireUser } from "@/lib/auth";
import { ensureSeeded, getBoard, getBoards } from "@/lib/data/boards";

export default function BoardPage({ params }: PageProps<"/board/[boardId]">) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <BoardScreen params={params} />
    </Suspense>
  );
}

async function BoardScreen({ params }: { params: PageProps<"/board/[boardId]">["params"] }) {
  const { boardId } = await params;
  const user = await requireUser();
  await ensureSeeded(user.id);
  const [boards, board] = await Promise.all([getBoards(user.id), getBoard(user.id, boardId)]);
  // Missing and not-owned boards look the same, so ids can't be probed.
  if (!board) notFound();
  return <KanbanApp boards={boards} board={board} />;
}
