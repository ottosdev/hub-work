"use client";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/common/CopyButton";
import { EmptyState, PageHeader } from "@/components/common/PageHeader";
import { Picker } from "@/components/common/Picker";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { Tag } from "@/components/common/Tags";
import { Kbd } from "@/components/common/Kbd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useDeleteSnippet, useSaveSnippet, useSnippets, type SnippetDraft } from "@/lib/queries";
import { matches } from "@/lib/text";
import type { Snippet, SnippetKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";

const LANGS = ["bash", "ts", "js", "json", "sql", "python", "dockerfile", "yaml", "text"];

export function SnippetsView() {
  const { data } = useSnippets();
  const kind = useUi((s) => s.snippetKind);
  const setKind = useUi((s) => s.setSnippetKind);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [edit, setEdit] = useState<Snippet | "new" | null>(null);
  const all = useMemo(() => data ?? [], [data]);
  const list = useMemo(() => all.filter((s) => (kind === "all" || s.kind === kind) && (!q.trim() || matches(`${s.title} ${s.code} ${s.tags.join(" ")}`, q))), [all, kind, q]);
  const current = list.find((s) => s.id === sel) ?? list[0] ?? null;
  const del = useDeleteSnippet();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setConfirm(false), [current?.id]);
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(false), 4000); return () => clearTimeout(t); }, [confirm]);

  const counts = { all: all.length, snippet: all.filter((s) => s.kind === "snippet").length, command: all.filter((s) => s.kind === "command").length };

  return (
    <div>
      <PageHeader title="Snippets & Comandos" subtitle="Trechos de código e comandos que você reutiliza." actions={<Button onClick={() => setEdit("new")}><Plus strokeWidth={1.5} />Novo</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl<SnippetKind | "all"> label="Tipo" value={kind} onChange={setKind} options={[{ value: "all", label: "Todos", count: counts.all }, { value: "snippet", label: "Snippets", count: counts.snippet }, { value: "command", label: "Comandos", count: counts.command }]} />
        <div className="relative w-full max-w-[320px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 stroke-[1.5] text-ink-muted" />
          <Input data-filter-input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar snippets" className="pl-8" onKeyDown={(e) => { if (e.key === "Escape") { setQ(""); (e.target as HTMLElement).blur(); } }} />
        </div>
      </div>

      {all.length === 0 ? <EmptyState title="Nenhum snippet ainda" hint="Salve trechos e comandos para copiar com um clique." action={<Button onClick={() => setEdit("new")}>Criar o primeiro</Button>} /> : (
        <div className="grid gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
          <ul className="max-h-[calc(100svh-260px)] min-h-[200px] overflow-y-auto rounded-xl border border-line bg-surface" aria-label="Lista de snippets">
            {list.length === 0 && <li className="px-4 py-8 text-center text-body-sm text-ink-muted">Nada encontrado.</li>}
            {list.map((s) => (
              <li key={s.id} className="border-b border-line last:border-b-0">
                <button type="button" onClick={() => setSel(s.id)} aria-current={current?.id === s.id} className={cn("block w-full cursor-pointer px-4 py-2.5 text-left transition-colors hover:bg-hover", current?.id === s.id && "bg-selected")}>
                  <div className="flex items-center gap-2">
                    <span className="truncate text-body-sm font-medium text-ink">{s.title}</span>
                    <span className="ml-auto shrink-0 text-meta-sm text-ink-muted">{s.kind === "command" ? "comando" : s.lang}</span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-meta-sm text-ink-muted">{s.code.split("\n")[0]}</div>
                </button>
              </li>
            ))}
          </ul>

          {current ? (
            <article className="min-w-0 rounded-xl border border-line bg-surface p-5 animate-rise" key={current.id}>
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-heading text-ink">{current.title}</h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Tag>{current.kind === "command" ? "comando" : "snippet"}</Tag>
                    <Tag className="font-mono">{current.lang}</Tag>
                    {current.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <CopyButton text={current.code} />
                  <Button variant="ghost" size="icon-sm" aria-label="Editar" onClick={() => setEdit(current)}><Pencil strokeWidth={1.5} /></Button>
                  <Button variant={confirm ? "destructive" : "ghost"} size={confirm ? "sm" : "icon-sm"} aria-label="Excluir" onClick={() => { if (!confirm) return setConfirm(true); del.mutate(current.id, { onSuccess: () => toast("Snippet excluído") }); }}>
                    <Trash2 strokeWidth={1.5} />{confirm && "Confirmar exclusão"}
                  </Button>
                </div>
              </div>
              <pre className="mt-4 max-h-[calc(100svh-340px)] overflow-auto rounded-lg border border-line bg-soft p-4 font-mono text-[13px] leading-[20px] text-ink"><code>{current.code}</code></pre>
            </article>
          ) : <div />}
        </div>
      )}
      <SnippetSheet target={edit} onClose={() => setEdit(null)} onSaved={(id) => setSel(id)} />
    </div>
  );
}

function SnippetSheet({ target, onClose, onSaved }: { target: Snippet | "new" | null; onClose: () => void; onSaved: (id: string) => void }) {
  const open = target !== null;
  const editing = target && target !== "new" ? target : null;
  const blank: SnippetDraft = { kind: "snippet", title: "", lang: "ts", code: "", tags: [] };
  const [d, setD] = useState<SnippetDraft>(blank);
  const [tagText, setTagText] = useState("");
  const save = useSaveSnippet();
  useEffect(() => {
    if (target === null) return;
    setD(editing ? { kind: editing.kind, title: editing.title, lang: editing.lang, code: editing.code, tags: editing.tags } : blank);
    setTagText("");
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const valid = d.title.trim() && d.code.trim();
  function submit() {
    if (!valid || save.isPending) return;
    const tags = tagText.trim() && !d.tags.includes(tagText.trim()) ? [...d.tags, tagText.trim()] : d.tags;
    save.mutate({ id: editing?.id, ...d, title: d.title.trim(), tags }, { onSuccess: (s) => { toast(editing ? "Snippet salvo" : "Snippet criado"); onSaved(s.id); onClose(); }, onError: (e) => toast.error(e.message) });
  }
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent showCloseButton={false} className="sm:max-w-[560px]" onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); submit(); } }}>
        <header className="border-b border-line px-5 py-4">
          <SheetTitle className="text-heading">{editing ? "Editar snippet" : "Novo snippet"}</SheetTitle>
          <SheetDescription className="text-meta text-ink-muted">Código, comando ou trecho reutilizável.</SheetDescription>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1.5"><label className="eyebrow block">Tipo</label><SegmentedControl<SnippetKind> label="Tipo" value={d.kind} onChange={(kind) => setD({ ...d, kind, lang: kind === "command" ? "bash" : d.lang })} options={[{ value: "snippet", label: "Snippet" }, { value: "command", label: "Comando" }]} /></div>
            <div className="space-y-1.5"><label className="eyebrow block">Linguagem</label><Picker label="Linguagem" value={d.lang} onChange={(lang) => setD({ ...d, lang })} options={LANGS.map((l) => ({ value: l, label: l }))} /></div>
          </div>
          <div className="space-y-1.5"><label htmlFor="s-title" className="eyebrow block">Título</label><Input id="s-title" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} /></div>
          <div className="space-y-1.5"><label htmlFor="s-code" className="eyebrow block">Código</label><Textarea id="s-code" rows={10} value={d.code} onChange={(e) => setD({ ...d, code: e.target.value })} spellCheck={false} className="font-mono text-[13px] leading-[20px]" /></div>
          <div className="space-y-1.5">
            <label htmlFor="s-tag" className="eyebrow block">Tags</label>
            <div className="flex flex-wrap items-center gap-1.5">
              {d.tags.map((t) => <Tag key={t} className="gap-1 pr-1">{t}<button type="button" aria-label={`Remover ${t}`} className="cursor-pointer text-ink-muted hover:text-ink" onClick={() => setD({ ...d, tags: d.tags.filter((x) => x !== t) })}>×</button></Tag>)}
              <Input id="s-tag" value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="Adicionar tag" className="h-7 w-32 text-meta" onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); const t = tagText.trim(); if (t && !d.tags.includes(t)) setD({ ...d, tags: [...d.tags, t] }); setTagText(""); } }} />
            </div>
          </div>
        </div>
        <footer className="flex items-center gap-2 border-t border-line px-5 py-3">
          <span className="hidden items-center gap-1 text-meta text-ink-muted sm:flex"><Kbd>Ctrl</Kbd><Kbd>↵</Kbd> salvar</span>
          <Button variant="outline" size="sm" className="ml-auto" onClick={onClose}>Cancelar</Button>
          <Button size="sm" onClick={submit} disabled={!valid || save.isPending}>{editing ? "Salvar" : "Criar"}</Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
