import { snippetSchema } from "@/server/schemas";
import { body, handle, json } from "@/server/http";
import { getRepositories } from "@/server/repositories";

export const dynamic = "force-dynamic";

export const GET = handle(async () => json(await getRepositories().snippets.list()));
export const POST = handle(async (req: Request) => json(await getRepositories().snippets.create(await body(req, snippetSchema)), { status: 201 }));
