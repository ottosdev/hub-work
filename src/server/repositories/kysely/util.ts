export const nowIso = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
export const bool = (n: number | boolean) => n === 1 || n === true;
export const int = (b: boolean) => (b ? 1 : 0);
export const clampPriority = (p: number | undefined): 1 | 2 | 3 => (p === 1 || p === 3 ? p : 2);

export function groupBy<T, K extends string>(rows: T[], key: (r: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const r of rows) {
    const k = key(r);
    const arr = m.get(k);
    if (arr) arr.push(r);
    else m.set(k, [r]);
  }
  return m;
}
