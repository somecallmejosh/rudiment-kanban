import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppSkeleton } from "@/components/app/AppSkeleton";
import { KanbanApp } from "@/components/app/KanbanApp";
import { requireUser } from "@/lib/auth";
import { ensureSeeded, getBoards } from "@/lib/data/boards";

export default function Home() {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <FirstBoard />
    </Suspense>
  );
}

/** Seeds sample boards on first visit, then opens the first board (or the no-boards state). */
async function FirstBoard() {
  const user = await requireUser();
  await ensureSeeded(user.id);
  const boards = await getBoards(user.id);
  if (boards.length) redirect(`/board/${boards[0].id}`);
  return <KanbanApp boards={[]} board={null} />;
}
