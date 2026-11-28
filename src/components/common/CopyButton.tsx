"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";

/** `getText` pode ser assíncrono (ex.: decifrar no servidor). Com `clearAfterMs`, limpa o clipboard se ainda for o mesmo conteúdo. */
export function CopyButton({ text, getText, clearAfterMs, label = "Copiar", variant = "outline", size = "sm", iconOnly }: {
  text?: string; getText?: () => Promise<string>; clearAfterMs?: number; label?: string; variant?: "outline" | "ghost" | "secondary"; size?: "sm" | "xs" | "icon-sm"; iconOnly?: boolean;
}) {
  const [ok, setOk] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  async function run() {
    try {
      const value = getText ? await getText() : (text ?? "");
      await copyText(value, { clearAfterMs });
      setOk(true);
      clearTimeout(t.current);
      t.current = setTimeout(() => setOk(false), 1500);
      if (clearAfterMs) toast(`Copiado. A área de transferência será limpa em ${Math.round(clearAfterMs / 1000)} s.`);
    } catch {
      toast.error("Não foi possível copiar");
    }
  }
  return (
    <Button variant={variant} size={iconOnly ? "icon-sm" : size} onClick={run} aria-label={iconOnly ? label : undefined}>
      {ok ? <Check strokeWidth={1.5} /> : <Copy strokeWidth={1.5} />}
      {!iconOnly && (ok ? "Copiado" : label)}
    </Button>
  );
}
