import { create } from "zustand";

interface UiState {
  mobileMenuOpen: boolean;
  adminSidebarCollapsed: boolean;
  preloaderDone: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toggleAdminSidebar: () => void;
  setPreloaderDone: (done: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  mobileMenuOpen: false,
  adminSidebarCollapsed: false,
  preloaderDone: false,
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  toggleAdminSidebar: () =>
    set((s) => ({ adminSidebarCollapsed: !s.adminSidebarCollapsed })),
  setPreloaderDone: (preloaderDone) => set({ preloaderDone }),
}));
