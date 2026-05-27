import { create } from "zustand";
import { AVISOS_CASCADE_DELAY_MS, AVISOS_CASCADE_MESSAGES } from "./avisosMessages";

export type ToastAlert = {
  id: string;
  message: string;
};

export type UiAlert = {
  message: string;
  placement: "corner" | "center";
  kind: "info" | "confirm";
  confirmLabel?: string;
  cancelLabel?: string;
};

type UiState = {
  alert: UiAlert | null;
  toastAlerts: ToastAlert[];
  /** True enquanto uma janela está sendo arrastada/redimensionada (bloqueia marquee do desktop). */
  windowDragActive: boolean;
  shortcutDragHint: string | null;
  setShortcutDragHint: (hint: string | null) => void;
  showUpdateAlert: () => void;
  showAlert: (message: string) => void;
  showFormatConfirm: () => Promise<boolean>;
  dismissAlert: () => void;
  resolveAlertConfirm: () => void;
  resolveAlertCancel: () => void;
  showAvisosCascade: () => void;
  showToastCascade: (messages: readonly string[], delayMs?: number) => void;
  dismissToast: (id: string) => void;
  resetTransientUi: () => void;
  setWindowDragActive: (active: boolean) => void;
};

export function cancelToastCascade() {
  toastCascadeGeneration += 1;
}

let toastCascadeGeneration = 0;
let formatConfirmResolve: ((confirmed: boolean) => void) | null = null;
const TOAST_AUTO_DISMISS_MS = 12000;
const INFO_ALERT_AUTO_DISMISS_MS = 7000;

function clearFormatConfirmResolve(confirmed: boolean) {
  formatConfirmResolve?.(confirmed);
  formatConfirmResolve = null;
}

export const useUiStore = create<UiState>((set, get) => ({
  alert: null,
  toastAlerts: [],
  windowDragActive: false,
  shortcutDragHint: null,
  setShortcutDragHint: (hint) => set({ shortcutDragHint: hint }),
  showUpdateAlert: () =>
    set({
      alert: {
        message:
          "O Windows precisa ser atualizado para usar esta funcionalidade. Instale a atualização e tente novamente.",
        placement: "corner",
        kind: "info",
      },
    }),
  showAlert: (message) =>
    set({
      alert: { message, placement: "corner", kind: "info" },
    }),
  showFormatConfirm: () =>
    new Promise((resolve) => {
      clearFormatConfirmResolve(false);
      formatConfirmResolve = resolve;
      set({
        alert: {
          message:
            "Formatar PC?\n\nIsso remove atalhos personalizados, itens na Lixeira, wallpaper salvo e fecha todas as janelas. As configurações voltam ao padrão.",
          placement: "center",
          kind: "confirm",
          cancelLabel: "Cancelar",
          confirmLabel: "Formatar",
        },
      });
    }),
  dismissAlert: () => {
    const alert = get().alert;
    if (alert?.kind === "confirm") clearFormatConfirmResolve(false);
    set({ alert: null });
  },
  resolveAlertConfirm: () => {
    const alert = get().alert;
    if (alert?.kind === "confirm") clearFormatConfirmResolve(true);
    set({ alert: null });
  },
  resolveAlertCancel: () => {
    clearFormatConfirmResolve(false);
    set({ alert: null });
  },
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
  resetTransientUi: () => {
    cancelToastCascade();
    clearFormatConfirmResolve(false);
    set({
      alert: null,
      toastAlerts: [],
      shortcutDragHint: null,
      windowDragActive: false,
    });
  },
  setWindowDragActive: (active) => set({ windowDragActive: active }),
}));

export const INFO_ALERT_DISMISS_MS = INFO_ALERT_AUTO_DISMISS_MS;
