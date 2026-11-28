import { z } from "zod";
import { getProvider, runCopilot } from "@/server/copilot";
import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const repos = getRepositories();
  return json({ messages: await repos.copilot.listMessages(), usage: await repos.copilot.getUsage(), model: getProvider().model });
});
export const POST = handle(async (req: Request) => {
  const { message } = await body(req, z.object({ message: z.string().trim().min(1).max(2000) }));
  return json(await runCopilot(getRepositories(), message));
});
