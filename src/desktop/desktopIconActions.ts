import type { DesktopIconModel } from "./desktopIcons";
import type { AppWindow } from "./types";
import { buildDesktopIconPayload } from "./desktopIconActionsPayload";
import { defaultWindowRect } from "./windowLayout";

type OpenWindow = (type: AppWindow["type"], opts?: Partial<AppWindow>) => string;

export { buildDesktopIconPayload };

export function openDesktopIcon(icon: DesktopIconModel, open: OpenWindow) {
  if (icon.isUserFolder || icon.windowType === "folder") {
    open("folder", {
      id: icon.windowId,
      title: icon.label,
      icon: "folder",
      rect: defaultWindowRect("folder"),
      payload: { folderId: icon.id },
    });
    return;
  }

  if (icon.windowType === "textFile" || icon.userFileId) {
    open("textFile", {
      id: icon.windowId,
      title: icon.label,
      icon: "txt",
      rect: defaultWindowRect("textFile"),
      payload: { userFileId: icon.userFileId ?? icon.id },
    });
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
