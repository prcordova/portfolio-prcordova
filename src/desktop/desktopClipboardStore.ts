import { create } from "zustand";
import type { DesktopIconModel } from "./desktopIcons";

export type DesktopClipboard = {
  mode: "copy" | "cut";
  items: DesktopIconModel[];
};

type ClipboardState = {
  clipboard: DesktopClipboard | null;
  cutIconIds: string[];
  setCopy: (items: DesktopIconModel[]) => void;
  setCut: (items: DesktopIconModel[]) => void;
  clear: () => void;
  hasClipboard: () => boolean;
};

export const useDesktopClipboardStore = create<ClipboardState>((set, get) => ({
  clipboard: null,
  cutIconIds: [],
  setCopy: (items) =>
    set({
      clipboard: items.length ? { mode: "copy", items: items.map((i) => ({ ...i })) } : null,
      cutIconIds: [],
    }),
  setCut: (items) =>
    set({
      clipboard: items.length ? { mode: "cut", items: items.map((i) => ({ ...i })) } : null,
      cutIconIds: items.map((i) => i.id),
    }),
  clear: () => set({ clipboard: null, cutIconIds: [] }),
  hasClipboard: () => Boolean(get().clipboard?.items.length),
}));
