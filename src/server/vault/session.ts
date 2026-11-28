import { randomBytes } from "node:crypto";

export const VAULT_COOKIE = "wh_vault";
export const IDLE_MS = 10 * 60 * 1000;

interface Session { key: Buffer; last: number }
const g = globalThis as unknown as { __workhubVault?: Map<string, Session> };
const sessions = (g.__workhubVault ??= new Map<string, Session>());

/** A chave derivada vive só na memória do servidor, ligada a um token de cookie httpOnly. */
export function openSession(key: Buffer): string {
  const token = randomBytes(24).toString("base64url");
  sessions.set(token, { key, last: Date.now() });
  return token;
}

export function getKey(token: string | undefined, now = Date.now()): Buffer | null {
  if (!token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  if (now - s.last > IDLE_MS) {
    s.key.fill(0);
    sessions.delete(token);
    return null;
  }
  s.last = now;
  return s.key;
}

export function idleLeftMs(token: string | undefined, now = Date.now()): number {
  const s = token ? sessions.get(token) : undefined;
  return s ? Math.max(0, IDLE_MS - (now - s.last)) : 0;
}

export function closeSession(token: string | undefined) {
  if (!token) return;
  sessions.get(token)?.key.fill(0);
  sessions.delete(token);
}
