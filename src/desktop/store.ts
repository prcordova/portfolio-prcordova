import { create } from "zustand";
import type { AppWindow, Rect, WindowType } from "./types";
import { Z_WINDOW_BASE, Z_WINDOW_MAX } from "./desktopConfig";
import { clampWindowRect, defaultWindowRect } from "./windowLayout";

function clampRect(r: Rect): Rect {
  return clampWindowRect(r);
}

function rectForType(type: WindowType, opts?: Partial<AppWindow>): Rect {
  if (opts?.rect) return clampRect(opts.rect);
  if (type === "explorer") return defaultWindowRect("explorer");
  if (type === "pdf") return defaultWindowRect("pdf");
  if (type === "markdown") return defaultWindowRect("markdown");
  if (type === "personalize") return defaultWindowRect("personalize");
  if (type === "folder") return defaultWindowRect("folder");
  if (type === "textFile") return defaultWindowRect("textFile");
  if (type === "htmlPreview") return defaultWindowRect("htmlPreview");
  return defaultWindowRect("recycle");
}

function nextZ(windows: AppWindow[]) {
  const max = windows.reduce((m, w) => Math.max(m, w.z), Z_WINDOW_BASE - 1);
  return Math.min(Z_WINDOW_MAX, Math.max(Z_WINDOW_BASE, max + 1));
}

function makeId(type: WindowType) {
  return `${type}-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;
}

type DesktopState = {
  windows: AppWindow[];
  focusedId: string | null;
  open: (type: WindowType, opts?: Partial<AppWindow>) => string;
  close: (id: string) => void;
  focus: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  setRect: (id: string, rect: Rect) => void;
  minimizeAll: () => void;
  focusDesktop: () => void;
};

export const useDesktopStore = create<DesktopState>((set, get) => ({
  windows: [],
  focusedId: null,

  open: (type, opts) => {
    const id = opts?.id ?? makeId(type);
    const state = get();

    const existing = state.windows.find((w) => w.id === id);
    if (existing) {
      set((s) => ({
        windows: s.windows.map((w) =>
          w.id === id
            ? {
                ...w,
                minimized: false,
                z: nextZ(s.windows),
                ...(opts?.title !== undefined ? { title: opts.title } : {}),
                ...(opts?.payload !== undefined ? { payload: opts.payload } : {}),
              }
            : w
        ),
        focusedId: id,
      }));
      return id;
    }

    const z = nextZ(state.windows);
    const w: AppWindow = {
      id,
      type,
      title:
        opts?.title ??
        (type === "explorer"
          ? "Explorador de Arquivos"
          : type === "pdf"
            ? "Currículo.pdf"
            : type === "markdown"
              ? "Tecnologias.md"
              : type === "personalize"
                ? "Personalizar área de trabalho"
                : type === "folder"
                  ? "Pasta"
                  : type === "textFile"
                    ? "Documento de texto"
                    : type === "htmlPreview"
                      ? "Navegador"
                      : "Lixeira"),
      icon:
        opts?.icon ??
        (type === "pdf"
          ? "pdf"
          : type === "markdown"
            ? "md"
            : type === "recycleBin"
            ? "recycle"
            : type === "personalize"
              ? "personalize"
              : type === "textFile"
                ? "txt"
                : type === "htmlPreview"
                  ? "html"
                  : "folder"),
      rect: rectForType(type, opts),
      z,
      minimized: false,
      maximized: false,
      payload: opts?.payload,
    };

    set((s) => ({ windows: [...s.windows, w], focusedId: id }));
    return id;
  },

  close: (id) =>
    set((s) => {
      const windows = s.windows.filter((w) => w.id !== id);
      const focusedId = s.focusedId === id ? (windows.at(-1)?.id ?? null) : s.focusedId;
      return { windows, focusedId };
    }),

  focus: (id) =>
    set((s) => {
      const z = nextZ(s.windows);
      return {
        windows: s.windows.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)),
        focusedId: id,
      };
    }),

  toggleMinimize: (id) =>
    set((s) => {
      const target = s.windows.find((w) => w.id === id);
      if (!target) return s;
      const nextMin = !target.minimized;
      return {
        windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: nextMin } : w)),
        focusedId: nextMin ? (s.focusedId === id ? null : s.focusedId) : id,
      };
    }),

  toggleMaximize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => {
        if (w.id !== id) return w;
        if (!w.maximized) {
          return { ...w, maximized: true, restoreRect: w.rect };
        }
        return {
          ...w,
          maximized: false,
          rect: w.restoreRect ? clampRect(w.restoreRect) : w.rect,
          restoreRect: undefined,
        };
      }),
      focusedId: id,
    })),

  setRect: (id, rect) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, rect: clampRect(rect) } : w)),
    })),

  minimizeAll: () =>
    set((s) => ({
      windows: s.windows.map((w) => ({ ...w, minimized: true })),
      focusedId: null,
    })),

  focusDesktop: () => set({ focusedId: null }),
}));

