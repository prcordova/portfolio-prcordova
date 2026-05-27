import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cellKey } from "./desktopConfig";
import { DOCUMENTOS_FOLDER_NAV } from "./explorerNav";
import {
  DOCUMENTOS_FOLDER_ID,
  isDocumentosFolderId,
  isDocumentosMemberId,
} from "./documentosFolder";
import {
  DEFAULT_INDEX_HTML,
  DEFAULT_USER_FILE_CONTENTS,
  INDEX_HTML_ICON,
  INDEX_HTML_ICON_ID,
  INDEX_HTML_USER_FILE_ID,
  ensureIndexHtmlOnDesktop,
  repairUserFileIcon,
} from "./desktopHtmlFiles";
import { INITIAL_DESKTOP_ICONS, type DesktopIconModel } from "./desktopIcons";
import { useDesktopClipboardStore } from "./desktopClipboardStore";
import {
  cloneIconForCopy,
  isCustomDesktopIcon,
  isIconInsideFolder,
  isFolderDropTarget,
  newDesktopItemId,
} from "./desktopIconUtils";
import type { DesktopSortBy } from "./desktopSort";
import { sortRootIcons } from "./desktopSort";
import {
  canTrashDesktopIcon,
  computeVisibleIcons,
  getBuiltinDefault,
  getFolderChildren,
  listTrashedItems,
  type DesktopIconsPersist,
  type TrashedDesktopIcon,
} from "./desktopTrash";
import { resolveDesktopIcon, upsertDesktopIcon } from "./desktopIconResolve";
import { findGame, gameImageSrc } from "./explorerFileSystem";
import { STEAM_EXPLORER_NAV } from "./explorerNav";

const MAX_GRID_SCAN = 48;

function normalizeIcons(icons: DesktopIconModel[]): DesktopIconModel[] {
  const byId = new Map(icons.map((i) => [i.id, i]));
  const merged: DesktopIconModel[] = [];

  for (const builtin of INITIAL_DESKTOP_ICONS) {
    const stored = byId.get(builtin.id);
    let entry = stored ?? builtin;
    if (builtin.id === DOCUMENTOS_FOLDER_ID) {
      entry = {
        ...builtin,
        ...entry,
        windowType: "explorer",
        windowId: "explorer-docs",
        windowTitle: "Documentos",
        isDocumentosFolder: true,
        explorerInitialNav: DOCUMENTOS_FOLDER_NAV,
      };
    }
    merged.push(entry);
    byId.delete(builtin.id);
  }

  for (const icon of byId.values()) {
    if (isCustomDesktopIcon(icon)) merged.push(icon);
  }

  if (!merged.some((i) => i.id === INDEX_HTML_ICON_ID)) {
    merged.push(INDEX_HTML_ICON);
  }

  return merged.map((icon) => ensureIndexHtmlOnDesktop(repairUserFileIcon(icon)));
}

