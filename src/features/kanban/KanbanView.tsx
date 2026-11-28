"use client";
import {
  closestCorners, DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragOverEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ColorPicker } from "@/components/common/ColorPicker";
import { Kbd } from "@/components/common/Kbd";
import { PageHeader, EmptyState } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cssColor } from "@/lib/colors";
import { useBoards, useMoveTask, useTasks, useUpdateColumn } from "@/lib/queries";
import { matches, plural } from "@/lib/text";
import type { Column, Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";
import { CardBody, KanbanCard } from "./KanbanCard";
import { TaskSheet } from "./TaskSheet";

const colId = (id: string) => `col:${id}`;

function ColumnView({ column, ids, byId, count, isMatch, onOpen, onAdd, dragging }: {
  column: Column; ids: string[]; byId: Map<string, Task>; count: number; isMatch: (t: Task) => boolean; onOpen: (id: string) => void; onAdd: () => void; dragging: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: colId(column.id) });
  const update = useUpdateColumn();
  return (
    <section aria-label={`Coluna ${column.name}`} className="flex w-[300px] shrink-0 flex-col rounded-xl border border-line bg-soft">
      <div className="h-[3px] rounded-t-xl" style={{ background: cssColor(column.color) }} />
      <header className="flex items-center gap-2 px-3 py-2.5">
        <h2 className="text-heading text-ink">{column.name}</h2>
        <span className="text-meta tabular-nums text-ink-muted">{count}</span>
        <div className="ml-auto flex items-center gap-0.5">
          <ColorPicker value={column.color} label={`Cor da coluna ${column.name}`} onChange={(color) => update.mutate({ id: column.id, color }, { onError: (e) => toast.error(e.message) })}>
            <Button variant="ghost" size="icon-xs" aria-label={`Alterar cor da coluna ${column.name}`}><span className="size-3 rounded-full ring-1 ring-line-strong" style={{ background: cssColor(column.color) }} /></Button>
          </ColorPicker>
          <Button variant="ghost" size="icon-xs" aria-label={`Nova atividade em ${column.name}`} onClick={onAdd}><Plus strokeWidth={1.5} /></Button>
        </div>
      </header>
      <div ref={setNodeRef} className={cn("flex min-h-[64px] flex-1 flex-col gap-2 px-2 pb-2 transition-colors", isOver && dragging && ids.length === 0 && "rounded-lg bg-hover")}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {ids.map((id) => {
            const t = byId.get(id);
            return t ? <KanbanCard key={id} task={t} dim={!isMatch(t)} onOpen={onOpen} /> : null;
          })}
        </SortableContext>
        {ids.length === 0 && (
          <div className={cn("grid min-h-[64px] place-items-center rounded-lg border border-dashed border-line-strong text-meta text-ink-muted", dragging && isOver && "bg-hover text-ink")}>
            {dragging ? "Soltar aqui" : "Sem atividades"}
          </div>
        )}
      </div>
    </section>
  );
}

