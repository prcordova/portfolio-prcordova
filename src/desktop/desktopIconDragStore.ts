import { create } from "zustand";
import type { DesktopIconKind } from "./desktopIcons";

export type ExternalIconDrag = {
  iconId: string;
  sourceParentId: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  label: string;
  icon: DesktopIconKind;
  thumbnailSrc?: string;
};

type DragStore = {
  drag: ExternalIconDrag | null;
  begin: (drag: Omit<ExternalIconDrag, "x" | "y">) => void;
  move: (x: number, y: number) => void;
  end: () => void;
};

export const useDesktopIconDragStore = create<DragStore>((set) => ({
  drag: null,
  begin: (drag) => set({ drag: { ...drag, x: drag.startX, y: drag.startY } }),
  move: (x, y) => set((s) => (s.drag ? { drag: { ...s.drag, x, y } } : s)),
  end: () => set({ drag: null }),
}));
