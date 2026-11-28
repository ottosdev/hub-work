import { z } from "zod";
import { isHex, isPreset } from "@/lib/colors";
import { body, handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";

const schema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  color: z.string().refine((c) => isPreset(c) || isHex(c), "cor inválida").optional(),
});

export const PATCH = handle(async (req: Request, { params }: Ctx<{ id: string }>) => {
  const { id } = await params;
  const col = await getRepositories().boards.updateColumn(id, await body(req, schema));
  if (!col) throw notFound("Coluna");
  return json(col);
});
