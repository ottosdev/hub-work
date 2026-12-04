import { z } from "zod";
import { body, handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { dueSchema, peopleSchema } from "@/server/schemas";

const patchSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  priority: z.number().int().min(1).max(3).optional(),
  isBug: z.boolean().optional(),
  due: dueSchema.optional(),
  columnId: z.string().min(1).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).optional(),
  people: peopleSchema.optional(),
  checklist: z.array(z.object({ id: z.string().optional(), text: z.string().trim().min(1).max(200), done: z.boolean() })).max(50).optional(),
});

export const GET = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  const t = await getRepositories().tasks.get((await params).id);
  if (!t) throw notFound("Tarefa");
  return json(t);
});
export const PATCH = handle(async (req: Request, { params }: Ctx<{ id: string }>) => {
  const t = await getRepositories().tasks.update((await params).id, await body(req, patchSchema));
  if (!t) throw notFound("Tarefa");
  return json(t);
});
export const DELETE = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  const ok = await getRepositories().tasks.delete((await params).id);
  if (!ok) throw notFound("Tarefa");
  return json({ ok: true });
});
