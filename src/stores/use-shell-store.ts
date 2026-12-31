"use client";

import { create } from "zustand";

const STORAGE_KEY = "sandabor-sidebar-collapsed";

type ShellState = {
  collapsed: boolean;
  mobileDrawerOpen: boolean;
  searchFocused: boolean;
  listingSelectorOpen: boolean;
  setCollapsed: (value: boolean) => void;
  hydrateCollapsed: () => void;
  setMobileDrawerOpen: (value: boolean) => void;
  setSearchFocused: (value: boolean) => void;
  setListingSelectorOpen: (value: boolean) => void;
};

export const useShellStore = create<ShellState>((set) => ({
  collapsed: false,
  mobileDrawerOpen: false,
  searchFocused: false,
  listingSelectorOpen: false,
  setCollapsed: (value) => {
    document.documentElement.dataset.sidebarCollapsed = String(value);
    try { localStorage.setItem(STORAGE_KEY, String(value)); } catch { /* Storage may be unavailable. */ }
    set({ collapsed: value });
  },
  hydrateCollapsed: () => {
    let collapsed = false;
    try { collapsed = localStorage.getItem(STORAGE_KEY) === "true"; } catch { /* Use the default. */ }
    document.documentElement.dataset.sidebarCollapsed = String(collapsed);
    set({ collapsed });
  },
  setMobileDrawerOpen: (value) => set({ mobileDrawerOpen: value }),
  setSearchFocused: (value) => set({ searchFocused: value }),
  setListingSelectorOpen: (value) => set({ listingSelectorOpen: value }),
}));
