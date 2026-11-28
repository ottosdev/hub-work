/** Remove acentos e baixa a caixa — usado em buscas e na interpretação do Copilot. */
export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
export function matches(haystack: string, needle: string): boolean {
  return fold(haystack).includes(fold(needle.trim()));
}
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
export function usd(n: number): string {
  return `US$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
}
