"use client";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { CommandPalette } from "@/features/palette/CommandPalette";
import { CopilotWindow } from "@/features/copilot/CopilotWindow";
import { useUi } from "@/stores/ui";
import { AppSidebar } from "./AppSidebar";
import { Hotkeys } from "./Hotkeys";

export function AppShell({ children }: { children: React.ReactNode }) {
  const open = useUi((s) => s.sidebarOpen);
  const setOpen = useUi((s) => s.setSidebarOpen);
  return (
    <SidebarProvider open={open} onOpenChange={setOpen} className="h-svh">
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-transparent">
        <div className="flex items-center gap-2 border-b border-line px-3 py-2 md:hidden">
          <SidebarTrigger aria-label="Abrir menu" />
          <span className="text-heading">Work Hub</span>
        </div>
        <main id="conteudo" className="h-full min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1200px] px-5 py-6 md:px-8 md:py-8">{children}</div>
        </main>
      </SidebarInset>
      <Hotkeys />
      <CommandPalette />
      <CopilotWindow />
    </SidebarProvider>
  );
}
