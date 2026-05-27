import { create } from "zustand";

type UiState = {
  alertMessage: string | null;
  /** True enquanto uma janela está sendo arrastada/redimensionada (bloqueia marquee do desktop). */
  windowDragActive: boolean;
  shortcutDragHint: string | null;
  setShortcutDragHint: (hint: string | null) => void;
  showUpdateAlert: () => void;
  showAlert: (message: string) => void;
  dismissAlert: () => void;
  setWindowDragActive: (active: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  alertMessage: null,
  windowDragActive: false,
  shortcutDragHint: null,
  setShortcutDragHint: (hint) => set({ shortcutDragHint: hint }),
  showUpdateAlert: () =>
    set({
      alertMessage:
        "O Windows precisa ser atualizado para usar esta funcionalidade. Instale a atualização e tente novamente.",
    }),
  showAlert: (message) => set({ alertMessage: message }),
  dismissAlert: () => set({ alertMessage: null }),
  setWindowDragActive: (active) => set({ windowDragActive: active }),
}));
