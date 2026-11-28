let timer: ReturnType<typeof setTimeout> | undefined;

/** Copia e, depois de `clearAfterMs`, limpa a área de transferência — só se o conteúdo ainda for o mesmo. */
export async function copyText(text: string, opts: { clearAfterMs?: number } = {}): Promise<void> {
  await navigator.clipboard.writeText(text);
  if (!opts.clearAfterMs) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      const current = await navigator.clipboard.readText();
      if (current === text) await navigator.clipboard.writeText("");
    } catch {
      /* sem permissão de leitura: não dá para confirmar o conteúdo, então não apaga nada */
    }
  }, opts.clearAfterMs);
}
