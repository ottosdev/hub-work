"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { PRESETS, PRESET_LABEL } from "@/lib/colors";
import { useCreateBoard } from "@/lib/queries";
import { Dot } from "@/components/common/Dot";
import { PageHeader } from "@/components/common/PageHeader";
import { cssColor } from "@/lib/colors";
import { useProjects } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function ProjectsView() {
  const { data, isLoading } = useProjects();
  const [creating, setCreating] = useState(false);
  return (
    <div>
      <PageHeader title="Projetos" subtitle="Visão geral de cada quadro." actions={<Button onClick={() => setCreating(true)}><Plus strokeWidth={1.5} />Novo projeto</Button>} />
      {isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-soft" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((b) => (
            <Link key={b.id} href={`/quadros/${b.id}`} className="group relative overflow-hidden rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong animate-rise">
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: cssColor(b.color) }} />
              <div className="flex items-center gap-2">
                <Dot color={b.color} className="size-2.5" />
                <h2 className="text-heading text-ink">{b.name}</h2>
                <span className="ml-auto rounded-[6px] bg-soft px-1.5 font-mono text-meta text-ink-muted ring-1 ring-line">{b.key}</span>
              </div>
              <div className="mt-4 flex items-end gap-6">
                <div><div className="text-title tabular-nums">{b.open}</div><div className="text-meta text-ink-muted">em aberto</div></div>
                <div><div className="text-title tabular-nums">{b.pct}%</div><div className="text-meta text-ink-muted">concluído</div></div>
                <div><div className={cn("text-title tabular-nums", b.overdue > 0 ? "text-signal" : "text-ink")}>{b.overdue}</div><div className={cn("text-meta", b.overdue > 0 ? "text-signal" : "text-ink-muted")}>atrasadas</div></div>
              </div>
              <div className="mt-5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-line" role="img" aria-label={b.columns.map((c) => `${c.name}: ${c.count}`).join(", ")}>
                {b.columns.filter((c) => c.count > 0).map((c) => <span key={c.id} style={{ flex: c.count, background: cssColor(c.color) }} />)}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {b.columns.map((c) => (
                  <li key={c.id} className="flex items-center gap-1.5 text-meta text-ink-muted"><Dot color={c.color} className="size-1.5" />{c.name}<span className="tabular-nums text-ink">{c.count}</span></li>
                ))}
              </ul>
            </Link>
          ))}
        </div>
      )}
      <NewProjectSheet open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

function NewProjectSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateBoard();
  const router = useRouter();
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [color, setColor] = useState<string>("teal");
  const valid = name.trim() && /^[A-Za-z]{2,5}$/.test(key);
  function submit() {
    if (!valid || create.isPending) return;
    create.mutate({ name: name.trim(), key: key.toUpperCase(), color }, {
      onSuccess: (b) => { toast(`Projeto ${b.name} criado`); setName(""); setKey(""); onClose(); router.push(`/quadros/${b.id}`); },
      onError: (e) => toast.error(e.message),
    });
  }
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent showCloseButton={false} className="sm:max-w-[440px]" onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); submit(); } }}>
        <header className="border-b border-line px-5 py-4">
          <SheetTitle className="text-heading">Novo projeto</SheetTitle>
          <SheetDescription className="text-meta text-ink-muted">Cria um quadro com Backlog, Em progresso, Revisão, Bloqueada e Concluído.</SheetDescription>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="space-y-1.5"><label htmlFor="p-name" className="eyebrow block">Nome</label><Input id="p-name" autoFocus value={name} onChange={(e) => { setName(e.target.value); if (!key) setKey(""); }} /></div>
          <div className="space-y-1.5"><label htmlFor="p-key" className="eyebrow block">Chave (2 a 5 letras)</label><Input id="p-key" value={key} maxLength={5} onChange={(e) => setKey(e.target.value.replace(/[^A-Za-z]/g, "").toUpperCase())} className="w-28 font-mono" placeholder="MOB" /></div>
          <div className="space-y-1.5">
            <span className="eyebrow block">Cor</span>
            <div className="flex gap-2">
              {PRESETS.map((p) => (
                <button key={p} type="button" aria-label={PRESET_LABEL[p]} aria-pressed={color === p} onClick={() => setColor(p)} className={cn("size-6 cursor-pointer rounded-full ring-offset-2 ring-offset-popover hover:ring-2 hover:ring-line-strong", color === p && "ring-2 ring-ink-2")} style={{ background: cssColor(p) }} />
              ))}
            </div>
          </div>
        </div>
        <footer className="flex items-center gap-2 border-t border-line px-5 py-3">
          <Button variant="outline" size="sm" className="ml-auto" onClick={onClose}>Cancelar</Button>
          <Button size="sm" onClick={submit} disabled={!valid || create.isPending}>Criar</Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
