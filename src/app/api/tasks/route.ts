import { z } from "zod";
import { dueSchema, peopleSchema } from "@/server/schemas";
import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  boardId: z.string().min(1),
  columnId: z.string().min(1).optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional(),
  priority: z.number().int().min(1).max(3).optional(),
  isBug: z.boolean().optional(),
  due: dueSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).optional(),
  people: peopleSchema.optional(),
  checklist: z.array(z.object({ text: z.string().trim().min(1).max(200), done: z.boolean().optional() })).max(50).optional(),
});

export const GET = handle(async (req: Request) => {
  const boardId = new URL(req.url).searchParams.get("boardId") ?? undefined;
  return json(await getRepositories().tasks.list({ boardId }));
});

export const POST = handle(async (req: Request) => {
  const input = await body(req, createSchema);
  return json(await getRepositories().tasks.create(input), { status: 201 });
});
