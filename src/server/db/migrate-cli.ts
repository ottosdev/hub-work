import { createDb } from "./client";
import { migrateDown, migrateToLatest } from "./migrate";

const reset = process.argv.includes("--reset");
(async () => {
  const db = createDb();
  if (reset) {
    await migrateDown(db);
    console.log("✓ schema removido");
  }
  await migrateToLatest(db);
  console.log("✓ migrations aplicadas");
  await db.destroy();
})().catch((e) => { console.error(e); process.exit(1); });
