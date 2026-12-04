/** Tipos das tabelas (Kysely). Só tipos portáveis: text, integer, double precision. */
export interface BoardsTable { id: string; name: string; key: string; color: string; position: number; created_at: string }
export interface ColumnsTable { id: string; board_id: string; name: string; color: string; is_done: number; is_blocked: number; position: number }
export interface TasksTable {
  id: string; board_id: string; column_id: string; number: number; title: string; description: string
  priority: number; is_bug: number; due: string | null; done_at: string | null; prev_column_id: string | null
  position: number; created_at: string; updated_at: string
}
export interface TaskTagsTable { task_id: string; tag: string }
export interface PeopleTable { id: string; name: string; name_key: string; created_at: string }
export interface TaskPeopleTable { task_id: string; person_id: string; position: number }
export interface ChecklistItemsTable { id: string; task_id: string; text: string; done: number; position: number }
export interface BoardCountersTable { board_id: string; next_number: number }
export interface SnippetsTable { id: string; kind: string; title: string; lang: string; code: string; created_at: string; updated_at: string }
export interface SnippetTagsTable { snippet_id: string; tag: string }
export interface StandupsTable { id: string; date: string; yesterday: string; today: string; blockers: string; updated_at: string }
export interface VaultItemsTable {
  id: string; type: string; name: string; username: string
  secret_ciphertext: string; secret_iv: string; secret_tag: string
  favorite: number; expires: string | null; created_at: string
}
export interface VaultMetaTable { id: number; salt: string; kdf_params: string; verifier: string }
export interface CopilotUsageTable { id: number; tokens_in: number; tokens_out: number; reset_at: string }
export interface CopilotMessagesTable { id: string; role: string; content: string; tokens: number; created_at: string }

export interface Database {
  boards: BoardsTable
  columns: ColumnsTable
  tasks: TasksTable
  task_tags: TaskTagsTable
  people: PeopleTable
  task_people: TaskPeopleTable
  checklist_items: ChecklistItemsTable
  board_counters: BoardCountersTable
  snippets: SnippetsTable
  snippet_tags: SnippetTagsTable
  standups: StandupsTable
  vault_items: VaultItemsTable
  vault_meta: VaultMetaTable
  copilot_usage: CopilotUsageTable
  copilot_messages: CopilotMessagesTable
}
