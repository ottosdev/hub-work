import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PATCH as taskPatch } from "@/app/api/tasks/[id]/route";
import { POST as tasksPost } from "@/app/api/tasks/route";
import type { DB } from "@/server/db/client";
import { createRepositories, type Repositories } from "@/server/repositories";
import { makeDb } from "./helpers";

const g = globalThis as unknown as { __workhubRepos?: Repositories };

let db: DB;
let repos: Repositories;
let boardId: string;

beforeEach(async () => {
  db = await makeDb();
  repos = createRepositories(db);
  g.__workhubRepos = repos;
  boardId = (await repos.boards.create({ name: "API", key: "API", color: "slate" })).id;
});
afterEach(async () => { await db.destroy(); });

const names = (t: { people: { name: string }[] }) => t.people.map((p) => p.name);

/* ======================= T-15 · pessoas no repositório ======================= */
describe("pessoas da atividade (repositório)", () => {
  it("AC-13 criar atividade com Ana e Bruno com a lista de pessoas vazia", async () => {
    expect(await repos.people.list()).toEqual([]);
    const t = await repos.tasks.create({ boardId, title: "Ajustar timeout", people: ["Ana", "Bruno"] });
    expect(names(t)).toEqual(["Ana", "Bruno"]);
    // após recarregar
    expect(names((await repos.tasks.get(t.id))!)).toEqual(["Ana", "Bruno"]);
    expect(names((await repos.tasks.list({ boardId })).find((x) => x.id === t.id)!)).toEqual(["Ana", "Bruno"]);
    expect((await repos.people.list()).map((p) => p.name)).toEqual(["Ana", "Bruno"]);
  });

  it("AC-14 atividade sem pessoas é criada normalmente", async () => {
    const t = await repos.tasks.create({ boardId, title: "Sem dono" });
    expect(t.title).toBe("Sem dono");
    expect(t.people).toEqual([]);
    expect(await repos.people.list()).toEqual([]);
    const t2 = await repos.tasks.create({ boardId, title: "Sem dono 2", people: [] });
    expect(t2.people).toEqual([]);
  });

  it("AC-15 editar: remover Ana, adicionar Carla; Ana continua na lista de pessoas", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const updated = (await repos.tasks.update(t.id, { people: ["Carla"] }))!;
    expect(names(updated)).toEqual(["Carla"]);
    expect(names((await repos.tasks.get(t.id))!)).toEqual(["Carla"]);
    expect((await repos.people.list()).map((p) => p.name)).toEqual(["Ana", "Carla"]);
  });

  it("AC-15 editar sem enviar people não mexe nas pessoas; lista vazia remove todas", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana", "Bruno"] });
    expect(names((await repos.tasks.update(t.id, { title: "Novo título" }))!)).toEqual(["Ana", "Bruno"]);
    expect((await repos.tasks.update(t.id, { people: [] }))!.people).toEqual([]);
    expect((await repos.people.list()).map((p) => p.name)).toEqual(["Ana", "Bruno"]);
  });

  it("AC-16 reaproveitar pessoa já cadastrada: mesma pessoa, lista com uma só Ana", async () => {
    const t1 = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const t2 = await repos.tasks.create({ boardId, title: "API-13", people: ["Ana"] });
    expect(t2.people[0].id).toBe(t1.people[0].id);
    expect((await repos.people.list()).filter((p) => p.name === "Ana")).toHaveLength(1);
    expect(await repos.people.list()).toHaveLength(1);
  });

  it("AC-16 digitada 'ana' reaproveita a Ana existente, com o nome da primeira vez", async () => {
    const t1 = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const t2 = await repos.tasks.create({ boardId, title: "API-13", people: ["ana"] });
    expect(t2.people[0].id).toBe(t1.people[0].id);
    expect(names(t2)).toEqual(["Ana"]);
    const t3 = await repos.tasks.create({ boardId, title: "API-14", people: ["  ANA  "] });
    expect(t3.people[0].id).toBe(t1.people[0].id);
    expect(await repos.people.list()).toHaveLength(1);
  });

  it("AC-16 na edição também reaproveita a pessoa existente", async () => {
    const a = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const b = await repos.tasks.create({ boardId, title: "API-13" });
    const upd = (await repos.tasks.update(b.id, { people: ["ana"] }))!;
    expect(upd.people[0].id).toBe(a.people[0].id);
    expect(await repos.people.list()).toHaveLength(1);
  });

  it("AC-17 pessoa repetida na mesma atividade aparece uma vez só", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12" });
    const upd = (await repos.tasks.update(t.id, { people: ["Ana", "Ana"] }))!;
    expect(names(upd)).toEqual(["Ana"]);
    const upd2 = (await repos.tasks.update(t.id, { people: ["Ana", "ana", " Ana "] }))!;
    expect(names(upd2)).toEqual(["Ana"]);
    const c = await repos.tasks.create({ boardId, title: "API-13", people: ["Bruno", "Bruno"] });
    expect(names(c)).toEqual(["Bruno"]);
    expect(await repos.people.list()).toHaveLength(2);
  });

  it("AC-17 Q5 'Ana' e 'Aná' ficam duas pessoas (acentos contam)", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana", "Aná"] });
    expect(names(t)).toEqual(["Ana", "Aná"]);
    expect(t.people[0].id).not.toBe(t.people[1].id);
    expect((await repos.people.list()).map((p) => p.name).sort()).toEqual(["Ana", "Aná"]);
  });

  it("AC-13 a ordem de inclusão é preservada ao criar, recarregar e editar", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Carla", "Ana", "Bruno"] });
    expect(names(t)).toEqual(["Carla", "Ana", "Bruno"]);
    expect(names((await repos.tasks.get(t.id))!)).toEqual(["Carla", "Ana", "Bruno"]);
    const upd = (await repos.tasks.update(t.id, { people: ["Bruno", "Davi", "Ana"] }))!;
    expect(names(upd)).toEqual(["Bruno", "Davi", "Ana"]);
    expect(names((await repos.tasks.list({ boardId })).find((x) => x.id === t.id)!)).toEqual(["Bruno", "Davi", "Ana"]);
  });

  it("AC-20 excluir a tarefa apaga a ligação e mantém Ana na lista, disponível para outras", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const anaId = t.people[0].id;
    expect(await db.selectFrom("task_people").selectAll().where("task_id", "=", t.id).execute()).toHaveLength(1);
    expect(await repos.tasks.delete(t.id)).toBe(true);
    expect(await db.selectFrom("task_people").selectAll().where("task_id", "=", t.id).execute()).toHaveLength(0);
    expect((await repos.people.list()).map((p) => p.name)).toEqual(["Ana"]);
    const other = await repos.tasks.create({ boardId, title: "API-13", people: ["Ana"] });
    expect(other.people[0].id).toBe(anaId);
  });
});

