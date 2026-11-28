import { todayISO } from "@/lib/dates";
import { handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { loadTasksWithBoard, summarizeBoards } from "@/server/services/today";

export const dynamic = "force-dynamic";
export const GET = handle(async () => {
  const { boards, tasks } = await loadTasksWithBoard(getRepositories());
  return json(summarizeBoards(boards, tasks, todayISO()));
});
