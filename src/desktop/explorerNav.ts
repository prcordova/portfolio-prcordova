/** Navegação inicial do Explorador (atalhos da área de trabalho, payload da janela). */

import { DOCUMENTOS_FOLDER_ID } from "./documentosFolder";

export type ExplorerQuickPath = "desktop" | "documentos" | "downloads" | "imagens";

export type ExplorerNavState =
  | { mode: "quick"; path: ExplorerQuickPath }
  | { mode: "disk"; segments: string[] }
  | { mode: "folder"; folderId: string };

export const STEAM_FOLDER_SEGMENTS = ["Program Files", "Steam"] as const;

export const STEAM_EXPLORER_NAV: ExplorerNavState = {
  mode: "disk",
  segments: [...STEAM_FOLDER_SEGMENTS],
};

export const DESKTOP_EXPLORER_NAV: ExplorerNavState = { mode: "quick", path: "desktop" };

export const DOCUMENTOS_NAV: ExplorerNavState = { mode: "quick", path: "documentos" };

export function folderExplorerNav(folderId: string): ExplorerNavState {
  return { mode: "folder", folderId };
}

export const DOCUMENTOS_FOLDER_NAV = folderExplorerNav(DOCUMENTOS_FOLDER_ID);

const QUICK_PATHS = new Set<ExplorerQuickPath>(["desktop", "documentos", "downloads", "imagens"]);

export function parseExplorerInitialNav(payload: Record<string, unknown> | undefined): ExplorerNavState | null {
  const folderId = payload?.folderId;
  if (typeof folderId === "string" && folderId.length > 0) {
    return folderExplorerNav(folderId);
  }

  const raw = payload?.initialNav;
  if (!raw || typeof raw !== "object") return null;

  const nav = raw as { mode?: string; path?: string; segments?: unknown; folderId?: string };

  if (nav.mode === "folder" && typeof nav.folderId === "string" && nav.folderId.length > 0) {
    return folderExplorerNav(nav.folderId);
  }

  if (nav.mode === "quick" && typeof nav.path === "string" && QUICK_PATHS.has(nav.path as ExplorerQuickPath)) {
    return { mode: "quick", path: nav.path as ExplorerQuickPath };
  }

  if (nav.mode === "disk" && Array.isArray(nav.segments) && nav.segments.every((s) => typeof s === "string")) {
    const segments = nav.segments as string[];
    if (
      segments.length === STEAM_FOLDER_SEGMENTS.length &&
      segments.every((s, i) => s === STEAM_FOLDER_SEGMENTS[i])
    ) {
      return STEAM_EXPLORER_NAV;
    }
    return { mode: "disk", segments: [...segments] };
  }

  return null;
}

export function parseExplorerSelectedGameId(payload: Record<string, unknown> | undefined): string | null {
  const id = payload?.selectedGameId;
  return typeof id === "string" && id.length > 0 ? id : null;
}

export function parseExplorerPreviewImage(payload: Record<string, unknown> | undefined): string | null {
  const src = payload?.previewImageSrc;
  return typeof src === "string" && src.length > 0 ? src : null;
}
