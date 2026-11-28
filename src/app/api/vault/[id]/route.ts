import { z } from "zod";
import { body, handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { requireKey } from "@/server/vault/service";

export const PATCH = handle(async (req: Request, { params }: Ctx<{ id: string }>) => {
  await requireKey();
  const { favorite } = await body(req, z.object({ favorite: z.boolean() }));
  const item = await getRepositories().vault.setFavorite((await params).id, favorite);
  if (!item) throw notFound("Item");
  return json(item);
});
export const DELETE = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  await requireKey();
  if (!(await getRepositories().vault.delete((await params).id))) throw notFound("Item");
  return json({ ok: true });
});
