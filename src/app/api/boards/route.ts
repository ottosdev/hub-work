import { getRepositories } from "@/server/repositories";
import { z } from "zod";
import { isHex, isPreset } from "@/lib/colors";
import { body, handle, HttpError, json } from "@/server/http";
import { loadTasksWithBoard, summarizeBoards } from "@/server/services/today";
import { todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const repos = getRepositories();
  const { boards, tasks } = await loadTasksWithBoard(repos);
  const sums = summarizeBoards(boards, tasks, todayISO());
  return json(boards.map((b) => ({ ...b, open: sums.find((s) => s.id === b.id)!.open })));
});

const createSchema = z.object({
  name: z.string().trim().min(1).max(40),
  key: z.string().trim().toUpperCase().regex(/^[A-Z]{2,5}$/, "use de 2 a 5 letras"),
  color: z.string().refine((c) => isPreset(c) || isHex(c), "cor inválida"),
});

export const POST = handle(async (req: Request) => {
  const input = await body(req, createSchema);
  const repos = getRepositories();
  if ((await repos.boards.list()).some((b) => b.key === input.key)) throw new HttpError(409, `A chave ${input.key} já existe`, "KEY_TAKEN");
  return json(await repos.boards.create(input), { status: 201 });
});
