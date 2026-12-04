/** Regras puras de nome de pessoa, compartilhadas por servidor e tela (PROP-02). Sem imports de servidor. */
export const PERSON_NAME_MAX = 60;
export const PEOPLE_MAX = 10;

/** Chave de comparação: sem espaços nas pontas, minúsculas; acentos contam ("Ana" ≠ "Aná"). Decisão 0011. */
export function personKey(name: string): string {
  return name.trim().normalize("NFC").toLocaleLowerCase("pt-BR");
}

/** Tira espaços das pontas, descarta vazios e remove repetidos pela chave, mantendo o primeiro nome digitado. */
export function normalizePeople(names: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
    if (!name) continue;
    const key = personKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}
