import type { DesktopIconModel } from "./desktopIcons";
import { isHtmlFileLabel } from "./desktopHtmlFiles";
import { folderExplorerNav } from "./explorerNav";
import type { AppWindow } from "./types";
import { defaultWindowRect } from "./windowLayout";

type OpenWindow = (type: AppWindow["type"], opts?: Partial<AppWindow>) => string;

export function buildDesktopIconPayload(icon: DesktopIconModel): Record<string, unknown> | undefined {
  const payload: Record<string, unknown> = {};
  if (icon.isUserFolder || icon.isDocumentosFolder) {
    payload.initialNav = folderExplorerNav(icon.id);
    payload.folderId = icon.id;
  } else if (icon.explorerInitialNav) {
    payload.initialNav = icon.explorerInitialNav;
  }
  if (icon.steamGameId) payload.selectedGameId = icon.steamGameId;
  if (icon.imageFileSrc) payload.previewImageSrc = icon.imageFileSrc;
  if (icon.markdownDocId) payload.markdownDocId = icon.markdownDocId;
  return Object.keys(payload).length > 0 ? payload : undefined;
}

function openFolderInExplorer(icon: DesktopIconModel, open: OpenWindow) {
  open("explorer", {
    id: icon.windowId.startsWith("explorer-") ? icon.windowId : `explorer-folder-${icon.id}`,
    title: icon.label,
    icon: "folder",
    rect: defaultWindowRect("explorer"),
    payload: buildDesktopIconPayload(icon),
  });
}

export function openDesktopIcon(icon: DesktopIconModel, open: OpenWindow) {
  const isTextOrHtmlFile =
    !icon.isUserFolder &&
    (icon.windowType === "textFile" ||
      icon.userFileId ||
      icon.icon === "txt" ||
      isHtmlFileLabel(icon.label));

  if (isTextOrHtmlFile) {
    open("textFile", {
      id: icon.windowId,
      title: icon.label,
      icon: "txt",
      rect: defaultWindowRect("textFile"),
      payload: { userFileId: icon.userFileId ?? icon.id },
    });
    return;
  }

  if (icon.isUserFolder || icon.isDocumentosFolder || icon.windowType === "folder") {
    openFolderInExplorer(icon, open);
    return;
  }

  const preset =
    icon.windowType === "explorer"
      ? "explorer"
      : icon.windowType === "pdf"
        ? "pdf"
        : icon.windowType === "markdown"
          ? "markdown"
          : "recycle";

  open(icon.windowType, {
    id: icon.windowId,
    title: icon.windowTitle,
    icon:
      icon.icon === "recycle"
        ? "recycle"
        : icon.icon === "pdf"
          ? "pdf"
          : icon.icon === "md"
            ? "md"
            : icon.icon === "txt"
              ? "txt"
              : "folder",
    rect: defaultWindowRect(preset),
    payload: buildDesktopIconPayload(icon),
  });
}

export {
  DESKTOP_SHORTCUT_DRAG_MIME,
  STEAM_GAME_DRAG_MIME,
  readDesktopShortcutDrag,
  isDesktopShortcutDrag,
} from "./desktopShortcutDrag";
export type { DesktopShortcutDragPayload } from "./desktopShortcutDrag";
