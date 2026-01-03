"use client";

import { create } from "zustand";

type UiState = {
  sidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebarExpanded: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  sidebarExpanded: false,
  setSidebarExpanded: (sidebarExpanded) => set({ sidebarExpanded }),
  toggleSidebarExpanded: () =>
    set((s) => ({ sidebarExpanded: !s.sidebarExpanded })),
  commandOpen: false,
  setCommandOpen: (commandOpen) => set({ commandOpen }),
}));

