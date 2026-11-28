import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { unlock, unlockSchema } from "@/server/vault/service";

export const POST = handle(async (req: Request) => json(await unlock(getRepositories(), (await body(req, unlockSchema)).password)));
