"use client";
import { Bot, Maximize2, Minimize2, Minus, RotateCcw, SendHorizonal, X, ArrowUpRight, ListChecks, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Dot } from "@/components/common/Dot";
import { relativeDay, shortDate } from "@/lib/dates";
import { useBoards, useCopilot, useResetCopilot, useSendCopilot } from "@/lib/queries";
import { usd } from "@/lib/text";
import type { CopilotCard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";

interface Msg { id: string; role: "user" | "assistant"; content: string; card?: CopilotCard }

export function CopilotWindow() {
  const { copilotOpen: open, copilotMin: min, copilotWide: wide, setCopilot } = useUi();
  const router = useRouter();
  const { data } = useCopilot();
  const { data: boards } = useBoards();
  const send = useSendCopilot();
  const reset = useResetCopilot();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [seeded, setSeeded] = useState(false);
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (data && !seeded) {
      setMsgs(data.messages.map((m) => ({ id: m.id, role: m.role, content: m.content })));
      setSeeded(true);
    }
  }, [data, seeded]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }); }, [msgs, send.isPending, open, min]);
  useEffect(() => { if (open && !min) input.current?.focus(); }, [open, min]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector('[role="dialog"]') && document.activeElement && scroller.current?.parentElement?.contains(document.activeElement)) setCopilot({ copilotMin: true }); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setCopilot]);

  if (!open) return null;
  const usage = data?.usage;

  async function submit(message: string) {
    const m = message.trim();
    if (!m || send.isPending) return;
    setText("");
    setMsgs((p) => [...p, { id: crypto.randomUUID(), role: "user", content: m }]);
    try {
      const r = await send.mutateAsync(m);
      setMsgs((p) => [...p, { id: crypto.randomUUID(), role: "assistant", content: r.reply, card: r.card }]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no Copilot");
    }
  }
  const boardOf = (id: string) => boards?.find((b) => b.id === id);

  return (
    <section
      role="complementary" aria-label="Copilot"
      className={cn(
        "glass fixed right-4 bottom-4 z-40 flex flex-col overflow-hidden rounded-2xl border border-line-strong shadow-float animate-pop",
        wide ? "h-[min(680px,calc(100svh-32px))] w-[min(560px,calc(100vw-32px))]" : "h-[480px] max-h-[calc(100svh-32px)] w-[min(380px,calc(100vw-32px))]",
        min && "h-auto"
      )}
    >
      <header className="flex h-11 shrink-0 items-center gap-2 px-3">
        <Bot className="size-4 stroke-[1.5] text-ink-2" />
        <h2 className="text-heading">Copilot</h2>
        <span className="rounded-[6px] bg-soft px-1.5 font-mono text-meta-sm text-ink-muted ring-1 ring-line">{data?.model ?? "…"}</span>
        <div className="ml-auto flex items-center">
          <Button variant="ghost" size="icon-xs" aria-label={min ? "Restaurar" : "Minimizar"} onClick={() => setCopilot({ copilotMin: !min })}>{min ? <Maximize2 strokeWidth={1.5} /> : <Minus strokeWidth={1.5} />}</Button>
          {!min && <Button variant="ghost" size="icon-xs" aria-label={wide ? "Reduzir janela" : "Expandir janela"} onClick={() => setCopilot({ copilotWide: !wide })}>{wide ? <Minimize2 strokeWidth={1.5} /> : <Maximize2 strokeWidth={1.5} />}</Button>}
          <Button variant="ghost" size="icon-xs" aria-label="Fechar Copilot" onClick={() => setCopilot({ copilotOpen: false, copilotMin: false })}><X strokeWidth={1.5} /></Button>
        </div>
      </header>

      {!min && (
        <>
          <div ref={scroller} className="min-h-0 flex-1 space-y-3 overflow-y-auto border-t border-line px-3 py-3" aria-live="polite">
            {msgs.length === 0 && (
              <div className="space-y-3 py-2">
                <p className="text-body-sm text-ink-2">Peça uma ação. Eu crio atividades e leio o resumo do seu dia.</p>
                <div className="flex flex-col items-start gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => { setText("Criar atividade: "); input.current?.focus(); }}><Plus strokeWidth={1.5} />Criar atividade</Button>
                  <Button variant="outline" size="sm" onClick={() => submit("Ler resumo")}><ListChecks strokeWidth={1.5} />Ler resumo</Button>
                </div>
              </div>
            )}
            {msgs.map((m) => (
              <div key={m.id} className={cn("flex flex-col gap-1.5", m.role === "user" ? "items-end" : "items-start")}>
                <div className={cn("max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 text-body-sm", m.role === "user" ? "bg-ink text-on-ink" : "bg-soft text-ink ring-1 ring-line")}>{m.content}</div>
                {m.card && (
                  <div className="flex w-[88%] items-center gap-2.5 rounded-lg border border-line-strong bg-surface p-2.5 animate-rise">
                    <Dot color={boardOf(m.card.boardId)?.color ?? "stone"} className="size-2.5" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-body-sm text-ink">{m.card.title}</div>
                      <div className="font-mono text-meta text-ink-muted">{m.card.key}{m.card.due && <span className="font-sans"> · {relativeDay(m.card.due)}</span>}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/quadros/${m.card!.boardId}?tarefa=${m.card!.taskId}`)}>Abrir<ArrowUpRight strokeWidth={1.5} /></Button>
                  </div>
                )}
              </div>
            ))}
            {send.isPending && <div className="text-meta text-ink-muted">Pensando…</div>}
          </div>

          <form className="shrink-0 border-t border-line p-2.5" onSubmit={(e) => { e.preventDefault(); submit(text); }}>
            <div className="flex items-end gap-2">
              <Textarea
                ref={input} value={text} onChange={(e) => setText(e.target.value)} rows={1} aria-label="Mensagem para o Copilot" placeholder="Ex.: criar atividade revisar PR amanhã"
                className="max-h-28 min-h-8 resize-none py-1.5"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(text); } }}
              />
              <Button type="submit" size="icon" aria-label="Enviar" disabled={!text.trim() || send.isPending}><SendHorizonal strokeWidth={1.5} /></Button>
            </div>
            {(() => {
              const used = (usage?.tokensIn ?? 0) + (usage?.tokensOut ?? 0);
              const limit = usage?.limit ?? 100000;
              const pct = Math.min(100, (used / limit) * 100);
              const n = (v: number) => v.toLocaleString("pt-BR");
              return (
                <div className="mt-2 space-y-2 text-meta-sm text-ink-muted">
                  <div className="flex items-baseline gap-1.5">
                    <span className={cn("text-title tabular-nums", pct >= 90 ? "text-signal" : "text-ink")}>{pct < 10 && pct > 0 ? pct.toFixed(1).replace(".", ",") : Math.round(pct)}%</span>
                    <span className="text-body-sm">usado</span>
                    <span className="ml-auto tabular-nums">desde {shortDate(usage?.resetAt ?? new Date().toISOString())}</span>
                  </div>
                  <Progress value={pct} className="h-1.5" indicatorClassName={pct >= 90 ? "bg-signal" : undefined} aria-label={`${Math.round(pct)}% do orçamento de tokens usado`} />
                  <div className="flex items-baseline justify-between tabular-nums">
                    <span><span className="text-ink">{n(used)}</span> consumidos</span>
                    <span><span className="text-ink">{n(usage?.remaining ?? limit)}</span> restantes de {n(limit)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums" title="Estimativa: ~4 caracteres por token + 64 do prompt de sistema">entrada {n(usage?.tokensIn ?? 0)} · saída {n(usage?.tokensOut ?? 0)} · ≈ {usd(usage?.costUsd ?? 0)}</span>
                    <Button type="button" variant="ghost" size="xs" onClick={() => { reset.mutate(undefined, { onSuccess: () => { setMsgs([]); toast("Contador zerado"); } }); }}><RotateCcw strokeWidth={1.5} />Zerar</Button>
                  </div>
                </div>
              );
            })()}
          </form>
        </>
      )}
    </section>
  );
}
