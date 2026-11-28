import { handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { buildToday } from "@/server/services/today";

export const dynamic = "force-dynamic";
export const GET = handle(async () => json(await buildToday(getRepositories())));
