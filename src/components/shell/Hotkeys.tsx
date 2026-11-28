"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUi } from "@/stores/ui";

const isTyping = (el: EventTarget | null) => {
  const e = el as HTMLElement | null;
  if (!e) return false;
  return e.tagName === "INPUT" || e.tagName === "TEXTAREA" || e.tagName === "SELECT" || e.isContentEditable;
};

/** Atalhos globais. Teclas de uma letra são ignoradas em campos de texto. Ctrl/⌘+B vive no Sidebar. */
export function Hotkeys() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      const ui = useUi.getState();
      if (mod && k === "k") {
        e.preventDefault();
        if (e.shiftKey) ui.setCopilot({ copilotOpen: !ui.copilotOpen || ui.copilotMin, copilotMin: false });
        else ui.setPaletteOpen(!ui.paletteOpen);
        return;
      }
      if (mod || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (k === "n") {
        e.preventDefault();
        if (pathname.startsWith("/quadros/")) ui.setPendingNewTask(true);
        else {
          ui.setPendingQuickAdd(true);
          if (pathname !== "/") router.push("/");
        }
      } else if (k === "/") {
        const el = document.querySelector<HTMLInputElement>("[data-filter-input]");
        if (el) { e.preventDefault(); el.focus(); el.select(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pathname, router]);
  return null;
}
