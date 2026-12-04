import { describe, expect, it } from "vitest";
import { addPerson, cardPeople } from "@/features/kanban/people";
import type { Person } from "@/lib/types";

const P = (...names: string[]): Person[] => names.map((n, i) => ({ id: `p${i}`, name: n }));

describe("pessoas no card (funções puras)", () => {
  it("AC-23 sem pessoas: nada de pessoas no card", () => {
    const r = cardPeople([]);
    expect(r.shown).toEqual([]);
    expect(r.more).toBeNull();
  });

  it("AC-23 duas pessoas (API-12): iniciais de 2 letras e nome completo, sem +N", () => {
    const r = cardPeople(P("Ana", "Bruno"));
    expect(r.shown.map((s) => s.initials)).toEqual(["AN", "BR"]);
    expect(r.shown.map((s) => s.name)).toEqual(["Ana", "Bruno"]);
    expect(r.more).toBeNull();
  });

  it("AC-23 cinco pessoas (API-13): 3 iniciais na ordem de inclusão e +2 com os demais nomes", () => {
    const r = cardPeople(P("Ana", "Bruno", "Carla", "Davi", "Eva"));
    expect(r.shown.map((s) => s.initials)).toEqual(["AN", "BR", "CA"]);
    expect(r.shown.map((s) => s.name)).toEqual(["Ana", "Bruno", "Carla"]);
    expect(r.more).toBe("+2");
    expect(r.moreNames).toBe("Davi, Eva");
  });

  it("AC-23 exatamente três pessoas: sem +N", () => {
    const r = cardPeople(P("Ana", "Bruno", "Carla"));
    expect(r.shown).toHaveLength(3);
    expect(r.more).toBeNull();
  });
});

describe("adicionar pessoa na tela (função pura)", () => {
  it("AC-17 nome repetido é ignorado ignorando maiúsculas/minúsculas e espaços nas pontas", () => {
    const base = ["Ana"];
    expect(addPerson(base, "Ana")).toEqual(["Ana"]);
    expect(addPerson(base, "ana")).toEqual(["Ana"]);
    expect(addPerson(base, "  ANA  ")).toEqual(["Ana"]);
  });

  it("AC-17 nome repetido é ignorado em silêncio: a lista volta idêntica (sem marcar alteração)", () => {
    const base = ["Ana"];
    expect(addPerson(base, "ana")).toBe(base);
  });

  it("AC-17 'Aná' depois de 'Ana' é adicionada (acentos contam)", () => {
    expect(addPerson(["Ana"], "Aná")).toEqual(["Ana", "Aná"]);
  });

  it("AC-17 nome novo entra no fim, na ordem de inclusão, sem espaços nas pontas", () => {
    expect(addPerson(["Ana"], "  Bruno ")).toEqual(["Ana", "Bruno"]);
  });

  it("AC-19 limite: a décima pessoa entra e a 11ª é ignorada", () => {
    let list: string[] = [];
    for (let i = 1; i <= 10; i++) list = addPerson(list, `Pessoa ${i}`);
    expect(list).toHaveLength(10);
    const again = addPerson(list, "Pessoa 11");
    expect(again).toHaveLength(10);
    expect(again).not.toContain("Pessoa 11");
  });

  it("AC-19 nome vazio ou só espaços é ignorado", () => {
    const base = ["Ana"];
    expect(addPerson(base, "")).toEqual(["Ana"]);
    expect(addPerson(base, "   ")).toEqual(["Ana"]);
    expect(addPerson(base, "")).toBe(base);
  });
});
