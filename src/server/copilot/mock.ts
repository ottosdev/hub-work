import { addDays, todayISO } from "@/lib/dates";
import { fold } from "@/lib/text";
import type { CopilotProvider, CopilotResult, CopilotTools } from "./provider";

const CREATE = /\b(cri[ae]r?|nova|novo|adicion[ae]r?|agend[ae]r?|anot[ae]r?)\b/;
const NOUN = /\b(atividade|tarefa|task|card)\b/;
const SUMMARY = /\b(resumo|resumir|ler|leia|o que (tenho|falta|ha)|agenda|pendencias?|como esta)\b/;

export function parseCreate(raw: string, now = new Date()): { title: string; due: string | null; boardKey?: string; priority?: number } | null {
  const f = fold(raw);
  if (!CREATE.test(f) || !NOUN.test(f)) return null;
  // título: depois de ":" ou depois do substantivo (e conectivos como "para/de/sobre")
  let title = raw;
  const colon = raw.indexOf(":");
  if (colon >= 0) title = raw.slice(colon + 1);
  else {
    const m = /^.*?\b(atividade|tarefa|task|card)\b[\s,-]*(?:(?:para|pra|de|sobre|chamad[ao]|com o t[ií]tulo)\s+)?/i.exec(raw);
    if (m) title = raw.slice(m[0].length);
  }
  const today = todayISO(now);
  let due: string | null = null;
  const rules: [RegExp, () => string][] = [
    [/\bamanha\b/, () => addDays(today, 1)],
    [/\bhoje\b/, () => today],
    [/\b(proxima semana|semana que vem|na semana)\b/, () => addDays(today, 7)],
  ];
  const ft = fold(title);
  for (const [re, fn] of rules) if (re.test(ft)) { due = fn(); break; }
  const boardMatch = /\b(api|web|ops)\b/i.exec(title);
  const boardKey = boardMatch?.[1].toUpperCase();
  const priority = /\b(urgente|alta prioridade|prioridade alta|critic[ao])\b/.test(ft) ? 3 : /\b(baixa prioridade|prioridade baixa)\b/.test(ft) ? 1 : undefined;
  const W = (src: string) => new RegExp(`(?<![\\p{L}])(?:${src})(?![\\p{L}])`, "giu");
  title = title
    .replace(W("(?:para|pra|no|na|em|do|da)?\\s*(?:hoje|amanh[ãa]|pr[óo]xima semana|semana que vem)"), "")
    .replace(W("urgente|prioridade (?:alta|baixa)|alta prioridade|baixa prioridade"), "")
    .replace(W("(?:no|na|do|da|em)\\s+(?:quadro\\s+)?(?:api|web|ops)"), "")
    .replace(/\s{2,}/g, " ").replace(/[\s,.-]+$/g, "").trim();
  if (!title) title = "Nova atividade";
  title = title[0].toUpperCase() + title.slice(1);
  return { title, due, boardKey, priority };
}

/** Provider simulado: interpreta intenções por regra, sem rede. */
export class MockProvider implements CopilotProvider {
  readonly model = "gpt-4o-mini";

  async respond(message: string, tools: CopilotTools): Promise<CopilotResult> {
    const create = parseCreate(message);
    if (create) {
      const card = await tools.createTask(create);
      return { reply: `Criei a atividade ${card.key}.`, card };
    }
    if (SUMMARY.test(fold(message))) {
      return { reply: await tools.readSummary() };
    }
    return {
      reply: "Posso criar uma atividade (ex.: “criar atividade: revisar PR do webhook amanhã”) ou ler o resumo do seu dia (“ler resumo”).",
    };
  }
}
