import { Suspense } from "react";
import { KanbanView } from "@/features/kanban/KanbanView";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense>
      <KanbanView boardId={id} />
    </Suspense>
  );
}
