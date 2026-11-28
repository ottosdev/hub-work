import { body, handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { snippetSchema } from "@/server/schemas";

export const PATCH = handle(async (req: Request, { params }: Ctx<{ id: string }>) => {
  const s = await getRepositories().snippets.update((await params).id, await body(req, snippetSchema.partial()));
  if (!s) throw notFound("Snippet");
  return json(s);
});
export const DELETE = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  if (!(await getRepositories().snippets.delete((await params).id))) throw notFound("Snippet");
  return json({ ok: true });
});
