import type { DesktopIconModel } from "./desktopIcons";

export function isCustomDesktopIcon(icon: DesktopIconModel) {
  return Boolean(
    icon.userItem ||
    icon.steamGameId ||
    icon.imageFileSrc ||
    icon.id.startsWith("desktop-") ||
    icon.id.startsWith("user-")
  );
}

export function isRootDesktopIcon(icon: DesktopIconModel) {
  return !icon.parentId;
}

export function newDesktopItemId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 7)}`;
}

export function cloneIconForCopy(icon: DesktopIconModel): DesktopIconModel {
  const id = newDesktopItemId(`desktop-copy-${icon.id.slice(0, 12)}`);
  const now = Date.now();
  const windowId =
    icon.windowType === "folder"
      ? `folder-${id}`
      : icon.windowType === "textFile"
        ? `text-${id}`
        : `${icon.windowType}-${id}`;
  const userFileId = icon.userFileId ? id : undefined;
  return {
    ...icon,
    id,
    userItem: true,
    userFileId,
    createdAt: now,
    modifiedAt: now,
    windowId,
    parentId: null,
  };
}
