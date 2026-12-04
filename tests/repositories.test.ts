import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addDays, todayISO } from "@/lib/dates";
import type { DB } from "@/server/db/client";
import { createRepositories, type Repositories } from "@/server/repositories";
import { computePosition } from "@/server/repositories/kysely/tasks";
import { buildToday } from "@/server/services/today";
import { suggestStandup } from "@/server/services/standup";
import { checkVerifier, decrypt, deriveKey, encrypt, makeSalt, makeVerifier } from "@/server/vault/crypto";
import { parseCreate } from "@/server/copilot/mock";
import { runCopilot } from "@/server/copilot";
import { makeSeeded } from "./helpers";

let db: DB;
let repos: Repositories;
beforeAll(async () => ({ db, repos } = await makeSeeded()));
afterAll(async () => { await db.destroy(); });

describe("tasks", () => {
  it("gera chaves sequenciais por quadro dentro da transação", async () => {
    const [api] = await repos.boards.list();
    const a = await repos.tasks.create({ boardId: api.id, title: "Primeira" });
    const b = await repos.tasks.create({ boardId: api.id, title: "Segunda", tags: ["x", "x", " y "], checklist: [{ text: "um" }, { text: "dois", done: true }] });
    expect(a.key).toBe("API-147");
    expect(b.number).toBe(a.number + 1);
    expect(b.tags).toEqual(["x", "y"]);
    expect(b.checklist.map((c) => c.done)).toEqual([false, true]);
    expect(a.columnId).toBe(api.columns[0].id);
  });

  it("calcula posições entre vizinhos", () => {
    const s = [{ id: "a", position: 1024 }, { id: "b", position: 2048 }];
    expect(computePosition(s, "b")).toBe(1536);
    expect(computePosition(s, "a")).toBe(0);
    expect(computePosition(s, undefined, "b")).toBe(3072);
    expect(computePosition(s)).toBe(3072);
    expect(computePosition([])).toBe(1024);
  });

  it("move entre colunas tratando done_at e posição", async () => {
    const [api] = await repos.boards.list();
    const [backlog, doing, , , done] = api.columns;
    const t = await repos.tasks.create({ boardId: api.id, title: "Mover" });
    const inDoing = await repos.tasks.list({ boardId: api.id });
    const ref = inDoing.find((x) => x.columnId === doing.id)!;
    const m1 = (await repos.tasks.move(t.id, { columnId: doing.id, beforeId: ref.id }))!;
    expect(m1.columnId).toBe(doing.id);
    expect(m1.position).toBeLessThan(ref.position);
    expect(m1.doneAt).toBeNull();
    const m2 = (await repos.tasks.move(t.id, { columnId: done.id }))!;
    expect(m2.doneAt).not.toBeNull();
    expect(m2.prevColumnId).toBe(doing.id);
    const m3 = (await repos.tasks.move(t.id, { columnId: backlog.id }))!;
    expect(m3.doneAt).toBeNull();
  });

  it("rejeita coluna de outro quadro", async () => {
    const [api, web] = await repos.boards.list();
    const t = (await repos.tasks.list({ boardId: api.id }))[0];
    await expect(repos.tasks.move(t.id, { columnId: web.columns[0].id })).rejects.toThrow();
  });

  it("toggle-done conclui e volta para a coluna anterior", async () => {
    const [api] = await repos.boards.list();
    const t = await repos.tasks.create({ boardId: api.id, title: "Alternar", columnId: api.columns[1].id });
    const done = (await repos.tasks.toggleDone(t.id))!;
    expect(done.doneAt).not.toBeNull();
    expect(done.columnId).toBe(api.columns[4].id);
    const back = (await repos.tasks.toggleDone(t.id))!;
    expect(back.doneAt).toBeNull();
    expect(back.columnId).toBe(api.columns[1].id);
  });

  it("marca e desmarca bug na criação e na edição", async () => {
    const [api] = await repos.boards.list();
    const t = await repos.tasks.create({ boardId: api.id, title: "Quebrou", isBug: true });
    expect(t.isBug).toBe(true);
    expect((await repos.tasks.create({ boardId: api.id, title: "Normal" })).isBug).toBe(false);
    expect((await repos.tasks.update(t.id, { isBug: false }))!.isBug).toBe(false);
    expect((await repos.tasks.update(t.id, { title: "Ainda" }))!.isBug).toBe(false);
  });

  it("atualiza tags e checklist e exclui em cascata", async () => {
    const [api] = await repos.boards.list();
    const t = await repos.tasks.create({ boardId: api.id, title: "Editar" });
    const u = (await repos.tasks.update(t.id, { title: "Editado", priority: 3, due: "2030-01-02", tags: ["a"], checklist: [{ text: "i", done: true }] }))!;
    expect(u).toMatchObject({ title: "Editado", priority: 3, due: "2030-01-02", tags: ["a"] });
    expect(u.checklist).toHaveLength(1);
    expect(await repos.tasks.delete(t.id)).toBe(true);
    expect(await repos.tasks.get(t.id)).toBeNull();
    const left = await db.selectFrom("checklist_items").select("id").where("task_id", "=", t.id).execute();
    expect(left).toHaveLength(0);
  });
});

