import { addDays, todayISO } from "@/lib/dates";
import type { Repositories } from "../repositories";
import { loadTasksWithBoard } from "./today";

const line = (t: { key: string; title: string }) => `- ${t.key} ${t.title}`;

/** "Preencher pelas tarefas": ontem = concluídas na última data de trabalho; hoje = abertas de hoje/em andamento; bloqueios = tag "bloqueio". */
export async function suggestStandup(repos: Repositories, now = new Date()) {
  const today = todayISO(now);
  const { tasks, boards } = await loadTasksWithBoard(repos);
  const doneByDay = new Map<string, typeof tasks>();
  for (const t of tasks) {
    if (!t.doneAt) continue;
    const day = todayISO(new Date(t.doneAt));
    if (day >= today) continue;
    doneByDay.set(day, [...(doneByDay.get(day) ?? []), t]);
  }
  const yDay = addDays(today, -1);
  const lastDay = doneByDay.has(yDay) ? yDay : [...doneByDay.keys()].sort().pop();
  const yesterday = (lastDay ? doneByDay.get(lastDay)! : []).map(line);

  const doingCols = new Set(boards.flatMap((b) => b.columns.filter((c) => !c.isDone && b.columns.indexOf(c) > 0).map((c) => c.id)));
  const open = tasks.filter((t) => !t.doneAt);
  const todayList = open.filter((t) => (t.due && t.due <= today) || doingCols.has(t.columnId)).sort((a, b) => b.priority - a.priority);
  const blockers = open.filter((t) => t.tags.includes("bloqueio")).map((t) => `- ${t.key} ${t.title}`);
  return { yesterday: yesterday.join("\n"), today: todayList.map(line).join("\n"), blockers: blockers.join("\n") };
}
