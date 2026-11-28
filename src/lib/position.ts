/** Calcula a nova `position` entre vizinhos (usado no servidor e no update otimista do cliente). */
export function computePosition(siblings: { id: string; position: number }[], beforeId?: string, afterId?: string): number {
  if (beforeId) {
    const i = siblings.findIndex((s) => s.id === beforeId);
    if (i >= 0) return i > 0 ? (siblings[i - 1].position + siblings[i].position) / 2 : siblings[i].position - 1024;
  }
  if (afterId) {
    const i = siblings.findIndex((s) => s.id === afterId);
    if (i >= 0) return i < siblings.length - 1 ? (siblings[i].position + siblings[i + 1].position) / 2 : siblings[i].position + 1024;
  }
  return siblings.length ? siblings[siblings.length - 1].position + 1024 : 1024;
}
