"use client";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Dot } from "@/components/common/Dot";
import { Kbd } from "@/components/common/Kbd";
import { Picker } from "@/components/common/Picker";
import { ProgressRing } from "@/components/common/ProgressRing";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { StatCounter } from "@/components/common/StatCounter";
import { TaskRow } from "@/components/common/TaskRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { addDays, greeting, longDate, relativeDay, todayISO } from "@/lib/dates";
import { cssColor } from "@/lib/colors";
import { useBoards, useCreateTask, useToday, useToggleDone } from "@/lib/queries";
import { plural } from "@/lib/text";
import type { TaskWithBoard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";

type When = "hoje" | "amanha" | "semana" | "sem";

function QuickAdd() {
  const { data: boards } = useBoards();
  const create = useCreateTask();
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState<When>("hoje");
  const [boardId, setBoardId] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const pending = useUi((s) => s.pendingQuickAdd);
  const setPending = useUi((s) => s.setPendingQuickAdd);
  useEffect(() => { if (pending) { ref.current?.focus(); setPending(false); } }, [pending, setPending]);
  const bid = boardId || boards?.[0]?.id || "";

  function submit() {
    const t = title.trim();
    if (!t || !bid) return;
    const today = todayISO();
    const due = when === "hoje" ? today : when === "amanha" ? addDays(today, 1) : when === "semana" ? addDays(today, 7) : null;
    create.mutate({ boardId: bid, title: t, due }, {
      onSuccess: (task) => { toast(`${task.key} criada`); setTitle(""); },
      onError: (e) => toast.error(e.message),
    });
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="rounded-xl border border-line bg-surface p-3" aria-label="Adicionar atividade">
      <div className="flex items-center gap-2">
        <Input
          ref={ref} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nova atividade…" aria-label="Título da nova atividade"
          className="h-9 flex-1 border-transparent bg-transparent px-1 text-body hover:border-transparent"
          onKeyDown={(e) => { if (e.key === "Escape") ref.current?.blur(); }}
        />
        <Kbd>N</Kbd>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2.5">
        <SegmentedControl<When> label="Prazo" size="sm" value={when} onChange={setWhen} options={[{ value: "hoje", label: "Hoje" }, { value: "amanha", label: "Amanhã" }, { value: "semana", label: "Semana" }, { value: "sem", label: "Sem prazo" }]} />
        <Picker label="Projeto" value={bid} onChange={setBoardId} options={(boards ?? []).map((b) => ({ value: b.id, label: b.name, color: b.color }))} className="h-7 text-meta" />
        <Button type="submit" size="sm" className="ml-auto" disabled={!title.trim() || create.isPending}>Criar</Button>
      </div>
    </form>
  );
}

function Group({ id, title, tasks, today, signal, onToggle }: { id: string; title: string; tasks: TaskWithBoard[]; today: string; signal?: boolean; onToggle: (id: string) => void }) {
  if (!tasks.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-4">
      <h2 id={`${id}-h`} className={cn("eyebrow mb-2 flex items-center gap-2", signal && "text-signal")}>
        {title}<span className="tabular-nums">{tasks.length}</span>
      </h2>
      <ul className="overflow-hidden rounded-xl border border-line bg-surface">
        {tasks.map((t) => <TaskRow key={t.id} task={t} today={today} onToggle={onToggle} />)}
      </ul>
    </section>
  );
}

export function TodayView() {
  const { data, isLoading, error } = useToday();
  const toggle = useToggleDone();
  const onToggle = (id: string) => toggle.mutate(id, { onError: () => toast.error("Não foi possível atualizar a tarefa") });
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  if (error) return <p className="text-body text-signal">Não foi possível carregar o dia. Rode <code className="font-mono">npm run db:migrate</code>.</p>;
  if (isLoading || !data) return <div className="h-40 animate-pulse rounded-xl bg-soft" aria-busy />;
  const now = new Date();
  const { overdue, today: dueToday, next7, ring, expiring, boards } = data;
  const parts = [plural(overdue.length, "atrasada", "atrasadas"), `${dueToday.length} para hoje`, `${next7.length} nos próximos 7 dias`];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-6">
        <ProgressRing done={ring.done} total={ring.total} />
        <div className="min-w-0 flex-1">
          <h1 className="text-display text-ink">{greeting(now)}</h1>
          <p className="text-body text-ink-muted first-letter:uppercase">{longDate(now)}</p>
          <p className="mt-1 text-body-sm text-ink-2">{parts.join(" · ")}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatCounter label="Atrasadas" value={overdue.length} signal onClick={() => jump("atrasadas")} />
          <StatCounter label="Hoje" value={dueToday.length} onClick={() => jump("hoje")} />
          <StatCounter label="Próximos 7 dias" value={next7.length} onClick={() => jump("proximos")} />
        </div>
      </div>

      <QuickAdd />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <Group id="atrasadas" title="Atrasadas" signal tasks={overdue} today={data.date} onToggle={onToggle} />
          <Group id="hoje" title="Hoje" tasks={dueToday} today={data.date} onToggle={onToggle} />
          <Group id="proximos" title="Próximos 7 dias" tasks={next7} today={data.date} onToggle={onToggle} />
          {!overdue.length && !dueToday.length && !next7.length && (
            <div className="rounded-xl border border-dashed border-line-strong px-6 py-10 text-center">
              <p className="text-heading">Nada pendente nos próximos dias</p>
              <p className="mt-1 text-body-sm text-ink-muted">Use o campo acima ou pressione N para criar uma atividade.</p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="venc-h">
            <h2 id="venc-h" className="eyebrow mb-2 flex items-center gap-1.5"><KeyRound className="size-3.5 stroke-[1.5]" />Tokens vencendo</h2>
            {expiring.length === 0 ? (
              <p className="text-body-sm text-ink-muted">Nada vence nos próximos 14 dias.</p>
            ) : (
              <ul className="divide-y divide-line">
                {expiring.map((e) => {
                  const hot = e.daysLeft <= 3;
                  return (
                    <li key={e.id} className="flex items-center gap-2 py-2">
                      <Link href="/cofre" className="min-w-0 flex-1 truncate text-body-sm text-ink hover:underline underline-offset-2">{e.name}</Link>
                      <span className={cn("rounded-[6px] px-1.5 py-0.5 text-meta tabular-nums", hot ? "bg-signal-soft text-signal" : "text-ink-muted")}>{e.daysLeft < 0 ? relativeDay(e.expires, data.date) : e.daysLeft === 0 ? "hoje" : `em ${e.daysLeft} ${e.daysLeft === 1 ? "dia" : "dias"}`}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="prog-h">
            <h2 id="prog-h" className="eyebrow mb-3">Progresso por quadro</h2>
            <ul className="space-y-3">
              {boards.map((b) => (
                <li key={b.id}>
                  <Link href={`/quadros/${b.id}`} className="group block">
                    <div className="mb-1.5 flex items-center gap-2 text-body-sm">
                      <Dot color={b.color} />
                      <span className="flex-1 truncate text-ink group-hover:underline underline-offset-2">{b.name}</span>
                      <span className="text-meta tabular-nums text-ink-muted">{b.done}/{b.total}</span>
                    </div>
                    <Progress value={b.pct} className="h-1" indicatorClassName="" indicatorStyle={{ background: cssColor(b.color) }} aria-label={`${b.name}: ${b.pct}%`} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
