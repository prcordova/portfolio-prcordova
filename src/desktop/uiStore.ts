import { create } from "zustand";
import { AVISOS_CASCADE_DELAY_MS, AVISOS_CASCADE_MESSAGES } from "./avisosMessages";

export type ToastAlert = {
  id: string;
  message: string;
};

type UiState = {
  alertMessage: string | null;
  toastAlerts: ToastAlert[];
  /** True enquanto uma janela está sendo arrastada/redimensionada (bloqueia marquee do desktop). */
  windowDragActive: boolean;
  shortcutDragHint: string | null;
  setShortcutDragHint: (hint: string | null) => void;
  showUpdateAlert: () => void;
  showAlert: (message: string) => void;
  dismissAlert: () => void;
  showAvisosCascade: () => void;
  showToastCascade: (messages: readonly string[], delayMs?: number) => void;
  dismissToast: (id: string) => void;
  setWindowDragActive: (active: boolean) => void;
};

let toastCascadeGeneration = 0;
const TOAST_AUTO_DISMISS_MS = 12000;

export const useUiStore = create<UiState>((set, get) => ({
  alertMessage: null,
  toastAlerts: [],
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
  dismissToast: (id) => set((s) => ({ toastAlerts: s.toastAlerts.filter((t) => t.id !== id) })),
  showToastCascade: (messages, delayMs = AVISOS_CASCADE_DELAY_MS) => {
    const generation = ++toastCascadeGeneration;

    messages.forEach((message, index) => {
      window.setTimeout(() => {
        if (generation !== toastCascadeGeneration) return;

        const id = `toast-${generation}-${index}-${Date.now()}`;
        set((s) => ({ toastAlerts: [...s.toastAlerts, { id, message }] }));

        window.setTimeout(() => {
          if (get().toastAlerts.some((t) => t.id === id)) {
            get().dismissToast(id);
          }
        }, TOAST_AUTO_DISMISS_MS);
      }, index * delayMs);
    });
  },
  showAvisosCascade: () => {
    get().showToastCascade(AVISOS_CASCADE_MESSAGES);
  },
  setWindowDragActive: (active) => set({ windowDragActive: active }),
}));