describe("snippets e standups", () => {
  it("cria, filtra, edita e remove snippets", async () => {
    const s = await repos.snippets.create({ kind: "command", title: "ls", lang: "bash", code: "ls -la", tags: ["sh"] });
    expect((await repos.snippets.list({ kind: "command" })).some((x) => x.id === s.id)).toBe(true);
    const u = (await repos.snippets.update(s.id, { title: "ls tudo", tags: ["a", "b"] }))!;
    expect(u.title).toBe("ls tudo");
    expect(u.tags).toEqual(["a", "b"]);
    expect(await repos.snippets.delete(s.id)).toBe(true);
  });
  it("upsert de stand-up por data", async () => {
    const date = "2031-05-05";
    await repos.standups.upsert({ date, yesterday: "a", today: "b", blockers: "" });
    const u = await repos.standups.upsert({ date, yesterday: "a2", today: "b", blockers: "c" });
    expect(u.yesterday).toBe("a2");
    expect((await repos.standups.list()).filter((s) => s.date === date)).toHaveLength(1);
  });
  it("sugere stand-up pelas tarefas", async () => {
    const s = await suggestStandup(repos);
    expect(s.yesterday).toContain("API-");
    expect(s.blockers).toContain("Migrar jobs");
  });
});

describe("cofre", () => {
  it("cifra e decifra com AES-256-GCM e rejeita senha errada", async () => {
    const salt = makeSalt();
    const key = await deriveKey("1234", salt);
    const verifier = makeVerifier(key);
    expect(checkVerifier(key, verifier)).toBe(true);
    expect(checkVerifier(await deriveKey("0000", salt), verifier)).toBe(false);
    const enc = encrypt(key, "segredo");
    expect(enc.ciphertext).not.toContain("segredo");
    expect(decrypt(key, enc)).toBe("segredo");
    expect(() => decrypt(await_key_wrong(key), enc)).toThrow();
  });
  it("a listagem nunca traz segredos e a semente abre com 1234", async () => {
    const items = await repos.vault.list();
    expect(items).toHaveLength(9);
    for (const i of items) expect(Object.keys(i)).not.toContain("secret");
    const meta = (await repos.vault.getMeta())!;
    const key = await deriveKey("1234", meta.salt, meta.kdfParams);
    expect(checkVerifier(key, meta.verifier)).toBe(true);
    const row = (await repos.vault.getSecret(items[0].id))!;
    expect(decrypt(key, row).length).toBeGreaterThan(3);
  });
});
function await_key_wrong(k: Buffer) { const w = Buffer.from(k); w[0] ^= 0xff; return w; }

describe("hoje e copilot", () => {
  it("monta atrasadas, hoje, próximos 7 dias e tokens vencendo", async () => {
    const d = await buildToday(repos);
    const today = todayISO();
    expect(d.overdue.every((t) => t.due! < today && !t.doneAt)).toBe(true);
    expect(d.today.every((t) => t.due === today)).toBe(true);
    expect(d.next7.every((t) => t.due! > today && t.due! <= addDays(today, 7))).toBe(true);
    expect(d.expiring.map((e) => e.daysLeft)).toEqual([2, 5, 9, 13]);
    expect(d.boards).toHaveLength(3);
    expect(d.ring.total).toBeGreaterThan(0);
  });
  it("interpreta criação com acentos", () => {
    const p = parseCreate("Criar atividade: revisar PR do webhook amanhã urgente no WEB")!;
    expect(p.due).toBe(addDays(todayISO(), 1));
    expect(p.boardKey).toBe("WEB");
    expect(p.priority).toBe(3);
    expect(p.title).toBe("Revisar PR do webhook");
    expect(parseCreate("bom dia")).toBeNull();
  });
  it("cria atividade, lê resumo e contabiliza tokens", async () => {
    const r = await runCopilot(repos, "crie uma tarefa para ajustar logs hoje");
    expect(r.card?.title).toBe("Ajustar logs");
    expect((await repos.tasks.get(r.card!.taskId))?.due).toBe(todayISO());
    const s = await runCopilot(repos, "ler resumo");
    expect(s.reply).toContain("atrasada");
    expect(s.usage.tokensIn).toBeGreaterThan(128);
    expect(s.usage.remaining).toBe(s.usage.limit - s.usage.tokensIn - s.usage.tokensOut);
    expect(s.usage.costUsd).toBeGreaterThan(0);
    const z = await repos.copilot.reset();
    expect(z.tokensIn + z.tokensOut).toBe(0);
  });
});
