/** DTOs compartilhados entre servidor e cliente. Sem imports de servidor. */
export type Priority = 1 | 2 | 3;

export interface Column { id: string; boardId: string; name: string; color: string; isDone: boolean; isBlocked: boolean; position: number }
export interface Board { id: string; name: string; key: string; color: string; position: number; createdAt: string; columns: Column[] }
export interface Person { id: string; name: string }
export interface ChecklistItem { id: string; text: string; done: boolean; position: number }
export interface Task {
  id: string; boardId: string; columnId: string; number: number; key: string
  title: string; description: string; priority: Priority; isBug: boolean; due: string | null
  doneAt: string | null; prevColumnId: string | null; position: number
  createdAt: string; updatedAt: string; tags: string[]; people: Person[]; checklist: ChecklistItem[]
}
export interface TaskWithBoard extends Task { boardKey: string; boardName: string; boardColor: string }

export type SnippetKind = "snippet" | "command";
export interface Snippet { id: string; kind: SnippetKind; title: string; lang: string; code: string; tags: string[]; createdAt: string; updatedAt: string }

export interface Standup { id: string; date: string; yesterday: string; today: string; blockers: string; updatedAt: string }

export type VaultType = "senha" | "token" | "ssh" | "nota";
export interface VaultItem { id: string; type: VaultType; name: string; username: string; favorite: boolean; expires: string | null; createdAt: string }
export interface VaultStatus { initialized: boolean; unlocked: boolean; idleMs: number }

export interface CopilotUsage { tokensIn: number; tokensOut: number; resetAt: string; costUsd: number; limit: number; remaining: number }
export interface CopilotMessage { id: string; role: "user" | "assistant"; content: string; tokens: number; createdAt: string }
export interface CopilotCard { type: "task"; taskId: string; boardId: string; key: string; title: string; due: string | null }
export interface CopilotReply { reply: string; card?: CopilotCard; usage: CopilotUsage }

export interface BoardSummary {
  id: string; name: string; key: string; color: string
  open: number; done: number; total: number; pct: number; overdue: number
  columns: { id: string; name: string; color: string; count: number; isDone: boolean }[]
}

export interface TodayData {
  date: string
  overdue: TaskWithBoard[]
  today: TaskWithBoard[]
  next7: TaskWithBoard[]
  ring: { done: number; total: number; pct: number }
  expiring: { id: string; name: string; type: VaultType; expires: string; daysLeft: number }[]
  boards: BoardSummary[]
  openCount: number
}
export interface ApiError { error: string; code: string }
