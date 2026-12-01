"use client";
import { Bug } from "lucide-react";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { relativeDay } from "@/lib/dates";
import type { TaskWithBoard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Dot } from "./Dot";
import { PriorityBars } from "./PriorityBars";

export function TaskRow({ task, today, onToggle }: { task: TaskWithBoard; today: string; onToggle: (id: string) => void }) {
  const overdue = !!task.due && task.due < today && !task.doneAt;
  return (
    <li className="group flex items-center gap-3 border-b border-line px-3 py-2 last:border-b-0 hover:bg-hover animate-rise">
      <Checkbox checked={!!task.doneAt} onCheckedChange={() => onToggle(task.id)} aria-label={`Concluir ${task.title}`} />
      <Link href={`/quadros/${task.boardId}?tarefa=${task.id}`} className="min-w-0 flex-1 truncate text-body text-ink hover:underline underline-offset-2">
        {task.title}
      </Link>
      {task.isBug && <Bug className="size-3.5 shrink-0 stroke-[1.5] text-ink-2" aria-label="Bug" />}
      <PriorityBars priority={task.priority} />
      <span className="flex w-[76px] shrink-0 items-center gap-1.5 font-mono text-meta text-ink-muted">
        <Dot color={task.boardColor} />
        {task.key}
      </span>
      <span className={cn("w-[72px] shrink-0 text-right text-meta tabular-nums", overdue ? "text-signal" : "text-ink-muted")}>
        {task.due ? relativeDay(task.due, today) : "sem prazo"}
      </span>
    </li>
  );
}
