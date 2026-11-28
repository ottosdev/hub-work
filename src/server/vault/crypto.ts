import { createCipheriv, createDecipheriv, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KDF = { N: 16384, r: 8, p: 1 };
export const KDF_PARAMS = `scrypt:N=${KDF.N},r=${KDF.r},p=${KDF.p}`;

function parseParams(s: string) {
  const m = /N=(\d+),r=(\d+),p=(\d+)/.exec(s);
  return m ? { N: +m[1], r: +m[2], p: +m[3] } : KDF;
}

export function deriveKey(password: string, saltB64: string, params = KDF_PARAMS): Promise<Buffer> {
  const { N, r, p } = parseParams(params);
  return new Promise((resolve, reject) => {
    scrypt(password, Buffer.from(saltB64, "base64"), 32, { N, r, p, maxmem: 128 * N * r * 2 }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export const makeSalt = () => randomBytes(16).toString("base64");

/** Verificador: HMAC da chave derivada — confirma a senha sem guardá-la. */
export function makeVerifier(key: Buffer): string {
  return createHmac("sha256", key).update("workhub-vault-verifier-v1").digest("base64");
}
export function checkVerifier(key: Buffer, verifier: string): boolean {
  const a = Buffer.from(makeVerifier(key));
  const b = Buffer.from(verifier);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function encrypt(key: Buffer, plaintext: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(plaintext, "utf8"), c.final()]);
  return { ciphertext: ct.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64") };
}

export function decrypt(key: Buffer, s: { ciphertext: string; iv: string; tag: string }): string {
  const d = createDecipheriv("aes-256-gcm", key, Buffer.from(s.iv, "base64"));
  d.setAuthTag(Buffer.from(s.tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(s.ciphertext, "base64")), d.final()]).toString("utf8");
}
