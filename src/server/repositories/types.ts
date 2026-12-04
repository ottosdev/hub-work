import type {
  Board, Column, CopilotMessage, CopilotUsage, Person, Snippet, SnippetKind, Standup, Task, VaultItem, VaultType,
} from "@/lib/types";

export interface TaskInput {
  boardId: string; columnId?: string; title: string; description?: string; priority?: number; isBug?: boolean
  due?: string | null; tags?: string[]; people?: string[]; checklist?: { text: string; done?: boolean }[]
}
export interface TaskPatch {
  title?: string; description?: string; priority?: number; isBug?: boolean; due?: string | null; columnId?: string
  tags?: string[]; people?: string[]; checklist?: { id?: string; text: string; done: boolean }[]
}
export interface MoveInput { columnId: string; beforeId?: string; afterId?: string }

export interface BoardRepository {
  list(): Promise<Board[]>
  get(id: string): Promise<Board | null>
  create(input: { name: string; key: string; color: string }): Promise<Board>
  updateColumn(id: string, patch: { name?: string; color?: string }): Promise<Column | null>
}
export interface TaskRepository {
  list(filter?: { boardId?: string }): Promise<Task[]>
  get(id: string): Promise<Task | null>
  create(input: TaskInput): Promise<Task>
  update(id: string, patch: TaskPatch): Promise<Task | null>
  move(id: string, input: MoveInput): Promise<Task | null>
  toggleDone(id: string): Promise<Task | null>
  delete(id: string): Promise<boolean>
}
export interface PersonRepository {
  list(): Promise<Person[]>
}
export interface SnippetInput { kind: SnippetKind; title: string; lang: string; code: string; tags: string[] }
export interface SnippetRepository {
  list(filter?: { kind?: SnippetKind }): Promise<Snippet[]>
  get(id: string): Promise<Snippet | null>
  create(input: SnippetInput): Promise<Snippet>
  update(id: string, input: Partial<SnippetInput>): Promise<Snippet | null>
  delete(id: string): Promise<boolean>
}
export interface StandupRepository {
  list(limit?: number): Promise<Standup[]>
  getByDate(date: string): Promise<Standup | null>
  upsert(input: { date: string; yesterday: string; today: string; blockers: string }): Promise<Standup>
}
export interface VaultMeta { salt: string; kdfParams: string; verifier: string }
export interface VaultSecretRow { ciphertext: string; iv: string; tag: string }
export interface VaultRepository {
  getMeta(): Promise<VaultMeta | null>
  setMeta(meta: VaultMeta): Promise<void>
  list(): Promise<VaultItem[]>
  create(input: { type: VaultType; name: string; username: string; expires: string | null; favorite?: boolean } & VaultSecretRow): Promise<VaultItem>
  getSecret(id: string): Promise<VaultSecretRow | null>
  setFavorite(id: string, favorite: boolean): Promise<VaultItem | null>
  delete(id: string): Promise<boolean>
}
export interface CopilotUsageRepository {
  getUsage(): Promise<CopilotUsage>
  addUsage(tokensIn: number, tokensOut: number): Promise<CopilotUsage>
  reset(): Promise<CopilotUsage>
  addMessage(m: { role: "user" | "assistant"; content: string; tokens: number }): Promise<CopilotMessage>
  listMessages(limit?: number): Promise<CopilotMessage[]>
}
export interface Repositories {
  boards: BoardRepository
  tasks: TaskRepository
  people: PersonRepository
  snippets: SnippetRepository
  standups: StandupRepository
  vault: VaultRepository
  copilot: CopilotUsageRepository
}
