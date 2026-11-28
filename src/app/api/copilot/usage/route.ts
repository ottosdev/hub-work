import { handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const dynamic = "force-dynamic";
export const GET = handle(async () => json(await getRepositories().copilot.getUsage()));
export const DELETE = handle(async () => json(await getRepositories().copilot.reset()));
