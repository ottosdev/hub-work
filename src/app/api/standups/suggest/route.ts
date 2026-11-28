import { handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { suggestStandup } from "@/server/services/standup";

export const dynamic = "force-dynamic";
export const GET = handle(async () => json(await suggestStandup(getRepositories())));
