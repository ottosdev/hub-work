import { addDays, todayISO } from "@/lib/dates";
import { createDb, type DB } from "./client";
import { migrateToLatest } from "./migrate";
import { deriveKey, encrypt, KDF_PARAMS, makeSalt, makeVerifier } from "../vault/crypto";

const id = () => crypto.randomUUID();
const COLS = [
  { name: "Backlog", color: "stone", done: 0, blocked: 0 },
  { name: "Em progresso", color: "slate", done: 0, blocked: 0 },
  { name: "Revisão", color: "plum", done: 0, blocked: 0 },
  { name: "Bloqueada", color: "ochre", done: 0, blocked: 1 },
  { name: "Concluído", color: "sage", done: 1, blocked: 0 },
] as const;

type T = { col: 0 | 1 | 2 | 4; title: string; desc?: string; p: 1 | 2 | 3; due: number | null; tags?: string[]; check?: [string, boolean][]; doneOffset?: number };

const BOARDS: { name: string; key: string; color: string; start: number; tasks: T[] }[] = [
  {
    name: "Core API", key: "API", color: "slate", start: 140,
    tasks: [
      { col: 1, title: "Corrigir timeout no endpoint de pagamentos", desc: "Requisições acima de 8s retornam 504 no gateway. Investigar pool de conexões e consulta de conciliação.", p: 3, due: -2, tags: ["bug", "pagamentos"], check: [["Reproduzir em staging", true], ["Medir p95 da consulta", false], ["Ajustar pool e publicar", false]] },
      { col: 0, title: "Adicionar rate limit por token", desc: "Limite de 600 req/min por token, com cabeçalhos de quota.", p: 2, due: 3, tags: ["segurança"] },
      { col: 2, title: "Revisar PR do webhook de faturas", desc: "Verificar idempotência e reenvio com backoff.", p: 2, due: 0, tags: ["review"] },
      { col: 0, title: "Documentar contrato do /v2/orders", p: 1, due: 6, tags: ["docs"] },
      { col: 1, title: "Migrar jobs para fila durável", desc: "Aguardando acesso ao broker de homologação.", p: 3, due: 1, tags: ["infra", "bloqueio"], check: [["Escolher broker", true], ["Portar job de e-mails", true], ["Portar job de relatórios", false], ["Remover cron legado", false]] },
      { col: 4, title: "Atualizar dependências críticas", p: 2, due: -1, tags: ["manutenção"], doneOffset: -1 },
      { col: 4, title: "Índice composto em orders(user_id, created_at)", p: 2, due: 0, tags: ["banco"], doneOffset: 0 },
    ],
  },
  {
    name: "Web App", key: "WEB", color: "sage", start: 72,
    tasks: [
      { col: 1, title: "Ajustar layout do checkout no mobile", desc: "Resumo do pedido quebra abaixo de 360px.", p: 2, due: 0, tags: ["ui"], check: [["Revisar grid", true], ["Testar em 320px", false]] },
      { col: 0, title: "Estado vazio na lista de pedidos", p: 1, due: 4, tags: ["ui"] },
      { col: 2, title: "Revisão de acessibilidade do formulário de login", desc: "Foco visível, rótulos e mensagens de erro anunciadas.", p: 3, due: -1, tags: ["a11y"] },
      { col: 4, title: "Trocar fonte do dashboard", p: 1, due: -2, doneOffset: -1 },
      { col: 0, title: "Lazy load das imagens do catálogo", p: 2, due: 9, tags: ["performance"] },
    ],
  },
  {
    name: "Infra", key: "OPS", color: "ochre", start: 31,
    tasks: [
      { col: 1, title: "Renovar certificado TLS do staging", p: 3, due: 0, tags: ["infra"] },
      { col: 0, title: "Rotacionar chaves do bucket de backup", p: 2, due: 2, tags: ["segurança"] },
      { col: 2, title: "Configurar alertas de latência p95", p: 2, due: 5, tags: ["observabilidade"] },
      { col: 0, title: "Reduzir custo de logs do cluster", p: 1, due: null },
      { col: 4, title: "Documentar runbook de failover", p: 2, due: -3, tags: ["docs"], doneOffset: -2 },
    ],
  },
];

