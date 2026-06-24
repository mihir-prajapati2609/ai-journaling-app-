import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  sidebarExpanded: boolean;
  sidebarHovered: boolean;
  theme: "classic-paper" | "midnight-library" | "autumn-journal";
  quickWriteOpen: boolean;
  
  toggleSidebar: () => void;
  setSidebarHovered: (hovered: boolean) => void;
  setTheme: (theme: UIState["theme"]) => void;
  setQuickWriteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarExpanded: false,
      sidebarHovered: false,
      theme: "classic-paper",
      quickWriteOpen: false,

      toggleSidebar: () =>
        set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
      setSidebarHovered: (hovered) => set({ sidebarHovered: hovered }),
      setTheme: (theme) => {
        document.documentElement.setAttribute("data-theme", theme);
        set({ theme });
      },
      setQuickWriteOpen: (open) => set({ quickWriteOpen: open }),
    }),
    {
      name: "soulbook-ui",
      partialize: (state) => ({
        theme: state.theme,
        sidebarExpanded: state.sidebarExpanded,
      }),
    }
  )
);
