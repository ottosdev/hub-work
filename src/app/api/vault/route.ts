import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { vaultCreateSchema } from "@/server/schemas";
import { createItem, requireKey } from "@/server/vault/service";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  await requireKey();
  return json(await getRepositories().vault.list());
});
export const POST = handle(async (req: Request) => json(await createItem(getRepositories(), await body(req, vaultCreateSchema)), { status: 201 }));