export function KanbanView({ boardId }: { boardId: string }) {
  const { data: boards, isLoading } = useBoards();
  const { data: tasks } = useTasks(boardId);
  const move = useMoveTask(boardId);
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [creatingIn, setCreatingIn] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; cols: Record<string, string[]> } | null>(null);
  const pendingNew = useUi((s) => s.pendingNewTask);
  const setPendingNew = useUi((s) => s.setPendingNewTask);

  const board = boards?.find((b) => b.id === boardId);
  const byId = useMemo(() => new Map((tasks ?? []).map((t) => [t.id, t])), [tasks]);
  const baseCols = useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const c of board?.columns ?? []) m[colId(c.id)] = [];
    for (const t of [...(tasks ?? [])].sort((a, b) => a.position - b.position)) (m[colId(t.columnId)] ??= []).push(t.id);
    return m;
  }, [board, tasks]);
  const cols = drag?.cols ?? baseCols;

  // abre via ?tarefa= e via atalho N
  const qTask = params.get("tarefa");
  useEffect(() => { if (qTask) setSelected(qTask); }, [qTask]);
  useEffect(() => { if (pendingNew && board) { setCreatingIn(board.columns[0].id); setPendingNew(false); } }, [pendingNew, board, setPendingNew]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space"] } })
  );

  if (isLoading) return <div className="h-40 animate-pulse rounded-xl bg-soft" />;
  if (!board) return <EmptyState title="Quadro não encontrado" hint="Escolha um quadro na barra lateral." />;

  const all = tasks ?? [];
  const isMatch = (t: Task) => !filter.trim() || matches(`${t.title} ${t.key} ${t.description} ${t.tags.join(" ")}`, filter);
  const matchCount = all.filter(isMatch).length;
  const findContainer = (id: string, state = cols) => (id in state ? id : Object.keys(state).find((k) => state[k].includes(id)));
  const activeTask = drag ? byId.get(drag.id) : null;

  function onDragStart(e: DragStartEvent) { setDrag({ id: String(e.active.id), cols: baseCols }); }
  function onDragOver({ active, over }: DragOverEvent) {
    if (!over || !drag) return;
    const aid = String(active.id), oid = String(over.id);
    setDrag((d) => {
      if (!d) return d;
      const from = findContainer(aid, d.cols), to = findContainer(oid, d.cols);
      if (!from || !to || from === to) return d;
      const target = d.cols[to];
      let idx = target.length;
      if (oid !== to) {
        const i = target.indexOf(oid);
        const below = active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height / 2;
        idx = i + (below ? 1 : 0);
      }
      return { ...d, cols: { ...d.cols, [from]: d.cols[from].filter((x) => x !== aid), [to]: [...target.slice(0, idx), aid, ...target.slice(idx)] } };
    });
  }
  function onDragEnd({ active, over }: DragEndEvent) {
    const aid = String(active.id);
    const startCols = baseCols;
    let final = drag?.cols ?? baseCols;
    if (over) {
      const from = findContainer(aid, final), to = findContainer(String(over.id), final);
      if (from && to && from === to && String(over.id) !== to) {
        const a = final[from].indexOf(aid), b = final[from].indexOf(String(over.id));
        if (a !== b) final = { ...final, [from]: arrayMove(final[from], a, b) };
      }
    }
    setDrag(null);
    const to = findContainer(aid, final);
    const from = findContainer(aid, startCols);
    if (!to || !from) return;
    const ids = final[to];
    const i = ids.indexOf(aid);
    if (to === from && startCols[from].indexOf(aid) === i) return;
    move.mutate({ id: aid, columnId: to.slice(4), beforeId: ids[i + 1], afterId: ids[i - 1] }, { onError: (e) => toast.error(e.message) });
  }

  const selectedTask = selected ? byId.get(selected) ?? null : null;
  const sheetOpen = !!selectedTask || !!creatingIn;
  const closeSheet = () => {
    setSelected(null); setCreatingIn(null);
    if (qTask) router.replace(`/quadros/${boardId}`, { scroll: false });
  };

  return (
    <div>
      <PageHeader
        title={<span className="flex items-center gap-2.5">{board.name}<span className="rounded-[6px] bg-soft px-1.5 font-mono text-meta text-ink-muted ring-1 ring-line">{board.key}</span></span>}
        subtitle={`${plural(all.filter((t) => !t.doneAt).length, "atividade em aberto", "atividades em aberto")} de ${all.length}.`}
        actions={<Button onClick={() => setCreatingIn(board.columns[0].id)}><Plus strokeWidth={1.5} />Nova atividade</Button>}
      />
      <div className="mb-4 flex items-center gap-3">
        <div className="relative w-full max-w-[360px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 stroke-[1.5] text-ink-muted" />
          <Input
            data-filter-input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar atividades" aria-label="Filtrar atividades" className="pr-16 pl-8"
            onKeyDown={(e) => { if (e.key === "Escape") { if (filter) { e.stopPropagation(); setFilter(""); } else (e.target as HTMLElement).blur(); } }}
          />
          <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5">
            {filter ? (
              <button type="button" aria-label="Limpar filtro" className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-ink-muted hover:bg-hover hover:text-ink" onClick={() => setFilter("")}><X className="size-3.5" strokeWidth={1.5} /></button>
            ) : <Kbd>/</Kbd>}
          </div>
        </div>
        {filter && <span className="text-meta tabular-nums text-ink-muted" aria-live="polite">{matchCount}/{all.length}</span>}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => setDrag(null)}>
        <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8">
          {board.columns.map((c) => (
            <ColumnView key={c.id} column={c} ids={cols[colId(c.id)] ?? []} byId={byId} count={(cols[colId(c.id)] ?? []).length} isMatch={isMatch} onOpen={setSelected} onAdd={() => setCreatingIn(c.id)} dragging={!!drag} />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>{activeTask ? <div className="w-[284px]"><CardBody task={activeTask} lift /></div> : null}</DragOverlay>
      </DndContext>

      <TaskSheet board={board} task={selectedTask} creatingIn={creatingIn} open={sheetOpen} onClose={closeSheet} />
    </div>
  );
}
