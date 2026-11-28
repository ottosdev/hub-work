import { handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const POST = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  const t = await getRepositories().tasks.toggleDone((await params).id);
  if (!t) throw notFound("Tarefa");
  return json(t);
});
