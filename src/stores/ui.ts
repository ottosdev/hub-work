"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SnippetKind, VaultType } from "@/lib/types";

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  copilotOpen: boolean;
  copilotMin: boolean;
  copilotWide: boolean;
  setCopilot: (p: Partial<Pick<UiState, "copilotOpen" | "copilotMin" | "copilotWide">>) => void;
  snippetKind: SnippetKind | "all";
  setSnippetKind: (v: SnippetKind | "all") => void;
  vaultType: VaultType | "all";
  setVaultType: (v: VaultType | "all") => void;
  /** sinais de atalho consumidos pelas telas */
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  pendingQuickAdd: boolean;
  setPendingQuickAdd: (v: boolean) => void;
  pendingNewTask: boolean;
  setPendingNewTask: (v: boolean) => void;
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      copilotOpen: false,
      copilotMin: false,
      copilotWide: false,
      setCopilot: (p) => set(p),
      snippetKind: "all",
      setSnippetKind: (snippetKind) => set({ snippetKind }),
      vaultType: "all",
      setVaultType: (vaultType) => set({ vaultType }),
      paletteOpen: false,
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      pendingQuickAdd: false,
      setPendingQuickAdd: (pendingQuickAdd) => set({ pendingQuickAdd }),
      pendingNewTask: false,
      setPendingNewTask: (pendingNewTask) => set({ pendingNewTask }),
    }),
    {
      name: "workhub-ui",
      skipHydration: true,
      partialize: (s) => ({
        sidebarOpen: s.sidebarOpen, copilotOpen: s.copilotOpen, copilotMin: s.copilotMin, copilotWide: s.copilotWide,
        snippetKind: s.snippetKind, vaultType: s.vaultType,
      }),
    }
  )
);