function mergeUserFileContents(contents: Record<string, string> | undefined) {
  return { ...DEFAULT_USER_FILE_CONTENTS, ...contents };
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
export type PasteResult = "pasted" | "empty" | "no_space";
export type MoveIntoFolderResult = "moved" | "invalid_target" | "invalid_cycle" | "not_found";

type DesktopIconsState = DesktopIconsPersist & {
  sortBy: DesktopSortBy;
  userFileContents: Record<string, string>;
  setIcons: (icons: DesktopIconModel[]) => void;
  setSortBy: (sortBy: DesktopSortBy) => void;
  moveIcon: (id: string, col: number, row: number) => void;
  moveIconIntoFolder: (iconId: string, folderId: string) => MoveIntoFolderResult;
  moveIconToDesktop: (iconId: string, col: number, row: number) => boolean;
  renameIcon: (id: string, label: string) => boolean;
  addSteamGameShortcut: (gameId: string, position?: { col: number; row: number }) => ShortcutAddResult;
  addImageFileShortcut: (src: string, label: string, position?: { col: number; row: number }) => ShortcutAddResult;
  createUserFolder: (parentId?: string | null) => string;
  createUserTextFile: (parentId?: string | null) => string;
  setUserFileContent: (userFileId: string, content: string) => void;
  getUserFileContent: (userFileId: string) => string;
  pasteFromClipboard: () => PasteResult;
  trashIcon: (id: string) => TrashIconResult;
  restoreFromTrash: (id: string) => boolean;
  getVisibleIcons: () => DesktopIconModel[];
  getTrashedItems: () => TrashedDesktopIcon[];
  getFolderChildren: (folderId: string) => DesktopIconModel[];
};

function snapshotForTrash(icon: DesktopIconModel): DesktopIconModel {
  return { ...icon };
}

function safeImageId(src: string) {
  const base = src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "img";
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export const useDesktopIconsStore = create<DesktopIconsState>()(
  persist(
    (set, get) => ({
      icons: INITIAL_DESKTOP_ICONS,
      trashedBuiltinIds: [],
      trashedCustom: [],
      sortBy: "name",
      userFileContents: { ...DEFAULT_USER_FILE_CONTENTS },

      getVisibleIcons: () => computeVisibleIcons(get()),
      getTrashedItems: () => listTrashedItems(get()),
      getFolderChildren: (folderId) => getFolderChildren(get(), folderId),

      setIcons: (icons) => set({ icons: normalizeIcons(icons) }),

      setSortBy: (sortBy) => {
        const visible = computeVisibleIcons(get());
        const sorted = sortRootIcons(visible, sortBy);
        const sortedIds = new Set(sorted.map((i) => i.id));
        set((s) => ({
          sortBy,
          icons: s.icons.map((i) => {
            if (!sortedIds.has(i.id)) return i;
            const next = sorted.find((x) => x.id === i.id);
            return next ?? i;
          }),
        }));
      },

      moveIconIntoFolder: (iconId, folderId) => {
        const state = get();
        const icon = resolveDesktopIcon(state, iconId);
        const folder = resolveDesktopIcon(state, folderId);
        if (!icon || !folder) return "not_found";
        if (!isFolderDropTarget(folder)) return "invalid_target";
        if (iconId === folderId) return "invalid_target";
        if (isIconInsideFolder(state.icons, folderId, iconId)) return "invalid_cycle";

        const children = getFolderChildren(state, folderId);
        const slot = findNextFreeDesktopCell(children);

        const patch: Partial<DesktopIconModel> = {
          parentId: folderId,
          col: slot.col,
          row: slot.row,
        };
        if (isDocumentosMemberId(iconId)) {
          patch.awayFromDocumentosFolder = !isDocumentosFolderId(folderId);
        }

        set((s) => ({
          icons: normalizeIcons(upsertDesktopIcon(s.icons, iconId, patch)),
        }));
        return "moved";
      },

      moveIconToDesktop: (iconId, col, row) => {
        const state = get();
        const icon = resolveDesktopIcon(state, iconId);
        if (!icon) return false;

        const visible = computeVisibleIcons(state);
        const occupant = visible.find((i) => i.id !== iconId && i.col === col && i.row === row);
        const parentId = icon.parentId ?? null;

        const patch: Partial<DesktopIconModel> = { parentId: null, col, row };
        if (isDocumentosMemberId(iconId)) {
          patch.awayFromDocumentosFolder = true;
        }

        set((s) => {
          let icons = normalizeIcons(upsertDesktopIcon(s.icons, iconId, patch));
          if (occupant) {
            const origin = parentId
              ? getFolderChildren({ ...s, icons }, parentId).find((i) => i.id === iconId)
              : resolveDesktopIcon({ icons }, iconId);
            if (origin) {
              icons = upsertDesktopIcon(icons, occupant.id, { col: origin.col, row: origin.row });
            }
          }
          return { icons: normalizeIcons(icons) };
        });
        return true;
      },

      moveIcon: (id, col, row) => {
        const state = get();
        const icon = resolveDesktopIcon(state, id);
        if (!icon) return;

        const parentId = icon.parentId ?? null;
        const scopeIcons = parentId
          ? getFolderChildren(state, parentId)
          : computeVisibleIcons(state);

        set((s) => {
          const occupant = s.icons.find(
            (i) =>
              i.id !== id &&
              i.col === col &&
              i.row === row &&
              (i.parentId ?? null) === parentId
          );

          if (!occupant) {
            return {
              icons: normalizeIcons(upsertDesktopIcon(s.icons, id, { col, row, parentId })),
            };
          }

          const origin = scopeIcons.find((i) => i.id === id) ?? icon;
          let icons = normalizeIcons(upsertDesktopIcon(s.icons, id, { col, row, parentId }));
          icons = upsertDesktopIcon(icons, occupant.id, { col: origin.col, row: origin.row });
          return { icons: normalizeIcons(icons) };
        });
      },

      renameIcon: (id, label) => {
        const trimmed = label.trim();
        if (!trimmed || id === "recycle") return false;
        set((s) => ({
          icons: s.icons.map((i) =>
            i.id === id
              ? {
                  ...i,
                  label: trimmed,
                  windowTitle: i.isUserFolder || i.userFileId ? trimmed : i.windowTitle,
                  modifiedAt: Date.now(),
                }
              : i
          ),
        }));
        return true;
      },

      createUserFolder: (parentId = null) => {
        const now = Date.now();
        const id = newDesktopItemId("user-folder");
        const scope = parentId ? getFolderChildren(get(), parentId) : computeVisibleIcons(get());
        const slot = findNextFreeDesktopCell(scope);
        const icon: DesktopIconModel = {
          id,
          icon: "folder",
          label: "Nova pasta",
          col: slot.col,
          row: slot.row,
          windowType: "explorer",
          windowId: `explorer-folder-${id}`,
          windowTitle: "Nova pasta",
          userItem: true,
          isUserFolder: true,
          parentId: parentId ?? null,
          createdAt: now,
          modifiedAt: now,
        };
        set((s) => ({ icons: [...s.icons, icon] }));
        return id;
      },

      createUserTextFile: (parentId = null) => {
        const now = Date.now();
        const id = newDesktopItemId("user-txt");
        const userFileId = id;
        const label = "Novo Documento de Texto.txt";
        const scope = parentId ? getFolderChildren(get(), parentId) : computeVisibleIcons(get());
        const slot = findNextFreeDesktopCell(scope);
        const icon: DesktopIconModel = {
          id,
          icon: "txt",
          label,
          col: slot.col,
          row: slot.row,
          windowType: "textFile",
          windowId: `text-${id}`,
          windowTitle: label,
          userItem: true,
          userFileId,
          parentId: parentId ?? null,
          createdAt: now,
          modifiedAt: now,
          sizeKb: 1,
        };
        set((s) => ({
          icons: [...s.icons, icon],
          userFileContents: { ...s.userFileContents, [userFileId]: "" },
        }));
        return id;
      },

      setUserFileContent: (userFileId, content) => {
        set((s) => ({
          userFileContents: { ...s.userFileContents, [userFileId]: content },
          icons: s.icons.map((i) =>
            i.userFileId === userFileId ? { ...i, modifiedAt: Date.now(), sizeKb: Math.max(1, Math.ceil(content.length / 1024)) } : i
          ),
        }));
      },

      getUserFileContent: (userFileId) => get().userFileContents[userFileId] ?? "",

      pasteFromClipboard: () => {
        const clip = useDesktopClipboardStore.getState().clipboard;
        if (!clip?.items.length) return "empty";

        const state = get();
        let visible = computeVisibleIcons(state);
        const additions: DesktopIconModel[] = [];
        const updates: DesktopIconModel[] = [];
        const contentPatch: Record<string, string> = {};

        for (const item of clip.items) {
          if (clip.mode === "cut") {
            const existing = state.icons.find((i) => i.id === item.id);
            if (!existing) continue;
            const slot = findNextFreeDesktopCell([...visible, ...additions]);
            const moved = {
              ...existing,
              col: slot.col,
              row: slot.row,
              parentId: null,
              modifiedAt: Date.now(),
            };
            updates.push(moved);
            visible = [...visible.filter((i) => i.id !== item.id), moved];
          } else {
            const clone = cloneIconForCopy(item);
            const slot = findNextFreeDesktopCell([...visible, ...additions]);
            clone.col = slot.col;
            clone.row = slot.row;
            if (clone.userFileId && item.userFileId) {
              contentPatch[clone.userFileId] = state.userFileContents[item.userFileId] ?? "";
            }
            additions.push(clone);
            visible = [...visible, clone];
          }
        }

        if (!additions.length && !updates.length) return "no_space";

        set((s) => {
          let icons = [...s.icons];
          for (const u of updates) {
            icons = icons.map((i) => (i.id === u.id ? u : i));
          }
          return {
            icons: normalizeIcons([...icons, ...additions]),
            userFileContents: { ...s.userFileContents, ...contentPatch },
          };
        });

        useDesktopClipboardStore.getState().clear();
        return "pasted";
      },

      addSteamGameShortcut: (gameId, position) => {
        const game = findGame(gameId);
        if (!game) return "unknown";

        const visible = computeVisibleIcons(get());
        if (visible.some((i) => i.steamGameId === gameId)) return "exists";

        const slot = position ?? findNextFreeDesktopCell(visible);
        const thumb = gameImageSrc(game) ?? undefined;
        const now = Date.now();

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
          createdAt: now,
          modifiedAt: now,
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
        const now = Date.now();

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
          createdAt: now,
          modifiedAt: now,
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
        const inFolder = get().icons.some((i) => i.parentId && i.id === id);
        const icon =
          visible.find((i) => i.id === id) ?? (inFolder ? get().icons.find((i) => i.id === id) : undefined);
        if (!icon) return "not_found";

        const isBuiltin = Boolean(getBuiltinDefault(id));

        set((s) => {
          const childIds = s.icons.filter((i) => i.parentId === id).map((i) => i.id);
          if (isBuiltin) {
            if (s.trashedBuiltinIds.includes(id)) return s;
            return {
              icons: s.icons.filter((i) => i.id !== id && !childIds.includes(i.id)),
              trashedBuiltinIds: [...s.trashedBuiltinIds, id],
              trashedCustom: s.trashedCustom,
            };
          }

          if (s.trashedCustom.some((t) => t.id === id)) return s;
          return {
            icons: s.icons.filter((i) => i.id !== id && !childIds.includes(i.id)),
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

        useDesktopClipboardStore.getState().clear();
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
      version: 6,
      partialize: (s) => ({
        icons: s.icons,
        trashedBuiltinIds: s.trashedBuiltinIds,
        trashedCustom: s.trashedCustom,
        sortBy: s.sortBy,
        userFileContents: s.userFileContents,
      }),
      migrate: (persisted, version) => {
        const raw = persisted as Partial<DesktopIconsState>;
        let icons = normalizeIcons(raw.icons ?? INITIAL_DESKTOP_ICONS);
        if (version < 4) {
          icons = normalizeIcons(icons);
        }
        if (version < 5) {
          icons = normalizeIcons(icons);
        }
        if (version < 6) {
          icons = normalizeIcons(icons);
        }
        const userFileContents = mergeUserFileContents(raw.userFileContents);
        if (version < 6) {
          const existing = raw.userFileContents?.[INDEX_HTML_USER_FILE_ID];
          if (!existing?.trim() || existing.includes("Olá, mundo")) {
            userFileContents[INDEX_HTML_USER_FILE_ID] = DEFAULT_INDEX_HTML;
          }
        }
        return {
          icons,
          trashedBuiltinIds: raw.trashedBuiltinIds ?? [],
          trashedCustom: raw.trashedCustom ?? [],
          sortBy: raw.sortBy ?? "name",
          userFileContents,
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