const SNIPPETS = [
  { kind: "snippet", title: "Debounce em TypeScript", lang: "ts", tags: ["ts", "util"], code: "export function debounce<T extends (...a: any[]) => void>(fn: T, ms = 250) {\n  let t: ReturnType<typeof setTimeout>;\n  return (...args: Parameters<T>) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n}" },
  { kind: "snippet", title: "Consulta com CTE recursiva", lang: "sql", tags: ["sql", "postgres"], code: "WITH RECURSIVE tree AS (\n  SELECT id, parent_id, name, 1 AS depth\n  FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.parent_id, c.name, t.depth + 1\n  FROM categories c JOIN tree t ON c.parent_id = t.id\n)\nSELECT * FROM tree ORDER BY depth, name;" },
  { kind: "snippet", title: "Dockerfile multi-stage para Node", lang: "dockerfile", tags: ["docker", "node"], code: "FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=build /app/.next ./.next\nCOPY --from=build /app/node_modules ./node_modules\nCOPY package.json .\nCMD [\"npm\", \"start\"]" },
  { kind: "command", title: "Desfazer último commit mantendo alterações", lang: "bash", tags: ["git"], code: "git reset --soft HEAD~1" },
  { kind: "command", title: "Portas em uso no macOS", lang: "bash", tags: ["rede", "macos"], code: "lsof -nP -iTCP -sTCP:LISTEN" },
  { kind: "command", title: "Logs do pod com filtro", lang: "bash", tags: ["k8s"], code: "kubectl logs -f deploy/core-api -n staging --since=15m | grep -i error" },
] as const;

const VAULT = [
  { type: "senha", name: "Painel do provedor cloud", username: "ops@exemplo.test", secret: "demo-Cl0ud!senha-ficticia", exp: 40, fav: 1 },
  { type: "token", name: "Token CI — deploy staging", username: "ci-bot", secret: "ghp_DEMO_ficticio_0000000000000000", exp: 2, fav: 1 },
  { type: "token", name: "API key do gateway de pagamentos (teste)", username: "sandbox", secret: "sk_test_DEMO_ficticio_1111111111", exp: 5, fav: 0 },
  { type: "ssh", name: "Chave SSH do bastion", username: "deploy", secret: "-----BEGIN DEMO KEY-----\nFICTICIO-NAO-USAR\n-----END DEMO KEY-----", exp: 13, fav: 1 },
  { type: "senha", name: "Banco de homologação", username: "app_stg", secret: "demo-Pg-stg-ficticia", exp: 9, fav: 0 },
  { type: "token", name: "Token do registry de pacotes", username: "pkg-reader", secret: "npm_DEMO_ficticio_2222222222", exp: 40, fav: 0 },
  { type: "senha", name: "Painel de monitoramento", username: "admin@exemplo.test", secret: "demo-Mon!tor-ficticia", exp: null, fav: 0 },
  { type: "nota", name: "Códigos de recuperação 2FA", username: "", secret: "DEMO-0000 DEMO-1111 DEMO-2222 (fictícios)", exp: null, fav: 0 },
  { type: "ssh", name: "Chave de deploy do repositório", username: "git", secret: "-----BEGIN DEMO KEY-----\nOUTRA-CHAVE-FICTICIA\n-----END DEMO KEY-----", exp: null, fav: 0 },
] as const;

export const DEMO_PASSWORD = "1234";

