import { handle, json, notFound, type Ctx } from "@/server/http";
import { getRepositories } from "@/server/repositories";
import { reveal } from "@/server/vault/service";

export const dynamic = "force-dynamic";
export const POST = handle(async (_req: Request, { params }: Ctx<{ id: string }>) => {
  const secret = await reveal(getRepositories(), (await params).id);
  if (secret === null) throw notFound("Item");
  return json({ secret }, { headers: { "Cache-Control": "no-store" } });
});
