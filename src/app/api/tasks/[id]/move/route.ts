import { z } from "zod";
import { body, handle, HttpError, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";

const schema = z.object({ columnId: z.string().min(1), beforeId: z.string().optional(), afterId: z.string().optional() });

export const PATCH = handle(async (req: Request, { params }: Ctx<{ id: string }>) => {
  const input = await body(req, schema);
  try {
    const t = await getRepositories().tasks.move((await params).id, input);
    if (!t) throw notFound("Tarefa");
    return json(t);
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, e instanceof Error ? e.message : "Movimento inválido", "BAD_MOVE");
  }
});
