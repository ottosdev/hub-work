import { cookies } from "next/headers";
import { z } from "zod";
import type { VaultStatus } from "@/lib/types";
import { HttpError } from "../http";
import type { Repositories } from "../repositories";
import { checkVerifier, decrypt, deriveKey, encrypt, KDF_PARAMS, makeSalt, makeVerifier } from "./crypto";
import { closeSession, getKey, idleLeftMs, openSession, VAULT_COOKIE, IDLE_MS } from "./session";

export const unlockSchema = z.object({ password: z.string().min(1).max(200) });

export async function currentToken(): Promise<string | undefined> {
  return (await cookies()).get(VAULT_COOKIE)?.value;
}

export async function requireKey(): Promise<Buffer> {
  const key = getKey(await currentToken());
  if (!key) throw new HttpError(423, "Cofre bloqueado", "VAULT_LOCKED");
  return key;
}

async function setCookie(token: string) {
  (await cookies()).set(VAULT_COOKIE, token, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/api/vault",
    maxAge: Math.floor(IDLE_MS / 1000),
  });
}

export async function status(repos: Repositories): Promise<VaultStatus> {
  const token = await currentToken();
  // `status` não renova a sessão: só chamadas que usam a chave contam como atividade
  const idleMs = idleLeftMs(token);
  return { initialized: !!(await repos.vault.getMeta()), unlocked: idleMs > 0, idleMs };
}

/** Primeiro uso: a senha informada vira a senha mestra (só salt + verificador são gravados). */
export async function unlock(repos: Repositories, password: string): Promise<VaultStatus> {
  let meta = await repos.vault.getMeta();
  if (!meta) {
    const salt = makeSalt();
    const key = await deriveKey(password, salt);
    meta = { salt, kdfParams: KDF_PARAMS, verifier: makeVerifier(key) };
    await repos.vault.setMeta(meta);
  }
  const key = await deriveKey(password, meta.salt, meta.kdfParams);
  if (!checkVerifier(key, meta.verifier)) throw new HttpError(401, "Senha mestra incorreta", "BAD_PASSWORD");
  closeSession(await currentToken());
  await setCookie(openSession(key));
  return { initialized: true, unlocked: true, idleMs: IDLE_MS };
}

export async function lock() {
  closeSession(await currentToken());
  (await cookies()).delete({ name: VAULT_COOKIE, path: "/api/vault" });
}

export async function createItem(repos: Repositories, input: z.infer<typeof import("../schemas").vaultCreateSchema>) {
  const key = await requireKey();
  const { secret, ...rest } = input;
  return repos.vault.create({ ...rest, ...encrypt(key, secret) });
}

export async function reveal(repos: Repositories, id: string): Promise<string | null> {
  const key = await requireKey();
  const row = await repos.vault.getSecret(id);
  return row ? decrypt(key, row) : null;
}
