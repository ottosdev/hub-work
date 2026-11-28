"use client";
import { BookMarked, Bot, FolderKanban, KeyRound, LayoutDashboard, NotebookPen, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dot } from "@/components/common/Dot";
import { Kbd } from "@/components/common/Kbd";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { useBoards, useToday } from "@/lib/queries";
import { useUi } from "@/stores/ui";

export const NAV = [
  { href: "/", label: "Hoje", icon: LayoutDashboard },
  { href: "/projetos", label: "Projetos", icon: FolderKanban },
  { href: "/snippets", label: "Snippets & Comandos", icon: BookMarked },
  { href: "/standup", label: "Stand-up Log", icon: NotebookPen },
  { href: "/cofre", label: "Cofre", icon: KeyRound },
] as const;

const SW = "stroke-[1.5]";

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { data: today } = useToday();
  const { data: boards } = useBoards();
  const setPalette = useUi((s) => s.setPaletteOpen);
  const copilotOpen = useUi((s) => s.copilotOpen && !s.copilotMin);
  const setCopilot = useUi((s) => s.setCopilot);
  const close = () => isMobile && setOpenMobile(false);
  const overdue = today?.overdue.length ?? 0;

  return (
    <Sidebar variant="floating" collapsible="icon" aria-label="Navegação principal">
      <SidebarHeader className="gap-2 p-2 pb-0">
        <div className="flex h-8 items-center gap-0 px-[11px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span aria-hidden className="grid size-4 shrink-0 place-items-center rounded-[5px] bg-ink text-on-ink">
            <span className="size-1.5 rounded-[2px] bg-on-ink" />
          </span>
          <span className="ml-2 text-heading text-ink group-data-[collapsible=icon]:hidden">Work Hub</span>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Buscar (Ctrl+K)" onClick={() => setPalette(true)} className="border border-line bg-soft text-ink-muted group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent">
              <Search className={SW} />
              <span className="flex-1 text-ink-muted">Buscar</span>
              <Kbd className="group-data-[collapsible=icon]:hidden">⌘K</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        <SidebarGroup>
          <SidebarGroupLabel className="eyebrow px-[11px]">Módulos</SidebarGroupLabel>
          <SidebarMenu>
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <SidebarMenuItem key={n.href}>
                  <SidebarMenuButton asChild isActive={active} tooltip={n.label}>
                    <Link href={n.href} onClick={close} aria-current={active ? "page" : undefined}>
                      <n.icon className={SW} />
                      <span>{n.label}</span>
                    </Link>
                  </SidebarMenuButton>
                  {n.href === "/" && overdue > 0 && (
                    <SidebarMenuBadge className="right-2 text-meta tabular-nums text-signal" aria-label={`${overdue} atrasadas`}>{overdue}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="eyebrow px-[11px]">Quadros</SidebarGroupLabel>
          <SidebarMenu>
            {boards?.map((b) => {
              const href = `/quadros/${b.id}`;
              const active = pathname === href;
              return (
                <SidebarMenuItem key={b.id}>
                  <SidebarMenuButton asChild isActive={active} tooltip={`${b.name} · ${b.open} em aberto`}>
                    <Link href={href} onClick={close} aria-current={active ? "page" : undefined}>
                      <span className="grid size-4 shrink-0 place-items-center"><Dot color={b.color} className="size-2.5" /></span>
                      <span>{b.name}</span>
                    </Link>
                  </SidebarMenuButton>
                  <SidebarMenuBadge className="right-2 text-meta tabular-nums text-ink-muted">{b.open}</SidebarMenuBadge>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Copilot (Ctrl+Shift+K)" isActive={copilotOpen} onClick={() => setCopilot({ copilotOpen: true, copilotMin: false })}>
              <Bot className={SW} />
              <span className="flex-1">Copilot</span>
              <Kbd className="group-data-[collapsible=icon]:hidden">⇧⌘K</Kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="flex h-9 items-center px-[11px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-soft text-[9px] font-semibold text-ink-2 ring-1 ring-line-strong" aria-hidden>V</span>
          <div className="ml-2 min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <div className="truncate text-body-sm text-ink">Você</div>
            <div className="truncate text-meta-sm text-ink-muted">Hub local</div>
          </div>
          <div className="group-data-[collapsible=icon]:hidden"><ThemeToggle /></div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
