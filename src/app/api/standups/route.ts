import { z } from "zod";
import { isISODate } from "@/lib/dates";
import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const dynamic = "force-dynamic";

const schema = z.object({
  date: z.string().refine(isISODate, "use AAAA-MM-DD"),
  yesterday: z.string().max(5000),
  today: z.string().max(5000),
  blockers: z.string().max(5000),
});

export const GET = handle(async () => json(await getRepositories().standups.list()));
export const PUT = handle(async (req: Request) => json(await getRepositories().standups.upsert(await body(req, schema))));
