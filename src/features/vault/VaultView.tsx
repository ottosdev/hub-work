"use client";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound, Lock, Plus, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/common/CopyButton";
import { DueField } from "@/components/common/DueField";
import { PageHeader } from "@/components/common/PageHeader";
import { Picker } from "@/components/common/Picker";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { diffDays, relativeDay, todayISO } from "@/lib/dates";
import {
  qk, revealSecret, useCreateVaultItem, useDeleteVaultItem, useFavoriteVault, useLockVault, useUnlockVault, useVaultItems, useVaultStatus,
} from "@/lib/queries";
import type { VaultItem, VaultType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUi } from "@/stores/ui";

const IDLE_MS = 10 * 60 * 1000;
const REVEAL_MS = 15_000;
const CLEAR_MS = 30_000;
const TYPE_LABEL: Record<VaultType, string> = { senha: "Senha", token: "Token", ssh: "SSH", nota: "Nota" };
const GRID = "grid grid-cols-[32px_minmax(0,1fr)_64px_116px_auto] items-center gap-3";

export function VaultView() {
  const { data: status, isLoading } = useVaultStatus();
  const unlocked = !!status?.unlocked;
  if (isLoading || !status) return <div className="h-40 animate-pulse rounded-xl bg-soft" />;
  return unlocked ? <Unlocked /> : <LockScreen initialized={status.initialized} />;
}

function LockScreen({ initialized }: { initialized: boolean }) {
  const unlock = useUnlockVault();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  return (
    <div className="mx-auto grid min-h-[60svh] max-w-sm place-items-center">
      <form
        className="w-full space-y-4 rounded-2xl border border-line bg-surface p-6 animate-rise"
        onSubmit={(e) => { e.preventDefault(); setErr(""); unlock.mutate(pw, { onError: (er) => { setErr(er.message); setPw(""); } }); }}
      >
        <div className="grid size-10 place-items-center rounded-full bg-soft ring-1 ring-line"><Lock className="size-5 stroke-[1.5] text-ink-2" /></div>
        <div>
          <h1 className="text-title">Cofre</h1>
          <p className="mt-0.5 text-body-sm text-ink-muted">{initialized ? "Informe a senha mestra para desbloquear." : "Defina a senha mestra. Ela não é salva em lugar nenhum."}</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="mp" className="eyebrow block">Senha mestra</label>
          <Input id="mp" type="password" autoFocus autoComplete="off" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!err} aria-describedby={err ? "mp-err" : undefined} />
          {err && <p id="mp-err" role="alert" className="text-meta text-signal">{err}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={!pw || unlock.isPending}>Desbloquear</Button>
        <p className="text-center text-meta text-ink-muted">Senha da demonstração: <span className="font-mono">1234</span></p>
      </form>
    </div>
  );
}

