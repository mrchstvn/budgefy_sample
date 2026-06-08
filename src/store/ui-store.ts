// ============================================================
// UI STORE — src/store/ui-store.ts
// ============================================================
// Zustand is a simple way to share state between components
// without passing props through many layers.
//
// Think of it like a shared whiteboard — any component can
// read from it or write to it, and all other components that
// depend on it update automatically.
//
// This store manages UI state like:
// - Is the balance hidden (private mode)?
// - Which modal is currently open?
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware"; // Saves state to localStorage

interface UIState {
  // isBalanceHidden: When true, show "****" instead of the actual amount
  isBalanceHidden: boolean;
  toggleBalanceVisibility: () => void;

  // activeModal: Which modal/dialog is currently open (null = none)
  activeModal: "addTransaction" | "addWallet" | "addBudget" | "addDebt" | null;
  openModal: (modal: UIState["activeModal"]) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>()(
  // persist() saves the state to localStorage so it survives page refreshes
  persist(
    (set) => ({
      // Default state
      isBalanceHidden: false,
      activeModal: null,

      // Toggle: if hidden → show, if showing → hide
      toggleBalanceVisibility: () =>
        set((state) => ({ isBalanceHidden: !state.isBalanceHidden })),

      // Open a specific modal
      openModal: (modal) => set({ activeModal: modal }),

      // Close whatever modal is open
      closeModal: () => set({ activeModal: null }),
    }),
    {
      name: "budgefy-ui", // The localStorage key to save under
      // Only persist the balance visibility preference, not the modal state
      partialize: (state) => ({ isBalanceHidden: state.isBalanceHidden }),
    }
  )
);
