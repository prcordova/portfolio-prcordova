import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cellKey } from "./desktopConfig";
import {
  BUILTIN_DESKTOP_ICON_IDS,
  INITIAL_DESKTOP_ICONS,
  type DesktopIconModel,
} from "./desktopIcons";
import { findGame, gameImageSrc } from "./explorerFileSystem";
import { STEAM_EXPLORER_NAV } from "./explorerNav";

const MAX_GRID_SCAN = 48;

function normalizeIcons(icons: DesktopIconModel[]): DesktopIconModel[] {
  const byId = new Map(icons.map((i) => [i.id, i]));
  const merged: DesktopIconModel[] = [];

  for (const builtin of INITIAL_DESKTOP_ICONS) {
    merged.push(byId.get(builtin.id) ?? builtin);
    byId.delete(builtin.id);
  }

  for (const icon of byId.values()) {
    if (icon.steamGameId || icon.imageFileSrc || icon.id.startsWith("desktop-game-") || icon.id.startsWith("desktop-image-")) {
      merged.push(icon);
    }
  }

  return merged;
}

export function findNextFreeDesktopCell(icons: DesktopIconModel[]) {
  const occupied = new Set(icons.map((i) => cellKey(i.col, i.row)));

  for (let row = 0; row < MAX_GRID_SCAN; row++) {
    for (let col = 0; col < 12; col++) {
      if (!occupied.has(cellKey(col, row))) return { col, row };
    }
  }

  return { col: 0, row: icons.length };
}

export type ShortcutAddResult = "added" | "exists" | "unknown";

type DesktopIconsState = {
  icons: DesktopIconModel[];
  setIcons: (icons: DesktopIconModel[]) => void;
  moveIcon: (id: string, col: number, row: number) => void;
  addSteamGameShortcut: (gameId: string, position?: { col: number; row: number }) => ShortcutAddResult;
  addImageFileShortcut: (src: string, label: string, position?: { col: number; row: number }) => ShortcutAddResult;
  removeIcon: (id: string) => void;
};

function safeImageId(src: string) {
  const base = src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "img";
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export const useDesktopIconsStore = create<DesktopIconsState>()(
  persist(
    (set, get) => ({
      icons: INITIAL_DESKTOP_ICONS,

      setIcons: (icons) => set({ icons: normalizeIcons(icons) }),

      moveIcon: (id, col, row) => {
        const origin = get().icons.find((i) => i.id === id);
        if (!origin) return;

        set((s) => {
          const occupant = s.icons.find((i) => i.id !== id && i.col === col && i.row === row);
          if (!occupant) {
            return { icons: s.icons.map((i) => (i.id === id ? { ...i, col, row } : i)) };
          }
          return {
            icons: s.icons.map((i) => {
              if (i.id === id) return { ...i, col, row };
              if (i.id === occupant.id) return { ...i, col: origin.col, row: origin.row };
              return i;
            }),
          };
        });
      },

      addSteamGameShortcut: (gameId, position) => {
        const game = findGame(gameId);
        if (!game) return "unknown";

        const existing = get().icons.find((i) => i.steamGameId === gameId);
        if (existing) return "exists";

        const slot = position ?? findNextFreeDesktopCell(get().icons);
        const thumb = gameImageSrc(game) ?? undefined;

        const icon: DesktopIconModel = {
          id: `desktop-game-${gameId}`,
          icon: "game",
          label: game.name,
          col: slot.col,
          row: slot.row,
          windowType: "explorer",
          windowId: `explorer-game-${gameId}`,
          windowTitle: game.name,
          explorerInitialNav: STEAM_EXPLORER_NAV,
          steamGameId: gameId,
          thumbnailSrc: thumb,
        };

        set((s) => ({ icons: [...s.icons, icon] }));
        return "added";
      },

      addImageFileShortcut: (src, label, position) => {
        if (!src) return "unknown";

        const existing = get().icons.find((i) => i.imageFileSrc === src);
        if (existing) return "exists";

        const fileId = safeImageId(src);
        const slot = position ?? findNextFreeDesktopCell(get().icons);

        const icon: DesktopIconModel = {
          id: `desktop-image-${fileId}`,
          icon: "folder",
          label,
          col: slot.col,
          row: slot.row,
          windowType: "explorer",
          windowId: `explorer-image-${fileId}`,
          windowTitle: label,
          explorerInitialNav: { mode: "quick", path: "imagens" },
          imageFileSrc: src,
          thumbnailSrc: src,
        };

        set((s) => ({ icons: [...s.icons, icon] }));
        return "added";
      },

      removeIcon: (id) => {
        if (BUILTIN_DESKTOP_ICON_IDS.has(id)) return;
        set((s) => ({ icons: s.icons.filter((i) => i.id !== id) }));
      },
    }),
    {
      name: "portfolio-desktop-icons",
      version: 1,
      migrate: (persisted) => {
        const state = persisted as DesktopIconsState;
        return { ...state, icons: normalizeIcons(state.icons ?? INITIAL_DESKTOP_ICONS) };
      },
    }
  )
);
