import type { DesktopIconModel } from "./desktopIcons";
import type { AppWindow } from "./types";
import { defaultWindowRect } from "./windowLayout";

type OpenWindow = (
  type: AppWindow["type"],
  opts?: Partial<AppWindow>
) => string;

export function buildDesktopIconPayload(icon: DesktopIconModel): Record<string, unknown> | undefined {
  const payload: Record<string, unknown> = {};
  if (icon.explorerInitialNav) payload.initialNav = icon.explorerInitialNav;
  if (icon.steamGameId) payload.selectedGameId = icon.steamGameId;
  if (icon.imageFileSrc) payload.previewImageSrc = icon.imageFileSrc;
  if (icon.markdownDocId) payload.markdownDocId = icon.markdownDocId;
  return Object.keys(payload).length > 0 ? payload : undefined;
}

export function openDesktopIcon(icon: DesktopIconModel, open: OpenWindow) {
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