/* ======================= T-16 · validação nas rotas ======================= */
const jsonReq = (method: string, url: string, body: unknown) => new Request(url, { method, body: JSON.stringify(body) });
const post = (people: unknown) => tasksPost(jsonReq("POST", "http://x/api/tasks", { boardId, title: "Nova", people }));
const patch = (id: string, people: unknown) =>
  taskPatch(jsonReq("PATCH", `http://x/api/tasks/${id}`, { people }), { params: Promise.resolve({ id }) });
const many = (n: number) => Array.from({ length: n }, (_, i) => `Pessoa ${i + 1}`);

describe("validação de pessoas nas rotas", () => {
  it("AC-18 POST: nome com 60 caracteres é aceito com o nome completo", async () => {
    const name = "A".repeat(60);
    const res = await post([name]);
    expect(res.status).toBe(201);
    const t = await res.json();
    expect(t.people.map((p: { name: string }) => p.name)).toEqual([name]);
  });

  it("AC-18 POST: nome com 60 caracteres e espaços nas pontas é aceito (o tamanho conta após tirar espaços)", async () => {
    const name = "B".repeat(60);
    const res = await post([`  ${name}  `]);
    expect(res.status).toBe(201);
    expect((await res.json()).people[0].name).toBe(name);
  });

  it.each([["vazio", ""], ["só espaços", "   "], ["61 caracteres", "A".repeat(61)]])(
    "AC-18 POST: nome %s é recusado com 400 VALIDATION",
    async (_label, bad) => {
      const res = await post([bad]);
      expect(res.status).toBe(400);
      expect((await res.json()).code).toBe("VALIDATION");
      expect(await repos.people.list()).toEqual([]);
    },
  );

  it("AC-18 PATCH: 60 aceito; vazio, só espaços e 61 recusados e as pessoas não mudam", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const name = "C".repeat(60);
    const ok = await patch(t.id, [name]);
    expect(ok.status).toBe(200);
    expect((await ok.json()).people.map((p: { name: string }) => p.name)).toEqual([name]);
    for (const bad of ["", "   ", "D".repeat(61)]) {
      const res = await patch(t.id, [bad]);
      expect(res.status).toBe(400);
      expect((await res.json()).code).toBe("VALIDATION");
      expect(names((await repos.tasks.get(t.id))!)).toEqual([name]);
    }
  });

  it("AC-18 PATCH: uma lista com um nome válido e um inválido é recusada inteira", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const res = await patch(t.id, ["Carla", "E".repeat(61)]);
    expect(res.status).toBe(400);
    expect(names((await repos.tasks.get(t.id))!)).toEqual(["Ana"]);
    expect((await repos.people.list()).map((p) => p.name)).toEqual(["Ana"]);
  });

  it("AC-19 POST: 10 pessoas distintas aceitas; 11 recusadas com 400 VALIDATION", async () => {
    const ok = await post(many(10));
    expect(ok.status).toBe(201);
    expect((await ok.json()).people).toHaveLength(10);
    const bad = await post(many(11));
    expect(bad.status).toBe(400);
    expect((await bad.json()).code).toBe("VALIDATION");
  });

  it("AC-19 PATCH: 10 distintas aceitas; 11 distintas recusadas e as pessoas de API-12 não mudam", async () => {
    const t = await repos.tasks.create({ boardId, title: "API-12", people: ["Ana"] });
    const ok = await patch(t.id, many(10));
    expect(ok.status).toBe(200);
    expect((await ok.json()).people).toHaveLength(10);
    const bad = await patch(t.id, many(11));
    expect(bad.status).toBe(400);
    expect((await bad.json()).code).toBe("VALIDATION");
    expect(names((await repos.tasks.get(t.id))!)).toEqual(many(10));
  });

  it("AC-19 Q2 'Ana' duas vezes + 9 outras é aceito com 10 pessoas gravadas (POST e PATCH)", async () => {
    const list = ["Ana", ...many(9), "Ana"]; // "Ana" duas vezes + 9 outras: 11 entradas, 10 distintas
    expect(list).toHaveLength(11);
    const res = await post(list);
    expect(res.status).toBe(201);
    const t = await res.json();
    expect(t.people).toHaveLength(10);
    expect(t.people.map((p: { name: string }) => p.name).filter((n: string) => n === "Ana")).toHaveLength(1);

    const t2 = await repos.tasks.create({ boardId, title: "API-12" });
    const res2 = await patch(t2.id, list);
    expect(res2.status).toBe(200);
    expect((await res2.json()).people).toHaveLength(10);
    expect((await repos.tasks.get(t2.id))!.people).toHaveLength(10);
  });

  it("AC-19 Q2 'Ana' e 'ana' contam como uma só no limite de 10", async () => {
    const list = ["Ana", "ana", ...many(9)]; // 11 entradas, 10 distintas
    const res = await post(list);
    expect(res.status).toBe(201);
    expect((await res.json()).people).toHaveLength(10);
  });

  it("AC-19 recusa por excesso não cria pessoas novas na lista", async () => {
    const res = await post(many(11));
    expect(res.status).toBe(400);
    expect(await repos.people.list()).toEqual([]);
  });
});
