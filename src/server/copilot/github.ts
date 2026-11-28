import { HttpError } from "../http";
import { addDays, todayISO, weekdayName } from "@/lib/dates";
import type { CopilotCard } from "@/lib/types";
import type { CopilotProvider, CopilotResult, CopilotTools } from "./provider";

const ENDPOINT = "https://models.github.ai/inference/chat/completions";

interface ToolCall { id: string; function: { name: string; arguments: string } }
interface ChatMessage { role: "system" | "user" | "assistant" | "tool"; content: string | null; tool_calls?: ToolCall[]; tool_call_id?: string }
interface ChatResponse { choices: { message: { content: string | null; tool_calls?: ToolCall[] } }[]; usage?: { prompt_tokens: number; completion_tokens: number } }

const TOOLS = [
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Cria uma atividade (tarefa) no quadro indicado.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Título curto, começando com verbo." },
          due: { type: ["string", "null"], description: "Prazo AAAA-MM-DD ou null se não houver." },
          board_key: { type: ["string", "null"], description: "Chave do quadro (ex.: API, WEB, OPS) ou null." },
          priority: { type: ["integer", "null"], description: "1 baixa, 2 média, 3 alta." },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: { name: "read_summary", description: "Lê o resumo do dia: atrasadas, hoje, próximos 7 dias e tokens vencendo.", parameters: { type: "object", properties: {} } },
  },
];

export class GitHubModelsProvider implements CopilotProvider {
  readonly model: string;
  constructor(private token = process.env.GITHUB_TOKEN, model = process.env.COPILOT_MODEL) {
    if (!this.token) throw new Error("GITHUB_TOKEN não configurado (.env)");
    this.model = model || "openai/gpt-4o-mini";
  }

  private async chat(messages: ChatMessage[], withTools: boolean): Promise<ChatResponse> {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json", Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: JSON.stringify({ model: this.model, messages, temperature: 0.2, ...(withTools ? { tools: TOOLS, tool_choice: "auto" } : {}) }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const hint = res.status === 401 || res.status === 403 ? " Verifique o token e a permissão models:read." : res.status === 429 ? " Limite de uso atingido." : "";
      throw new HttpError(502, `GitHub Models respondeu ${res.status}.${hint}`, "PROVIDER_ERROR");
    }
    const text = await res.text();
    try {
      return JSON.parse(text) as ChatResponse;
    } catch {
      throw new HttpError(502, `GitHub Models devolveu uma resposta inesperada (“${text.slice(0, 40).trim()}”)`, "PROVIDER_BAD_RESPONSE");
    }
  }

  async respond(message: string, tools: CopilotTools): Promise<CopilotResult> {
    const today = todayISO();
    const system = `Você é o Copilot do Work Hub, um hub de trabalho pessoal. Responda em português do Brasil, em tom direto, sem emoji e sem exclamação. Hoje é ${weekdayName(today)}, ${today} (amanhã: ${addDays(today, 1)}). Use create_task para criar atividades e read_summary para resumir o dia. Não invente tarefas.`;
    const messages: ChatMessage[] = [{ role: "system", content: system }, { role: "user", content: message }];
    let tokensIn = 0, tokensOut = 0;
    const count = (r: ChatResponse) => { tokensIn += r.usage?.prompt_tokens ?? 0; tokensOut += r.usage?.completion_tokens ?? 0; };

    const first = await this.chat(messages, true);
    count(first);
    const msg = first.choices[0]?.message;
    if (!msg?.tool_calls?.length) return { reply: msg?.content?.trim() || "Não entendi o pedido.", usage: { tokensIn, tokensOut } };

    messages.push({ role: "assistant", content: msg.content, tool_calls: msg.tool_calls });
    let card: CopilotCard | undefined;
    for (const call of msg.tool_calls) {
      let out: string;
      try {
        const args = JSON.parse(call.function.arguments || "{}") as { title?: string; due?: string | null; board_key?: string | null; priority?: number | null };
        if (call.function.name === "create_task" && args.title) {
          const due = args.due && /^\d{4}-\d{2}-\d{2}$/.test(args.due) ? args.due : null;
          card = await tools.createTask({ title: args.title.slice(0, 200), due, boardKey: args.board_key?.toUpperCase() || undefined, priority: args.priority ?? undefined });
          out = `Criada ${card.key}: ${card.title}`;
        } else if (call.function.name === "read_summary") out = await tools.readSummary();
        else out = "Ferramenta desconhecida ou argumentos inválidos.";
      } catch (e) {
        out = `Erro: ${e instanceof Error ? e.message : "falha"}`;
      }
      messages.push({ role: "tool", tool_call_id: call.id, content: out });
    }
    const second = await this.chat(messages, false);
    count(second);
    return { reply: second.choices[0]?.message.content?.trim() || (card ? `Criei a atividade ${card.key}.` : "Pronto."), card, usage: { tokensIn, tokensOut } };
  }
}
