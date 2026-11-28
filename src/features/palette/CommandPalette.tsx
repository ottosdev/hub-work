"use client";
import { Command as Cmd } from "cmdk";
import { Bot, Plus, Moon, PanelLeft, Search, Sun } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Dot } from "@/components/common/Dot";
import { Kbd } from "@/components/common/Kbd";
import { useThemeToggle } from "@/components/common/ThemeToggle";
import { NAV } from "@/components/shell/AppSidebar";
import { useBoards, useTasks } from "@/lib/queries";
import { fold } from "@/lib/text";
import { useUi } from "@/stores/ui";

interface Item { id: string; group: "Navegação" | "Quadros" | "Ações" | "Atividades"; label: string; hint?: React.ReactNode; icon?: React.ReactNode; dot?: string; keywords?: string; run: () => void }

const itemCls = "flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-body-sm text-ink-2 data-[selected=true]:bg-selected data-[selected=true]:text-ink";

export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen);
  const setOpen = useUi((s) => s.setPaletteOpen);
  const setCopilot = useUi((s) => s.setCopilot);
  const setSidebar = useUi((s) => s.setSidebarOpen);
  const sidebarOpen = useUi((s) => s.sidebarOpen);
  const setQuick = useUi((s) => s.setPendingQuickAdd);
  const setNewTask = useUi((s) => s.setPendingNewTask);
  const router = useRouter();
  const pathname = usePathname();
  const { dark, toggle } = useThemeToggle();
  const { data: boards } = useBoards();
  const { data: tasks } = useTasks();
  const [q, setQ] = useState("");

  const go = (fn: () => void) => () => { setOpen(false); setQ(""); fn(); };

  const items = useMemo<Item[]>(() => {
    const nav: Item[] = NAV.map((n) => ({ id: `nav-${n.href}`, group: "Navegação", label: n.label, icon: <n.icon className="size-4 stroke-[1.5]" />, run: go(() => router.push(n.href)) }));
    const bs: Item[] = (boards ?? []).map((b) => ({ id: `b-${b.id}`, group: "Quadros", label: b.name, dot: b.color, hint: <span className="tabular-nums">{b.open} em aberto</span>, keywords: b.key, run: go(() => router.push(`/quadros/${b.id}`)) }));
    const actions: Item[] = [
      { id: "a-new", group: "Ações", label: "Nova atividade", icon: <Plus className="size-4 stroke-[1.5]" />, hint: <Kbd>N</Kbd>, run: go(() => { if (pathname.startsWith("/quadros/")) setNewTask(true); else { setQuick(true); if (pathname !== "/") router.push("/"); } }) },
      { id: "a-copilot", group: "Ações", label: "Abrir Copilot", icon: <Bot className="size-4 stroke-[1.5]" />, hint: <span className="flex gap-1"><Kbd>⇧</Kbd><Kbd>⌘K</Kbd></span>, run: go(() => setCopilot({ copilotOpen: true, copilotMin: false })) },
      { id: "a-theme", group: "Ações", label: dark ? "Usar tema claro" : "Usar tema escuro", icon: dark ? <Sun className="size-4 stroke-[1.5]" /> : <Moon className="size-4 stroke-[1.5]" />, keywords: "tema claro escuro aparencia", run: go(toggle) },
      { id: "a-sidebar", group: "Ações", label: sidebarOpen ? "Recolher barra lateral" : "Expandir barra lateral", icon: <PanelLeft className="size-4 stroke-[1.5]" />, hint: <Kbd>⌘B</Kbd>, run: go(() => setSidebar(!sidebarOpen)) },
    ];
    const acts: Item[] = q.trim()
      ? (tasks ?? []).filter((t) => !t.doneAt || true).map((t) => ({ id: `t-${t.id}`, group: "Atividades" as const, label: t.title, hint: <span className="font-mono">{t.key}</span>, keywords: t.key + " " + t.tags.join(" "), run: go(() => router.push(`/quadros/${t.boardId}?tarefa=${t.id}`)) }))
      : [];
    return [...nav, ...bs, ...actions, ...acts];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boards, tasks, q, dark, sidebarOpen, pathname]);

  const filtered = useMemo(() => {
    const n = fold(q.trim());
    return n ? items.filter((i) => fold(`${i.label} ${i.keywords ?? ""}`).includes(n)) : items;
  }, [items, q]);
  const groups = (["Navegação", "Quadros", "Ações", "Atividades"] as const).map((g) => [g, filtered.filter((i) => i.group === g)] as const).filter(([, l]) => l.length);

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQ(""); }}>
      <DialogContent showCloseButton={false} className="top-[16%] max-w-[600px] translate-y-0 gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[600px]">
        <DialogHeader className="sr-only"><DialogTitle>Paleta de comandos</DialogTitle><DialogDescription>Busque páginas, quadros, atividades e ações.</DialogDescription></DialogHeader>
        <Cmd shouldFilter={false} loop label="Paleta de comandos">
          <div className="flex h-12 items-center gap-2.5 border-b border-line px-4">
            <Search className="size-4 shrink-0 stroke-[1.5] text-ink-muted" />
            <Cmd.Input value={q} onValueChange={setQ} placeholder="Buscar páginas, quadros e ações…" className="h-full flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-subtle" />
            <Kbd>Esc</Kbd>
          </div>
          <Cmd.List className="max-h-[360px] overflow-y-auto p-2">
            <Cmd.Empty className="px-3 py-8 text-center text-body-sm text-ink-muted">Nada encontrado para “{q}”.</Cmd.Empty>
            {groups.map(([g, list]) => (
              <Cmd.Group key={g} heading={g} className="[&_[cmdk-group-heading]]:eyebrow [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1">
                {list.map((i) => (
                  <Cmd.Item key={i.id} value={i.id} onSelect={i.run} className={itemCls}>
                    {i.dot ? <span className="grid size-4 place-items-center"><Dot color={i.dot} className="size-2.5" /></span> : i.icon && <span className="text-ink-muted">{i.icon}</span>}
                    <span className="flex-1 truncate">{i.label}</span>
                    {i.hint && <span className="text-meta text-ink-muted">{i.hint}</span>}
                  </Cmd.Item>
                ))}
              </Cmd.Group>
            ))}
          </Cmd.List>
          <div className="flex items-center justify-between border-t border-line px-4 py-2 text-meta text-ink-muted">
            <span className="tabular-nums">{filtered.length} {filtered.length === 1 ? "item" : "itens"}</span>
            <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> navegar <Kbd>↵</Kbd> abrir</span>
          </div>
        </Cmd>
      </DialogContent>
    </Dialog>
  );
}
