import { z } from "zod";
import { isISODate } from "@/lib/dates";
import { normalizePeople, PEOPLE_MAX, PERSON_NAME_MAX } from "@/lib/people";

export const dueSchema = z.string().refine(isISODate, "use AAAA-MM-DD").nullable();

export const snippetSchema = z.object({
  kind: z.enum(["snippet", "command"]),
  title: z.string().trim().min(1).max(120),
  lang: z.string().trim().min(1).max(30).default("text"),
  code: z.string().min(1).max(50_000),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
});

export const vaultCreateSchema = z.object({
  type: z.enum(["senha", "token", "ssh", "nota"]),
  name: z.string().trim().min(1).max(120),
  username: z.string().trim().max(200).default(""),
  secret: z.string().min(1).max(20_000),
  expires: dueSchema.default(null),
});

/** Pessoas da atividade (PROP-02): nomes de 1 a 60 caracteres; o limite de 10 conta depois de tirar os repetidos (decisão 0010). */
export const peopleSchema = z.array(z.string().trim().min(1).max(PERSON_NAME_MAX))
  .transform(normalizePeople)
  .pipe(z.array(z.string()).max(PEOPLE_MAX));
