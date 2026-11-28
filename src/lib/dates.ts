/** Datas em pt-BR. Prazos são `YYYY-MM-DD` (calendário local), timestamps ISO UTC. */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MONTHS_LONG = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const p2 = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}
export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}
export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}
export function diffDays(a: string, b: string): number {
  // a - b em dias de calendário
  const u = (x: string) => { const [y, m, d] = x.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((u(a) - u(b)) / 86_400_000);
}
export function isoToDay(iso: string): string {
  return iso.slice(0, 10);
}
/** "3 dez" */
export function shortDate(iso: string): string {
  const d = parseISODate(iso.slice(0, 10));
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
/** "hoje", "amanhã", "há 2 dias", "em 5 dias", "3 dez" (além de 14 dias) */
export function relativeDay(iso: string, today: string = todayISO()): string {
  const n = diffDays(iso, today);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n === -1) return "ontem";
  if (n < 0 && n >= -30) return `há ${-n} dias`;
  if (n > 0 && n <= 14) return `em ${n} dias`;
  return shortDate(iso);
}
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 5) return "Boa madrugada";
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}
/** "quinta-feira, 27 de novembro" */
export function longDate(now: Date = new Date()): string {
  return `${WEEKDAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS_LONG[now.getMonth()]}`;
}
export function weekdayName(iso: string): string {
  return WEEKDAYS[parseISODate(iso).getDay()];
}
export const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
