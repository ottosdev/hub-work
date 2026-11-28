import { addDays, diffDays, todayISO } from "@/lib/dates";
import type { BoardSummary, Task, TaskWithBoard, TodayData } from "@/lib/types";
import type { Repositories } from "../repositories";

export async function loadTasksWithBoard(repos: Repositories): Promise<{ tasks: TaskWithBoard[]; boards: Awaited<ReturnType<Repositories["boards"]["list"]>> }> {
  const [boards, tasks] = await Promise.all([repos.boards.list(), repos.tasks.list()]);
  const bm = new Map(boards.map((b) => [b.id, b]));
  return {
    boards,
    tasks: tasks.map((t: Task) => ({ ...t, boardKey: bm.get(t.boardId)!.key, boardName: bm.get(t.boardId)!.name, boardColor: bm.get(t.boardId)!.color })),
  };
}

export function summarizeBoards(boards: Awaited<ReturnType<Repositories["boards"]["list"]>>, tasks: Task[], today: string): BoardSummary[] {
  return boards.map((b) => {
    const mine = tasks.filter((t) => t.boardId === b.id);
    const done = mine.filter((t) => t.doneAt).length;
    const open = mine.length - done;
    return {
      id: b.id, name: b.name, key: b.key, color: b.color, open, done, total: mine.length,
      pct: mine.length ? Math.round((done / mine.length) * 100) : 0,
      overdue: mine.filter((t) => !t.doneAt && t.due && t.due < today).length,
      columns: b.columns.map((c) => ({ id: c.id, name: c.name, color: c.color, isDone: c.isDone, count: mine.filter((t) => t.columnId === c.id).length })),
    };
  });
}

export async function buildToday(repos: Repositories, now: Date = new Date()): Promise<TodayData> {
  const today = todayISO(now);
  const { tasks, boards } = await loadTasksWithBoard(repos);
  const open = tasks.filter((t) => !t.doneAt);
  const byDue = (a: TaskWithBoard, b: TaskWithBoard) => (a.due ?? "").localeCompare(b.due ?? "") || b.priority - a.priority;
  const overdue = open.filter((t) => t.due && t.due < today).sort(byDue);
  const dueToday = open.filter((t) => t.due === today).sort(byDue);
  const limit = addDays(today, 7);
  const next7 = open.filter((t) => t.due && t.due > today && t.due <= limit).sort(byDue);

  const doneToday = tasks.filter((t) => t.doneAt && localDay(t.doneAt) === today).length;
  const planned = overdue.length + dueToday.length + doneToday;
  const ring = { done: doneToday, total: planned, pct: planned ? Math.round((doneToday / planned) * 100) : 0 };

  const vault = await repos.vault.list();
  const expiring = vault
    .filter((v) => v.expires && diffDays(v.expires, today) <= 14 && diffDays(v.expires, today) >= -30)
    .map((v) => ({ id: v.id, name: v.name, type: v.type, expires: v.expires as string, daysLeft: diffDays(v.expires as string, today) }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  return { date: today, overdue, today: dueToday, next7, ring, expiring, boards: summarizeBoards(boards, tasks, today), openCount: open.length };
}

function localDay(iso: string): string {
  const d = new Date(iso);
  return todayISO(d);
}
