"use client";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { computePosition } from "./position";
import type {
  Board, BoardSummary, Column, CopilotMessage, CopilotReply, CopilotUsage, Person, Snippet, SnippetKind, Standup, Task, TodayData,
  VaultItem, VaultStatus, VaultType,
} from "./types";

export const qk = {
  boards: ["boards"] as const,
  tasks: (boardId?: string) => ["tasks", boardId ?? "all"] as const,
  today: ["today"] as const,
  projects: ["projects"] as const,
  people: ["people"] as const,
  snippets: ["snippets"] as const,
  standups: ["standups"] as const,
  vaultStatus: ["vault", "status"] as const,
  vault: ["vault", "items"] as const,
  copilot: ["copilot"] as const,
};

export type BoardWithOpen = Board & { open: number };
export const useBoards = () => useQuery({ queryKey: qk.boards, queryFn: () => api<BoardWithOpen[]>("/boards") });
export function useCreateBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { name: string; key: string; color: string }) => api<Board>("/boards", { method: "POST", body: b }),
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: qk.boards }), qc.invalidateQueries({ queryKey: qk.projects }), qc.invalidateQueries({ queryKey: qk.today })]),
  });
}
export const useTasks = (boardId?: string) =>
  useQuery({ queryKey: qk.tasks(boardId), queryFn: () => api<Task[]>(`/tasks${boardId ? `?boardId=${boardId}` : ""}`) });
export const usePeople = () => useQuery({ queryKey: qk.people, queryFn: () => api<Person[]>("/people") });
export const useToday = () => useQuery({ queryKey: qk.today, queryFn: () => api<TodayData>("/today") });
export const useProjects = () => useQuery({ queryKey: qk.projects, queryFn: () => api<BoardSummary[]>("/projects/summary") });

const invalidateWork = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: ["tasks"] }), qc.invalidateQueries({ queryKey: qk.today }), qc.invalidateQueries({ queryKey: qk.boards }), qc.invalidateQueries({ queryKey: qk.projects }), qc.invalidateQueries({ queryKey: qk.people })]);

export interface NewTask { boardId: string; columnId?: string; title: string; description?: string; priority?: number; isBug?: boolean; due?: string | null; tags?: string[]; people?: string[]; checklist?: { text: string; done?: boolean }[] }
export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (t: NewTask) => api<Task>("/tasks", { method: "POST", body: t }), onSettled: () => invalidateWork(qc) });
}
export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...patch }: { id: string; title?: string; description?: string; priority?: number; isBug?: boolean; due?: string | null; columnId?: string; tags?: string[]; people?: string[]; checklist?: { id?: string; text: string; done: boolean }[] }) =>
      api<Task>(`/tasks/${id}`, { method: "PATCH", body: patch }),
    onSettled: () => invalidateWork(qc),
  });
}
export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api(`/tasks/${id}`, { method: "DELETE" }), onSettled: () => invalidateWork(qc) });
}

type Snap = [readonly unknown[], Task[] | undefined][];

export function useToggleDone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<Task>(`/tasks/${id}/toggle-done`, { method: "POST" }),
    onMutate: async (id) => {
      await Promise.all([qc.cancelQueries({ queryKey: ["tasks"] }), qc.cancelQueries({ queryKey: qk.today })]);
      const prevToday = qc.getQueryData<TodayData>(qk.today);
      const prevTasks = qc.getQueriesData<Task[]>({ queryKey: ["tasks"] }) as Snap;
      if (prevToday) {
        const inList = [...prevToday.overdue, ...prevToday.today, ...prevToday.next7].some((t) => t.id === id);
        const dueNow = [...prevToday.overdue, ...prevToday.today].some((t) => t.id === id);
        const done = prevToday.ring.done + (dueNow ? 1 : 0);
        qc.setQueryData<TodayData>(qk.today, {
          ...prevToday,
          overdue: prevToday.overdue.filter((t) => t.id !== id),
          today: prevToday.today.filter((t) => t.id !== id),
          next7: prevToday.next7.filter((t) => t.id !== id),
          openCount: prevToday.openCount - (inList ? 1 : 0),
          ring: { done, total: prevToday.ring.total, pct: prevToday.ring.total ? Math.round((done / prevToday.ring.total) * 100) : 0 },
        });
      }
      qc.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => old?.map((t) => (t.id === id ? { ...t, doneAt: t.doneAt ? null : new Date().toISOString() } : t)));
      return { prevToday, prevTasks };
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.prevToday) qc.setQueryData(qk.today, ctx.prevToday);
      ctx?.prevTasks.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => invalidateWork(qc),
  });
}

