import type { VaultItem, VaultType } from "@/lib/types";
import type { DB } from "../../db/client";
import type { VaultMeta, VaultRepository, VaultSecretRow } from "../types";
import { bool, int, nowIso, uid } from "./util";

type Row = { id: string; type: string; name: string; username: string; favorite: number; expires: string | null; created_at: string };
const map = (r: Row): VaultItem => ({
  id: r.id, type: r.type as VaultType, name: r.name, username: r.username, favorite: bool(r.favorite), expires: r.expires, createdAt: r.created_at,
});
const COLS = ["id", "type", "name", "username", "favorite", "expires", "created_at"] as const;

export class KyselyVaultRepository implements VaultRepository {
  constructor(private db: DB) {}

  async getMeta(): Promise<VaultMeta | null> {
    const r = await this.db.selectFrom("vault_meta").selectAll().where("id", "=", 1).executeTakeFirst();
    return r ? { salt: r.salt, kdfParams: r.kdf_params, verifier: r.verifier } : null;
  }

  async setMeta(meta: VaultMeta) {
    await this.db.transaction().execute(async (trx) => {
      await trx.deleteFrom("vault_meta").where("id", "=", 1).execute();
      await trx.insertInto("vault_meta").values({ id: 1, salt: meta.salt, kdf_params: meta.kdfParams, verifier: meta.verifier }).execute();
    });
  }

  async list() {
    // nunca seleciona colunas de segredo
    return (await this.db.selectFrom("vault_items").select(COLS).orderBy("name").execute()).map(map);
  }

  async create(input: { type: VaultType; name: string; username: string; expires: string | null; favorite?: boolean } & VaultSecretRow) {
    const id = uid();
    await this.db.insertInto("vault_items").values({
      id, type: input.type, name: input.name, username: input.username,
      secret_ciphertext: input.ciphertext, secret_iv: input.iv, secret_tag: input.tag,
      favorite: int(!!input.favorite), expires: input.expires, created_at: nowIso(),
    }).execute();
    const r = await this.db.selectFrom("vault_items").select(COLS).where("id", "=", id).executeTakeFirstOrThrow();
    return map(r);
  }

  async getSecret(id: string) {
    const r = await this.db.selectFrom("vault_items").select(["secret_ciphertext", "secret_iv", "secret_tag"]).where("id", "=", id).executeTakeFirst();
    return r ? { ciphertext: r.secret_ciphertext, iv: r.secret_iv, tag: r.secret_tag } : null;
  }

  async setFavorite(id: string, favorite: boolean) {
    await this.db.updateTable("vault_items").set({ favorite: int(favorite) }).where("id", "=", id).execute();
    const r = await this.db.selectFrom("vault_items").select(COLS).where("id", "=", id).executeTakeFirst();
    return r ? map(r) : null;
  }

  async delete(id: string) {
    const r = await this.db.deleteFrom("vault_items").where("id", "=", id).executeTakeFirst();
    return Number(r.numDeletedRows) > 0;
  }
}