export async function seed(db: DB, now = new Date()): Promise<void> {
  const today = todayISO(now);
  const day = (off: number, h = 12) => {
    const d = new Date(now);
    d.setDate(d.getDate() + off);
    d.setHours(h, 0, 0, 0);
    return d.toISOString();
  };
  await db.transaction().execute(async (trx) => {
    for (const t of ["copilot_messages", "copilot_usage", "vault_meta", "vault_items", "standups", "snippet_tags", "snippets", "board_counters", "checklist_items", "task_tags", "task_people", "tasks", "people", "columns", "boards"] as const) {
      await trx.deleteFrom(t).execute();
    }
    let bpos = 1;
    for (const b of BOARDS) {
      const boardId = id();
      await trx.insertInto("boards").values({ id: boardId, name: b.name, key: b.key, color: b.color, position: bpos++ * 1024, created_at: day(-30) }).execute();
      const colIds: string[] = [];
      for (let i = 0; i < COLS.length; i++) {
        const cid = id();
        colIds.push(cid);
        await trx.insertInto("columns").values({ id: cid, board_id: boardId, name: COLS[i].name, color: COLS[i].color, is_done: COLS[i].done, is_blocked: COLS[i].blocked, position: (i + 1) * 1024 }).execute();
      }
      let number = b.start;
      const pos: Record<number, number> = {};
      for (const t of b.tasks) {
        const tid = id();
        pos[t.col] = (pos[t.col] ?? 0) + 1024;
        const done = t.col === 4;
        await trx.insertInto("tasks").values({
          id: tid, board_id: boardId, column_id: colIds[t.col], number: number++, title: t.title, description: t.desc ?? "",
          priority: t.p, is_bug: 0, due: t.due === null ? null : addDays(today, t.due),
          done_at: done ? day(t.doneOffset ?? 0, 11) : null, prev_column_id: done ? colIds[1] : null,
          position: pos[t.col], created_at: day(-14), updated_at: day(0, 8),
        }).execute();
        if (t.tags?.length) await trx.insertInto("task_tags").values(t.tags.map((tag) => ({ task_id: tid, tag }))).execute();
        if (t.check?.length) {
          await trx.insertInto("checklist_items").values(t.check.map(([text, d], i) => ({ id: id(), task_id: tid, text, done: d ? 1 : 0, position: (i + 1) * 1024 }))).execute();
        }
      }
      await trx.insertInto("board_counters").values({ board_id: boardId, next_number: number }).execute();
    }

    for (const s of SNIPPETS) {
      const sid = id();
      await trx.insertInto("snippets").values({ id: sid, kind: s.kind, title: s.title, lang: s.lang, code: s.code, created_at: day(-20), updated_at: day(-5) }).execute();
      await trx.insertInto("snippet_tags").values(s.tags.map((tag) => ({ snippet_id: sid, tag }))).execute();
    }

    await trx.insertInto("standups").values([
      { id: id(), date: addDays(today, -2), yesterday: "- Revisão do PR de rate limit\n- Ajuste de índices em orders", today: "- Migração dos jobs para a fila durável\n- Alinhamento com o time de pagamentos", blockers: "", updated_at: day(-2, 9) },
      { id: id(), date: addDays(today, -1), yesterday: "- Migração dos jobs de e-mail\n- Atualização das dependências críticas", today: "- Corrigir timeout de pagamentos\n- Revisão de acessibilidade do login", blockers: "- Acesso ao broker de homologação ainda pendente", updated_at: day(-1, 9) },
    ]).execute();

    const salt = makeSalt();
    const key = await deriveKey(DEMO_PASSWORD, salt);
    await trx.insertInto("vault_meta").values({ id: 1, salt, kdf_params: KDF_PARAMS, verifier: makeVerifier(key) }).execute();
    for (const v of VAULT) {
      const e = encrypt(key, v.secret);
      await trx.insertInto("vault_items").values({
        id: id(), type: v.type, name: v.name, username: v.username, secret_ciphertext: e.ciphertext, secret_iv: e.iv, secret_tag: e.tag,
        favorite: v.fav, expires: v.exp === null ? null : addDays(today, v.exp), created_at: day(-40),
      }).execute();
    }
    await trx.insertInto("copilot_usage").values({ id: 1, tokens_in: 0, tokens_out: 0, reset_at: day(0, 8) }).execute();
  });
}

if (require.main === module) {
  (async () => {
    const db = createDb();
    await migrateToLatest(db);
    await seed(db);
    console.log("✓ seed concluído (senha demo do cofre: 1234)");
    await db.destroy();
  })().catch((e) => { console.error(e); process.exit(1); });
}
