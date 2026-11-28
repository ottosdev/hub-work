"use client";
import { ListChecks } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/common/CopyButton";
import { DueField } from "@/components/common/DueField";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { relativeDay, shortDate, todayISO, weekdayName } from "@/lib/dates";
import { useSaveStandup, useStandups } from "@/lib/queries";
import { cn } from "@/lib/utils";

interface Form { yesterday: string; today: string; blockers: string }
const bullets = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (l.startsWith("-") ? l : `- ${l}`));

export function buildMarkdown(date: string, f: Form): string {
  const sec = (t: string, v: string, none = "- Nada") => `**${t}**\n${bullets(v).join("\n") || none}`;
  return [`## Stand-up · ${shortDate(date)} (${weekdayName(date)})`, sec("Ontem", f.yesterday), sec("Hoje", f.today), sec("Bloqueios", f.blockers, "- Nenhum")].join("\n\n");
}

function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-1 text-body-sm text-ink">
      {text.split("\n").map((l, i) =>
        l.startsWith("## ") ? <h3 key={i} className="pb-1 text-heading">{l.slice(3)}</h3>
        : l.startsWith("**") ? <p key={i} className="eyebrow pt-2">{l.replace(/\*\*/g, "")}</p>
        : l.startsWith("- ") ? <p key={i} className="flex gap-2 pl-1"><span className="text-ink-subtle">•</span><span>{l.slice(2)}</span></p>
        : l ? <p key={i}>{l}</p> : <Fragment key={i} />
      )}
    </div>
  );
}

export function StandupView() {
  const { data: history } = useStandups();
  const save = useSaveStandup();
  const [date, setDate] = useState<string>(todayISO());
  const [form, setForm] = useState<Form>({ yesterday: "", today: "", blockers: "" });
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  // carrega o registro existente quando a data muda (ou quando o histórico chega)
  useEffect(() => {
    if (!history || loadedFor === date) return;
    const ex = history.find((h) => h.date === date);
    setForm(ex ? { yesterday: ex.yesterday, today: ex.today, blockers: ex.blockers } : { yesterday: "", today: "", blockers: "" });
    setLoadedFor(date);
  }, [history, date, loadedFor]);

  const md = useMemo(() => buildMarkdown(date, form), [date, form]);
  const existing = history?.find((h) => h.date === date);
  const dirty = !existing ? !!(form.yesterday || form.today || form.blockers) : existing.yesterday !== form.yesterday || existing.today !== form.today || existing.blockers !== form.blockers;

  async function fill() {
    try {
      const s = await api<Form>("/standups/suggest");
      setForm(s);
      toast("Preenchido pelas tarefas");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha ao buscar tarefas"); }
  }
  const field = (k: keyof Form, label: string, hint: string) => (
    <div className="space-y-1.5">
      <label htmlFor={`su-${k}`} className="eyebrow block">{label}</label>
      <Textarea id={`su-${k}`} rows={4} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={hint} className="font-normal" />
    </div>
  );

  return (
    <div>
      <PageHeader title="Stand-up Log" subtitle="Registre o que fez, o que vai fazer e o que está travando." />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-xl border border-line bg-surface p-5" aria-label="Formulário">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DueField compact value={date} onChange={(v) => { if (v) { setDate(v); } }} />
            <Button variant="outline" size="sm" onClick={fill}><ListChecks strokeWidth={1.5} />Preencher pelas tarefas</Button>
          </div>
          {field("yesterday", "Ontem", "O que foi concluído")}
          {field("today", "Hoje", "O que está planejado")}
          {field("blockers", "Bloqueios", "O que impede o avanço")}
          <div className="flex items-center justify-end gap-2">
            {dirty && <span className="mr-auto text-meta text-ink-2" role="status">Alterações não salvas</span>}
            <Button onClick={() => save.mutate({ date, ...form }, { onSuccess: () => toast("Stand-up salvo"), onError: (e) => toast.error(e.message) })} disabled={save.isPending || !dirty}>Salvar</Button>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5" aria-label="Prévia em Markdown">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="eyebrow">Prévia</h2>
            <CopyButton text={md} label="Copiar resumo" />
          </div>
          <Markdown text={md} />
          <details className="mt-4 text-meta text-ink-muted">
            <summary className="cursor-pointer select-none hover:text-ink">Ver Markdown</summary>
            <pre className="mt-2 overflow-auto rounded-lg border border-line bg-soft p-3 font-mono text-[12px] leading-[18px] text-ink">{md}</pre>
          </details>
        </section>
      </div>

      <section className="mt-8" aria-labelledby="hist-h">
        <h2 id="hist-h" className="eyebrow mb-3">Histórico</h2>
        {!history?.length ? <p className="text-body-sm text-ink-muted">Nenhum registro ainda.</p> : (
          <ul className="overflow-hidden rounded-xl border border-line bg-surface">
            {history.map((h) => (
              <li key={h.id} className="border-b border-line last:border-b-0">
                <button type="button" onClick={() => { setDate(h.date); setLoadedFor(null); window.scrollTo({ top: 0 }); }} className={cn("grid w-full cursor-pointer gap-1 px-4 py-3 text-left transition-colors hover:bg-hover md:grid-cols-[130px_1fr_1fr_1fr]", h.date === date && "bg-selected")}>
                  <span className="text-body-sm font-medium tabular-nums text-ink">{shortDate(h.date)} <span className="font-normal text-ink-muted">· {relativeDay(h.date)}</span></span>
                  <Cell label="Ontem" text={h.yesterday} /><Cell label="Hoje" text={h.today} /><Cell label="Bloqueios" text={h.blockers} signal />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Cell({ label, text, signal }: { label: string; text: string; signal?: boolean }) {
  return (
    <span className="min-w-0">
      <span className="eyebrow block">{label}</span>
      <span className={cn("clamp-2 whitespace-pre-line text-meta font-normal", text && signal ? "text-signal" : "text-ink-2")}>{text || "—"}</span>
    </span>
  );
}
