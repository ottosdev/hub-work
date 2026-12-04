"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Bug, CalendarDays, ListChecks } from "lucide-react";
import { PriorityBars } from "@/components/common/PriorityBars";
import { Tag } from "@/components/common/Tags";
import { Progress } from "@/components/ui/progress";
import { relativeDay, todayISO } from "@/lib/dates";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { cardPeople } from "./people";

export function CardBody({ task, dim, lift }: { task: Task; dim?: boolean; lift?: boolean }) {
  const today = todayISO();
  const overdue = !!task.due && task.due < today && !task.doneAt;
  const done = task.checklist.filter((c) => c.done).length;
  const total = task.checklist.length;
  const people = cardPeople(task.people);
  return (
    <div className={cn("rounded-lg border border-line bg-surface p-3 text-left transition-[opacity,border-color]", dim && "opacity-[0.32]", lift ? "border-line-strong shadow-lift" : "hover:border-line-strong")}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-meta text-ink-muted">
          {task.key}
          {task.isBug && <Tag className="gap-1 font-sans"><Bug className="size-3 stroke-[1.5]" />Bug</Tag>}
        </span>
        <PriorityBars priority={task.priority} />
      </div>
      <p className={cn("mt-1 text-body-sm font-medium text-ink", task.doneAt && "text-ink-muted line-through decoration-ink-subtle")}>{task.title}</p>
      {task.description && <p className="clamp-2 mt-1 text-meta font-normal text-ink-muted">{task.description}</p>}
      {task.tags.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{task.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>}
      {task.people.length > 0 && (
        <div className="mt-2.5 flex items-center gap-1">
          {people.shown.map((p) => (
            <span key={p.id} title={p.name} className="inline-grid size-[22px] cursor-default place-items-center rounded-full border border-surface bg-selected text-[10px] font-semibold text-ink-2">{p.initials}</span>
          ))}
          {people.more && <span title={people.moreNames} className="inline-grid h-[22px] cursor-default place-items-center rounded-full border border-line-strong bg-soft px-1.5 text-[10px] font-semibold text-ink-muted">{people.more}</span>}
        </div>
      )}
      {(task.due || total > 0) && (
        <div className="mt-2.5 flex items-center gap-3 text-meta tabular-nums">
          {task.due && (
            <span className={cn("inline-flex items-center gap-1", overdue ? "text-signal" : "text-ink-muted")}>
              <CalendarDays className="size-3.5 stroke-[1.5]" />{relativeDay(task.due, today)}
            </span>
          )}
          {total > 0 && <span className="inline-flex items-center gap-1 text-ink-muted"><ListChecks className="size-3.5 stroke-[1.5]" />{done}/{total}</span>}
        </div>
      )}
      {total > 0 && <Progress value={(done / total) * 100} className="mt-2" aria-label={`Checklist ${done} de ${total}`} />}
    </div>
  );
}

export function KanbanCard({ task, dim, onOpen }: { task: Task; dim: boolean; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      aria-label={`${task.key} ${task.title}`}
      onClick={() => onOpen(task.id)}
      onKeyDown={(e) => { if (e.key === "Enter") onOpen(task.id); else listeners?.onKeyDown?.(e as never); }}
      className="cursor-grab touch-manipulation rounded-lg active:cursor-grabbing"
    >
      {isDragging ? (
        <div className="grid min-h-[88px] place-items-center rounded-lg border border-dashed border-line-strong bg-soft text-meta text-ink-muted">Soltar aqui</div>
      ) : (
        <CardBody task={task} dim={dim} />
      )}
    </div>
  );
}
