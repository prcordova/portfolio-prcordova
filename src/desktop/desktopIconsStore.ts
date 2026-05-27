import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cellKey } from "./desktopConfig";
import { INITIAL_DESKTOP_ICONS, type DesktopIconModel } from "./desktopIcons";
import {
  canTrashDesktopIcon,
  computeVisibleIcons,
  getBuiltinDefault,
  listTrashedItems,
  type DesktopIconsPersist,
  type TrashedDesktopIcon,
} from "./desktopTrash";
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
    if (
      icon.steamGameId ||
      icon.imageFileSrc ||
      icon.id.startsWith("desktop-game-") ||
      icon.id.startsWith("desktop-image-")
    ) {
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
export type TrashIconResult = "trashed" | "not_allowed" | "not_found";

type DesktopIconsState = DesktopIconsPersist & {
  setIcons: (icons: DesktopIconModel[]) => void;
  moveIcon: (id: string, col: number, row: number) => void;
  addSteamGameShortcut: (gameId: string, position?: { col: number; row: number }) => ShortcutAddResult;
  addImageFileShortcut: (src: string, label: string, position?: { col: number; row: number }) => ShortcutAddResult;
  trashIcon: (id: string) => TrashIconResult;
  restoreFromTrash: (id: string) => boolean;
  getVisibleIcons: () => DesktopIconModel[];
  getTrashedItems: () => TrashedDesktopIcon[];
};

function safeImageId(src: string) {
  const base = src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "img";
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function snapshotForTrash(icon: DesktopIconModel): DesktopIconModel {
  return { ...icon };
}

export const useDesktopIconsStore = create<DesktopIconsState>()(
  persist(
    (set, get) => ({
      icons: INITIAL_DESKTOP_ICONS,
      trashedBuiltinIds: [],
      trashedCustom: [],

      getVisibleIcons: () => computeVisibleIcons(get()),
      getTrashedItems: () => listTrashedItems(get()),

      setIcons: (icons) => set({ icons: normalizeIcons(icons) }),

      moveIcon: (id, col, row) => {
        const visible = computeVisibleIcons(get());
        const origin = visible.find((i) => i.id === id);
        if (!origin) return;

        set((s) => {
          const occupant = s.icons.find((i) => i.id !== id && i.col === col && i.row === row);
          const patchIcon = (i: DesktopIconModel) =>
            i.id === id ? { ...i, col, row } : i;

          if (!occupant) {
            const hasEntry = s.icons.some((i) => i.id === id);
            if (hasEntry) {
              return { icons: s.icons.map(patchIcon) };
            }
            return { icons: [...s.icons, { ...origin, col, row }] };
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

        const visible = computeVisibleIcons(get());
        if (visible.some((i) => i.steamGameId === gameId)) return "exists";

        const slot = position ?? findNextFreeDesktopCell(visible);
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

        set((s) => ({
          trashedBuiltinIds: s.trashedBuiltinIds,
          trashedCustom: s.trashedCustom.filter((t) => t.id !== icon.id),
          icons: [...s.icons.filter((i) => i.id !== icon.id), icon],
        }));
        return "added";
      },

      addImageFileShortcut: (src, label, position) => {
        if (!src) return "unknown";

        const visible = computeVisibleIcons(get());
        if (visible.some((i) => i.imageFileSrc === src)) return "exists";

        const fileId = safeImageId(src);
        const slot = position ?? findNextFreeDesktopCell(visible);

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

        set((s) => ({
          trashedBuiltinIds: s.trashedBuiltinIds,
          trashedCustom: s.trashedCustom.filter((t) => t.id !== icon.id),
          icons: [...s.icons.filter((i) => i.id !== icon.id), icon],
        }));
        return "added";
      },

      trashIcon: (id) => {
        if (!canTrashDesktopIcon(id)) return "not_allowed";

        const visible = computeVisibleIcons(get());
        const icon = visible.find((i) => i.id === id);
        if (!icon) return "not_found";

        const isBuiltin = Boolean(getBuiltinDefault(id));

        set((s) => {
          if (isBuiltin) {
            if (s.trashedBuiltinIds.includes(id)) return s;
            return {
              icons: s.icons.filter((i) => i.id !== id),
              trashedBuiltinIds: [...s.trashedBuiltinIds, id],
              trashedCustom: s.trashedCustom,
            };
          }

          if (s.trashedCustom.some((t) => t.id === id)) return s;
          return {
            icons: s.icons.filter((i) => i.id !== id),
            trashedBuiltinIds: s.trashedBuiltinIds,
            trashedCustom: [
              ...s.trashedCustom,
              {
                id,
                trashedAt: Date.now(),
                icon: snapshotForTrash(icon),
                isBuiltin: false,
              },
            ],
          };
        });

        return "trashed";
      },

      restoreFromTrash: (id) => {
        const state = get();
        const isBuiltinTrashed = state.trashedBuiltinIds.includes(id);
        const customEntry = state.trashedCustom.find((t) => t.id === id);
        if (!isBuiltinTrashed && !customEntry) return false;

        set((s) => {
          const trashedBuiltinIds = s.trashedBuiltinIds.filter((x) => x !== id);
          const trashedCustom = s.trashedCustom.filter((t) => t.id !== id);
          let icons = s.icons.filter((i) => i.id !== id);

          if (customEntry) {
            const def = getBuiltinDefault(id);
            const restored = def ?? customEntry.icon;
            icons = [...icons, restored];
          }

          return { icons, trashedBuiltinIds, trashedCustom };
        });

        return true;
      },
    }),
    {
      name: "portfolio-desktop-icons",
      version: 2,
      migrate: (persisted, version) => {
        const raw = persisted as Partial<DesktopIconsState>;
        const icons = normalizeIcons(raw.icons ?? INITIAL_DESKTOP_ICONS);
        if (version < 2) {
          return {
            icons,
            trashedBuiltinIds: raw.trashedBuiltinIds ?? [],
            trashedCustom: raw.trashedCustom ?? [],
          };
        }
        return {
          icons,
          trashedBuiltinIds: raw.trashedBuiltinIds ?? [],
          trashedCustom: raw.trashedCustom ?? [],
        };
      },
    }
  )
);

/** Ícones visíveis na área de trabalho (exclui os que estão na lixeira). */
export function useVisibleDesktopIcons() {
  const icons = useDesktopIconsStore((s) => s.icons);
  const trashedBuiltinIds = useDesktopIconsStore((s) => s.trashedBuiltinIds);
  const trashedCustom = useDesktopIconsStore((s) => s.trashedCustom);

  return useMemo(
    () => computeVisibleIcons({ icons, trashedBuiltinIds, trashedCustom }),
    [icons, trashedBuiltinIds, trashedCustom]
  );
}
