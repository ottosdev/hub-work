"use client";
import { Bug, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { DueField } from "@/components/common/DueField";
import { Picker } from "@/components/common/Picker";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { Tag } from "@/components/common/Tags";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Kbd } from "@/components/common/Kbd";
import { PEOPLE_MAX, PERSON_NAME_MAX, personKey } from "@/lib/people";
import { useCreateTask, useDeleteTask, usePeople, useUpdateTask } from "@/lib/queries";
import { fold } from "@/lib/text";
import type { Board, Task } from "@/lib/types";
import { addPerson } from "./people";

interface Draft {
  title: string; description: string; columnId: string; priority: number; isBug: boolean; due: string | null; tags: string[]; people: string[];
  checklist: { id?: string; text: string; done: boolean }[];
}
const fromTask = (t: Task): Draft => ({
  title: t.title, description: t.description, columnId: t.columnId, priority: t.priority, isBug: t.isBug, due: t.due, tags: t.tags, people: t.people.map((p) => p.name),
  checklist: t.checklist.map((c) => ({ id: c.id, text: c.text, done: c.done })),
});
const empty = (columnId: string): Draft => ({ title: "", description: "", columnId, priority: 2, isBug: false, due: null, tags: [], people: [], checklist: [] });

/** `task` = editar; `null` + `columnId` = criar. */
export function TaskSheet({ board, task, creatingIn, open, onClose }: { board: Board; task: Task | null; creatingIn: string | null; open: boolean; onClose: () => void }) {
  const initial = useMemo(() => (task ? fromTask(task) : empty(creatingIn ?? board.columns[0].id)), [task, creatingIn, board]);
  const [draft, setDraft] = useState<Draft>(initial);
  const [confirmClose, setConfirmClose] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tagText, setTagText] = useState("");
  const [personText, setPersonText] = useState("");
  const [personOpen, setPersonOpen] = useState(false);
  const [personActive, setPersonActive] = useState(0);
  const known = usePeople().data ?? [];
  const [newItem, setNewItem] = useState("");
  const create = useCreateTask();
  const update = useUpdateTask();
  const del = useDeleteTask();
  const titleRef = useRef<HTMLInputElement>(null);

  // reinicia o rascunho ao abrir outra tarefa
  const key = task?.id ?? `new:${creatingIn}`;
  useEffect(() => { setDraft(initial); setConfirmClose(false); setConfirmDelete(false); setTagText(""); setPersonText(""); setPersonOpen(false); setNewItem(""); }, [key, open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && !task) setTimeout(() => titleRef.current?.focus(), 50); }, [open, task]);
  useEffect(() => { if (!confirmDelete) return; const t = setTimeout(() => setConfirmDelete(false), 4000); return () => clearTimeout(t); }, [confirmDelete]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const valid = draft.title.trim().length > 0;
  const saving = create.isPending || update.isPending;

  function requestClose() {
    if (dirty) setConfirmClose(true);
    else onClose();
  }
  function addTag() {
    const t = tagText.trim().replace(/,$/, "");
    if (t && !draft.tags.includes(t)) setDraft((d) => ({ ...d, tags: [...d.tags, t] }));
    setTagText("");
  }
  // PROP-02: usa o nome já cadastrado quando o texto bate com ele (ignora caixa); senão, o digitado
  const resolveName = (raw: string) => known.find((p) => personKey(p.name) === personKey(raw))?.name ?? raw;
  const personOptions = (() => {
    const q = personText.trim();
    if (!q) return [];
    const taken = new Set(draft.people.map(personKey));
    const hits = known.filter((p) => !taken.has(personKey(p.name)) && fold(p.name).includes(fold(q))).slice(0, 6)
      .map((p) => ({ kind: "known" as const, name: p.name }));
    const exact = known.some((p) => personKey(p.name) === personKey(q)) || taken.has(personKey(q));
    return exact ? hits : [...hits, { kind: "new" as const, name: q }];
  })();
  function commitPerson(raw: string) {
    setDraft((d) => {
      const people = addPerson(d.people, resolveName(raw));
      return people === d.people ? d : { ...d, people };
    });
    setPersonText("");
    setPersonActive(0);
  }
  function addItem() {
    const t = newItem.trim();
    if (t) setDraft((d) => ({ ...d, checklist: [...d.checklist, { text: t, done: false }] }));
    setNewItem("");
  }
  function save() {
    if (!valid || saving) return;
    const pendingTag = tagText.trim();
    const tags = pendingTag && !draft.tags.includes(pendingTag) ? [...draft.tags, pendingTag] : draft.tags;
    const people = addPerson(draft.people, resolveName(personText));
    const checklist = newItem.trim() ? [...draft.checklist, { text: newItem.trim(), done: false }] : draft.checklist;
    const body = { title: draft.title.trim(), description: draft.description, columnId: draft.columnId, priority: draft.priority, isBug: draft.isBug, due: draft.due, tags, people, checklist };
    if (task) {
      update.mutate({ id: task.id, ...body }, { onSuccess: () => { toast(`${task.key} salva`); onClose(); }, onError: (e) => toast.error(e.message) });
    } else {
      create.mutate({ boardId: board.id, ...body }, { onSuccess: (t) => { toast(`${t.key} criada`); onClose(); }, onError: (e) => toast.error(e.message) });
    }
  }
  function remove() {
    if (!task) return;
    if (!confirmDelete) return setConfirmDelete(true);
    del.mutate(task.id, { onSuccess: () => { toast(`${task.key} excluída`); onClose(); } });
  }

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) requestClose(); }}>
      <SheetContent
        side="right" showCloseButton={false} className="w-full sm:max-w-[520px]"
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); save(); } }}
        onOpenAutoFocus={(e) => { if (task) e.preventDefault(); }}
      >
        <header className="flex items-start gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0 flex-1">
            <SheetTitle className="text-heading">{task ? <><span className="font-mono text-body-sm text-ink-muted">{task.key}</span> <span className="ml-1">Editar atividade</span></> : "Nova atividade"}</SheetTitle>
            <SheetDescription className="mt-0.5 text-meta text-ink-muted">{board.name}</SheetDescription>
          </div>
          {dirty && <span className="mt-1 inline-flex items-center gap-1.5 text-meta text-ink-2" role="status"><span className="size-1.5 rounded-full bg-ink-2" aria-hidden />Alterações não salvas</span>}
          <Button variant="ghost" size="icon-sm" aria-label="Fechar" onClick={requestClose}><X strokeWidth={1.5} /></Button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <Field label="Título" htmlFor="t-title">
            <Input id="t-title" ref={titleRef} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-invalid={!valid && dirty} placeholder="O que precisa ser feito?" />
          </Field>
          <Field label="Descrição" htmlFor="t-desc">
            <Textarea id="t-desc" rows={4} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Contexto, links, critérios de aceite" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Coluna">
              <Picker label="Coluna" value={draft.columnId} onChange={(v) => setDraft({ ...draft, columnId: v })} options={board.columns.map((c) => ({ value: c.id, label: c.name, color: c.color }))} className="w-full" />
            </Field>
            <Field label="Prioridade">
              <SegmentedControl label="Prioridade" value={String(draft.priority)} onChange={(v) => setDraft({ ...draft, priority: Number(v) })} options={[{ value: "1", label: "Baixa" }, { value: "2", label: "Média" }, { value: "3", label: "Alta" }]} />
            </Field>
          </div>
          <Field label="Prazo"><DueField value={draft.due} onChange={(due) => setDraft({ ...draft, due })} /></Field>
          <Field label="Pessoas" htmlFor="t-person">
            <div className="flex flex-wrap items-center gap-1.5">
              {draft.people.map((p) => (
                <Tag key={personKey(p)} className="gap-1 pr-0.5">
                  {p}
                  <button type="button" aria-label={`Remover pessoa ${p}`} className="grid size-4 cursor-pointer place-items-center rounded-[4px] text-ink-muted hover:bg-hover hover:text-ink" onClick={() => setDraft({ ...draft, people: draft.people.filter((x) => x !== p) })}><X className="size-3" strokeWidth={1.5} /></button>
                </Tag>
              ))}
              <div className="relative">
                <Input
                  id="t-person" value={personText} placeholder="Adicionar pessoa" maxLength={PERSON_NAME_MAX} autoComplete="off"
                  disabled={draft.people.length >= PEOPLE_MAX} className="h-7 w-40 text-meta"
                  onChange={(e) => { setPersonText(e.target.value); setPersonOpen(true); setPersonActive(0); }}
                  onFocus={() => setPersonOpen(true)} onBlur={() => setPersonOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" && personOptions.length) { e.preventDefault(); setPersonActive((i) => (i + 1) % personOptions.length); }
                    else if (e.key === "ArrowUp" && personOptions.length) { e.preventDefault(); setPersonActive((i) => (i - 1 + personOptions.length) % personOptions.length); }
                    else if (e.key === "Escape" && personOpen && personOptions.length) { e.preventDefault(); e.stopPropagation(); setPersonOpen(false); }
                    else if (e.key === "," ) { e.preventDefault(); e.stopPropagation(); commitPerson(personText); }
                    else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); commitPerson(personOpen && personOptions[personActive] ? personOptions[personActive].name : personText); }
                  }}
                />
                {personOpen && personOptions.length > 0 && (
                  <div role="listbox" aria-label="Pessoas" className="absolute left-0 top-[calc(100%+4px)] z-10 w-max min-w-56 max-w-[calc(100vw-3rem)] rounded-lg border border-line bg-surface p-1 shadow-lift">
                    {personOptions.map((o, i) => (
                      <div
                        key={`${o.kind}:${o.name}`} role="option" aria-selected={i === personActive}
                        className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-2 py-1 text-body-sm text-ink hover:bg-hover ${i === personActive ? "bg-selected" : ""}`}
                        onMouseDown={(e) => { e.preventDefault(); commitPerson(o.name); }}
                      >
                        {o.kind === "known" ? o.name : <>+ Adicionar &quot;{o.name}&quot; <span className="text-meta text-ink-muted">(nova pessoa)</span></>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Field>

          <label className="flex w-fit cursor-pointer items-center gap-2 text-body-sm text-ink">
            <Checkbox checked={draft.isBug} onCheckedChange={(v) => setDraft({ ...draft, isBug: v === true })} />
            <Bug className="size-3.5 stroke-[1.5] text-ink-2" />É um bug
          </label>

          <Field label="Tags" htmlFor="t-tag">
            <div className="flex flex-wrap items-center gap-1.5">
              {draft.tags.map((t) => (
                <Tag key={t} className="gap-1 pr-0.5">
                  {t}
                  <button type="button" aria-label={`Remover tag ${t}`} className="grid size-4 cursor-pointer place-items-center rounded-[4px] text-ink-muted hover:bg-hover hover:text-ink" onClick={() => setDraft({ ...draft, tags: draft.tags.filter((x) => x !== t) })}><X className="size-3" strokeWidth={1.5} /></button>
                </Tag>
              ))}
              <Input
                id="t-tag" value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="Adicionar tag" className="h-7 w-32 text-meta"
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); e.stopPropagation(); addTag(); } else if (e.key === "Backspace" && !tagText && draft.tags.length) setDraft({ ...draft, tags: draft.tags.slice(0, -1) }); }}
              />
            </div>
          </Field>

          <Field label={`Checklist${draft.checklist.length ? ` · ${draft.checklist.filter((c) => c.done).length}/${draft.checklist.length}` : ""}`}>
            <ul className="space-y-1">
              {draft.checklist.map((c, i) => (
                <li key={c.id ?? i} className="group flex items-center gap-2">
                  <Checkbox checked={c.done} aria-label={`Marcar ${c.text}`} onCheckedChange={(v) => setDraft({ ...draft, checklist: draft.checklist.map((x, j) => (j === i ? { ...x, done: v === true } : x)) })} />
                  <Input value={c.text} aria-label={`Item ${i + 1}`} onChange={(e) => setDraft({ ...draft, checklist: draft.checklist.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} className="h-7 flex-1 border-transparent bg-transparent px-1.5 hover:border-line-strong" />
                  <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remover item ${i + 1}`} onClick={() => setDraft({ ...draft, checklist: draft.checklist.filter((_, j) => j !== i) })}><X strokeWidth={1.5} /></Button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center gap-2">
              <Input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Novo item" aria-label="Novo item da checklist" className="h-7 flex-1" onKeyDown={(e) => { if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); addItem(); } }} />
              <Button type="button" variant="outline" size="sm" onClick={addItem} disabled={!newItem.trim()}><Plus strokeWidth={1.5} />Adicionar</Button>
            </div>
          </Field>
        </div>

        <footer className="border-t border-line px-5 py-3">
          {confirmClose ? (
            <div className="flex items-center gap-2" role="alertdialog" aria-label="Descartar alterações">
              <p className="flex-1 text-body-sm text-ink">Descartar as alterações não salvas?</p>
              <Button variant="outline" size="sm" onClick={() => setConfirmClose(false)}>Continuar editando</Button>
              <Button variant="destructive" size="sm" onClick={onClose}>Descartar</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {task && (
                <Button variant={confirmDelete ? "destructive" : "ghost"} size="sm" onClick={remove} className={confirmDelete ? "" : "text-ink-muted"}>
                  <Trash2 strokeWidth={1.5} />{confirmDelete ? "Confirmar exclusão" : "Excluir"}
                </Button>
              )}
              <span className="ml-auto hidden items-center gap-1 text-meta text-ink-muted sm:flex"><Kbd>Ctrl</Kbd><Kbd>↵</Kbd> salvar</span>
              <Button variant="outline" size="sm" onClick={requestClose}>Cancelar</Button>
              <Button size="sm" onClick={save} disabled={!valid || saving || (!!task && !dirty)}>{task ? "Salvar" : "Criar"}</Button>
            </div>
          )}
        </footer>
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="eyebrow block">{label}</label>
      {children}
    </div>
  );
}
