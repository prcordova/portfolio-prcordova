import type { DesktopIconModel } from "./desktopIcons";
import { DOCUMENTOS_NAV } from "./documentosFiles";
import { DESKTOP_EXPLORER_NAV, STEAM_EXPLORER_NAV, type ExplorerNavState } from "./explorerNav";
import type { AppWindow } from "./types";

type OpenWindow = (type: AppWindow["type"], opts?: Partial<AppWindow>) => string;

export function explorerNavForIcon(icon: DesktopIconModel): ExplorerNavState {
  if (icon.explorerInitialNav) return icon.explorerInitialNav;
  if (icon.steamGameId) return STEAM_EXPLORER_NAV;
  if (icon.imageFileSrc) return { mode: "quick", path: "imagens" };
  if (icon.markdownDocId || icon.id === "technologies") return DOCUMENTOS_NAV;
  if (icon.id === "docs") return DOCUMENTOS_NAV;
  if (icon.windowType === "pdf") return DOCUMENTOS_NAV;
  if (icon.isUserFolder || icon.userItem) return DESKTOP_EXPLORER_NAV;
  return DESKTOP_EXPLORER_NAV;
}

export function openIconFileLocation(icon: DesktopIconModel, open: OpenWindow) {
  const nav = explorerNavForIcon(icon);
  const payload: Record<string, unknown> = { initialNav: nav };
  if (icon.steamGameId) payload.selectedGameId = icon.steamGameId;
  if (icon.imageFileSrc) payload.previewImageSrc = icon.imageFileSrc;

  open("explorer", {
    id: "explorer",
    title: "Explorador de Arquivos",
    icon: "folder",
    payload,
  });
}