function Unlocked() {
  const qc = useQueryClient();
  const { data: items, error } = useVaultItems(true);
  const lock = useLockVault();
  const fav = useFavoriteVault();
  const type = useUi((s) => s.vaultType);
  const setType = useUi((s) => s.setVaultType);
  const [adding, setAdding] = useState(false);
  const all = useMemo(() => items ?? [], [items]);

  // bloqueio automático por inatividade + manter a sessão do servidor viva enquanto há atividade
  const lastActivity = useRef(Date.now());
  const lastPing = useRef(Date.now());
  const doLock = useCallback(() => lock.mutate(undefined, { onSuccess: () => toast("Cofre bloqueado") }), [lock]);
  useEffect(() => {
    const bump = () => {
      const now = Date.now();
      lastActivity.current = now;
      if (now - lastPing.current > 60_000) { lastPing.current = now; qc.invalidateQueries({ queryKey: qk.vault }); }
    };
    const evs = ["pointerdown", "keydown", "scroll"] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const iv = setInterval(() => { if (Date.now() - lastActivity.current > IDLE_MS) doLock(); }, 5000);
    return () => { evs.forEach((e) => window.removeEventListener(e, bump)); clearInterval(iv); };
  }, [doLock, qc]);
  useEffect(() => { if (error && (error as { code?: string }).code === "VAULT_LOCKED") qc.invalidateQueries({ queryKey: qk.vaultStatus }); }, [error, qc]);

  const counts = useMemo(() => ({ all: all.length, senha: all.filter((i) => i.type === "senha").length, token: all.filter((i) => i.type === "token").length, ssh: all.filter((i) => i.type === "ssh").length, nota: all.filter((i) => i.type === "nota").length }), [all]);
  const shown = all.filter((i) => type === "all" || i.type === type);
  const favs = shown.filter((i) => i.favorite);
  const rest = shown.filter((i) => !i.favorite);

  return (
    <div>
      <PageHeader
        title="Cofre"
        subtitle="Segredos cifrados com AES-256-GCM. Bloqueia sozinho após 10 min parado."
        actions={<><Button variant="secondary" onClick={() => setAdding(true)}><Plus strokeWidth={1.5} />Novo item</Button><Button variant="outline" onClick={doLock}><Lock strokeWidth={1.5} />Bloquear</Button></>}
      />
      <div className="mb-4">
        <SegmentedControl<VaultType | "all"> label="Tipo" value={type} onChange={setType} options={[{ value: "all", label: "Todos", count: counts.all }, { value: "senha", label: "Senhas", count: counts.senha }, { value: "token", label: "Tokens", count: counts.token }, { value: "ssh", label: "SSH", count: counts.ssh }, { value: "nota", label: "Notas", count: counts.nota }]} />
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className={cn(GRID, "border-b border-line bg-soft px-4 py-2")} aria-hidden>
          <span /><span className="eyebrow">Nome</span><span className="eyebrow">Tipo</span><span className="eyebrow">Expira</span><span className="eyebrow w-[196px] text-right">Ações</span>
        </div>
        {favs.length > 0 && <Section title="Favoritos" items={favs} onFav={(i) => fav.mutate({ id: i.id, favorite: !i.favorite })} />}
        <Section title="Todos" items={rest} onFav={(i) => fav.mutate({ id: i.id, favorite: !i.favorite })} />
        {shown.length === 0 && <p className="px-4 py-8 text-center text-body-sm text-ink-muted">Nenhum item neste filtro.</p>}
      </div>
      <NewItemSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function Section({ title, items, onFav }: { title: string; items: VaultItem[]; onFav: (i: VaultItem) => void }) {
  if (!items.length) return null;
  return (
    <section aria-label={title}>
      <h2 className="eyebrow border-b border-line px-4 pt-3 pb-1.5">{title} <span className="tabular-nums">{items.length}</span></h2>
      <ul>{items.map((i) => <Row key={i.id} item={i} onFav={() => onFav(i)} />)}</ul>
    </section>
  );
}

function Row({ item, onFav }: { item: VaultItem; onFav: () => void }) {
  const [secret, setSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const del = useDeleteVaultItem();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(false), 4000); return () => clearTimeout(t); }, [confirm]);

  const hide = useCallback(() => { clearTimeout(timer.current); setSecret(null); }, []);
  async function reveal() {
    if (secret !== null) return hide();
    setLoading(true);
    try {
      const s = await revealSecret(item.id);
      setSecret(s);
      timer.current = setTimeout(() => setSecret(null), REVEAL_MS);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível revelar"); }
    finally { setLoading(false); }
  }
  const left = item.expires ? diffDays(item.expires, todayISO()) : null;
  const hot = left !== null && left <= 3;

  return (
    <li className="border-b border-line last:border-b-0">
      <div className={cn(GRID, "px-4 py-2 hover:bg-hover")}>
        <Button variant="ghost" size="icon-sm" aria-pressed={item.favorite} aria-label={item.favorite ? `Remover ${item.name} dos favoritos` : `Favoritar ${item.name}`} onClick={onFav}>
          <Star strokeWidth={1.5} className={cn(item.favorite && "fill-ink text-ink")} />
        </Button>
        <div className="min-w-0">
          <div className="truncate text-body-sm font-medium text-ink">{item.name}</div>
          <div className="truncate text-meta text-ink-muted">{item.username || "—"}</div>
        </div>
        <span className="text-meta text-ink-muted">{TYPE_LABEL[item.type]}</span>
        <span className={cn("w-fit rounded-[6px] px-1.5 py-0.5 text-meta tabular-nums", hot ? "bg-signal-soft text-signal" : "text-ink-muted")}>{item.expires ? relativeDay(item.expires) : "—"}</span>
        <div className="flex w-[196px] items-center justify-end gap-1">
          <Button variant="outline" size="sm" onClick={reveal} disabled={loading} aria-expanded={secret !== null}>{secret !== null ? <EyeOff strokeWidth={1.5} /> : <Eye strokeWidth={1.5} />}{secret !== null ? "Ocultar" : "Revelar"}</Button>
          <CopyButton getText={() => revealSecret(item.id)} clearAfterMs={CLEAR_MS} iconOnly label={`Copiar segredo de ${item.name}`} variant="outline" />
          <Button variant={confirm ? "destructive" : "ghost"} size={confirm ? "sm" : "icon-sm"} aria-label={`Excluir ${item.name}`} onClick={() => { if (!confirm) return setConfirm(true); del.mutate(item.id, { onSuccess: () => toast("Item excluído") }); }}>
            <Trash2 strokeWidth={1.5} />{confirm && "Confirmar"}
          </Button>
        </div>
      </div>
      {secret !== null && (
        <div className="mx-4 mb-3 overflow-hidden rounded-lg border border-line bg-soft animate-rise" role="status">
          <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[13px] leading-[19px] whitespace-pre-wrap text-ink select-all">{secret}</pre>
          <div className="h-0.5 bg-line"><div className="h-full bg-ink-2 animate-drain" style={{ animationDuration: `${REVEAL_MS}ms` }} /></div>
        </div>
      )}
    </li>
  );
}

function NewItemSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateVaultItem();
  const [d, setD] = useState({ type: "senha" as VaultType, name: "", username: "", secret: "", expires: null as string | null });
  useEffect(() => { if (open) setD({ type: "senha", name: "", username: "", secret: "", expires: null }); }, [open]);
  const valid = d.name.trim() && d.secret;
  function submit() {
    if (!valid || create.isPending) return;
    create.mutate({ ...d, name: d.name.trim() }, { onSuccess: () => { toast("Item salvo no cofre"); onClose(); }, onError: (e) => toast.error(e.message) });
  }
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent showCloseButton={false} className="sm:max-w-[480px]" onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); submit(); } }}>
        <header className="border-b border-line px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-heading"><KeyRound className="size-4 stroke-[1.5]" />Novo item</SheetTitle>
          <SheetDescription className="text-meta text-ink-muted">O segredo é cifrado antes de ser gravado.</SheetDescription>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="space-y-1.5"><label className="eyebrow block">Tipo</label><Picker label="Tipo" value={d.type} onChange={(v) => setD({ ...d, type: v as VaultType })} options={(Object.keys(TYPE_LABEL) as VaultType[]).map((t) => ({ value: t, label: TYPE_LABEL[t] }))} /></div>
          <div className="space-y-1.5"><label htmlFor="v-name" className="eyebrow block">Nome</label><Input id="v-name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></div>
          <div className="space-y-1.5"><label htmlFor="v-user" className="eyebrow block">Usuário</label><Input id="v-user" value={d.username} onChange={(e) => setD({ ...d, username: e.target.value })} autoComplete="off" /></div>
          <div className="space-y-1.5"><label htmlFor="v-secret" className="eyebrow block">Segredo</label><Textarea id="v-secret" rows={4} value={d.secret} onChange={(e) => setD({ ...d, secret: e.target.value })} spellCheck={false} autoComplete="off" className="font-mono text-[13px]" /></div>
          <div className="space-y-1.5"><label className="eyebrow block">Expira em</label><DueField value={d.expires} onChange={(expires) => setD({ ...d, expires })} /></div>
        </div>
        <footer className="flex items-center gap-2 border-t border-line px-5 py-3">
          <Button variant="outline" size="sm" className="ml-auto" onClick={onClose}>Cancelar</Button>
          <Button size="sm" onClick={submit} disabled={!valid || create.isPending}>Salvar</Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
