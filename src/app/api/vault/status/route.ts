import { handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { status } from "@/server/vault/service";

export const dynamic = "force-dynamic";
export const GET = handle(async () => json(await status(getRepositories())));