export function useMoveTask(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, columnId, beforeId, afterId }: { id: string; columnId: string; beforeId?: string; afterId?: string }) =>
      api<Task>(`/tasks/${id}/move`, { method: "PATCH", body: { columnId, beforeId, afterId } }),
    onMutate: async ({ id, columnId, beforeId, afterId }) => {
      await qc.cancelQueries({ queryKey: qk.tasks(boardId) });
      const prev = qc.getQueryData<Task[]>(qk.tasks(boardId));
      const col = qc.getQueryData<BoardWithOpen[]>(qk.boards)?.find((b) => b.id === boardId)?.columns.find((c) => c.id === columnId);
      if (prev) {
        const siblings = prev.filter((t) => t.columnId === columnId && t.id !== id).sort((a, b) => a.position - b.position);
        const position = computePosition(siblings, beforeId, afterId);
        qc.setQueryData<Task[]>(qk.tasks(boardId), prev.map((t) => {
          if (t.id !== id) return t;
          const wasDone = !!t.doneAt;
          const nowDone = !!col?.isDone;
          return { ...t, columnId, position, doneAt: nowDone ? (wasDone ? t.doneAt : new Date().toISOString()) : null };
        }));
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.tasks(boardId), ctx.prev),
    onSettled: () => invalidateWork(qc),
  });
}

export function useUpdateColumn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...patch }: { id: string; name?: string; color?: string }) => api<Column>(`/columns/${id}`, { method: "PATCH", body: patch }),
    onMutate: async ({ id, ...patch }) => {
      await qc.cancelQueries({ queryKey: qk.boards });
      const prev = qc.getQueryData<BoardWithOpen[]>(qk.boards);
      qc.setQueryData<BoardWithOpen[]>(qk.boards, prev?.map((b) => ({ ...b, columns: b.columns.map((c) => (c.id === id ? { ...c, ...patch } : c)) })));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.boards, ctx.prev),
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: qk.boards }), qc.invalidateQueries({ queryKey: qk.projects })]),
  });
}

/* Snippets */
export const useSnippets = () => useQuery({ queryKey: qk.snippets, queryFn: () => api<Snippet[]>("/snippets") });
export type SnippetDraft = { kind: SnippetKind; title: string; lang: string; code: string; tags: string[] };
export function useSaveSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...d }: { id?: string } & SnippetDraft) => (id ? api<Snippet>(`/snippets/${id}`, { method: "PATCH", body: d }) : api<Snippet>("/snippets", { method: "POST", body: d })),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.snippets }),
  });
}
export function useDeleteSnippet() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api(`/snippets/${id}`, { method: "DELETE" }), onSettled: () => qc.invalidateQueries({ queryKey: qk.snippets }) });
}

/* Stand-up */
export const useStandups = () => useQuery({ queryKey: qk.standups, queryFn: () => api<Standup[]>("/standups") });
export function useSaveStandup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: { date: string; yesterday: string; today: string; blockers: string }) => api<Standup>("/standups", { method: "PUT", body: s }),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.standups }),
  });
}

/* Cofre */
export const useVaultStatus = () => useQuery({ queryKey: qk.vaultStatus, queryFn: () => api<VaultStatus>("/vault/status"), refetchInterval: 30_000 });
export const useVaultItems = (enabled: boolean) => useQuery({ queryKey: qk.vault, queryFn: () => api<VaultItem[]>("/vault"), enabled, retry: false });
export function useUnlockVault() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => api<VaultStatus>("/vault/unlock", { method: "POST", body: { password } }),
    onSuccess: (s) => { qc.setQueryData(qk.vaultStatus, s); qc.invalidateQueries({ queryKey: qk.vault }); },
  });
}
export function useLockVault() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<VaultStatus>("/vault/lock", { method: "POST" }),
    onSuccess: (s) => { qc.setQueryData(qk.vaultStatus, s); qc.removeQueries({ queryKey: qk.vault }); },
  });
}
export function useFavoriteVault() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, favorite }: { id: string; favorite: boolean }) => api<VaultItem>(`/vault/${id}`, { method: "PATCH", body: { favorite } }),
    onMutate: async ({ id, favorite }) => {
      await qc.cancelQueries({ queryKey: qk.vault });
      const prev = qc.getQueryData<VaultItem[]>(qk.vault);
      qc.setQueryData<VaultItem[]>(qk.vault, prev?.map((v) => (v.id === id ? { ...v, favorite } : v)));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(qk.vault, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.vault }),
  });
}
export function useCreateVaultItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { type: VaultType; name: string; username: string; secret: string; expires: string | null }) => api<VaultItem>("/vault", { method: "POST", body: v }),
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: qk.vault }), qc.invalidateQueries({ queryKey: qk.today })]),
  });
}
export function useDeleteVaultItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/vault/${id}`, { method: "DELETE" }),
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: qk.vault }), qc.invalidateQueries({ queryKey: qk.today })]),
  });
}
export const revealSecret = (id: string) => api<{ secret: string }>(`/vault/${id}/reveal`, { method: "POST" }).then((r) => r.secret);

/* Copilot */
export const useCopilot = () => useQuery({ queryKey: qk.copilot, queryFn: () => api<{ messages: CopilotMessage[]; usage: CopilotUsage; model: string }>("/copilot") });
export function useSendCopilot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (message: string) => api<CopilotReply>("/copilot", { method: "POST", body: { message } }),
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: qk.copilot }), invalidateWork(qc)]),
  });
}
