import { PEOPLE_MAX, personKey } from "@/lib/people";
import type { Person } from "@/lib/types";

/** Pessoas mostradas no card antes do "+N" (PROP-10). */
export const CARD_PEOPLE_MAX = 3;

/** Iniciais de 2 letras: primeira e última palavra do nome; com uma palavra só, as 2 primeiras letras. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const letters = words.length > 1 ? [...words[0]][0] + [...words[words.length - 1]][0] : [...words[0]].slice(0, 2).join("");
  return letters.toLocaleUpperCase("pt-BR");
}

export interface CardPeople {
  shown: { id: string; initials: string; name: string }[]
  /** "+N" (MSG-05), ou null quando não há pessoas além das mostradas. */
  more: string | null
  /** Nomes completos das pessoas no "+N", para o title ao passar o mouse. */
  moreNames: string
}

/** Cálculo do bloco de pessoas do card (AC-23): até 3 iniciais e "+N" para as demais, na ordem de inclusão. */
export function cardPeople(people: Person[]): CardPeople {
  const rest = people.slice(CARD_PEOPLE_MAX);
  return {
    shown: people.slice(0, CARD_PEOPLE_MAX).map((p) => ({ id: p.id, initials: initials(p.name), name: p.name })),
    more: rest.length > 0 ? `+${rest.length}` : null,
    moreNames: rest.map((p) => p.name).join(", "),
  };
}

/**
 * Adiciona um nome à lista da atividade. Devolve a mesma lista (mesma referência) quando o nome é ignorado:
 * vazio, já presente (ignora maiúsculas/minúsculas e espaços nas pontas; acentos contam) ou lista cheia (decisões 0010 e 0011).
 */
export function addPerson(current: string[], raw: string): string[] {
  const name = raw.trim().replace(/,$/, "").trim();
  if (!name) return current;
  if (current.length >= PEOPLE_MAX) return current;
  const key = personKey(name);
  if (current.some((p) => personKey(p) === key)) return current;
  return [...current, name];
}
