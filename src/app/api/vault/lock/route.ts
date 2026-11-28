import { handle, json } from "@/server/http";
import { lock } from "@/server/vault/service";

export const POST = handle(async () => {
  await lock();
  return json({ initialized: true, unlocked: false, idleMs: 0 });
});
