import { NextResponse } from "next/server";
import { z, ZodError, type ZodType } from "zod";

z.config(z.locales.pt()); // mensagens de validação em português

export class HttpError extends Error {
  constructor(public status: number, message: string, public code: string) {
    super(message);
  }
}
export const notFound = (what = "Recurso") => new HttpError(404, `${what} não encontrado`, "NOT_FOUND");

export const json = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);

/** Envolve um handler: Zod → 400, HttpError → status, resto → 500; sempre `{error, code}`. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof ZodError) {
        const msg = e.issues.map((i) => `${i.path.join(".") || "corpo"}: ${i.message}`).join("; ");
        return NextResponse.json({ error: msg, code: "VALIDATION" }, { status: 400 });
      }
      if (e instanceof HttpError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Erro interno", code: "INTERNAL" }, { status: 500 });
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown = {};
  try {
    raw = await req.json();
  } catch {
    throw new HttpError(400, "JSON inválido", "BAD_JSON");
  }
  return schema.parse(raw);
}
export type Ctx<P extends Record<string, string>> = { params: Promise<P> };
