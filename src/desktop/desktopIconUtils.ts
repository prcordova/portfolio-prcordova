import type { DesktopIconModel } from "./desktopIcons";
import { DOCUMENTOS_FOLDER_ID } from "./documentosFolder";

export function isUserDropTargetFolder(icon: DesktopIconModel) {
  return Boolean(icon.isUserFolder || (icon.userItem && icon.windowType === "folder"));
}

/** Pastas que aceitam soltar atalhos (criadas pelo usuário ou Documentos). */
export function isFolderDropTarget(icon: DesktopIconModel) {
  return isUserDropTargetFolder(icon) || icon.id === DOCUMENTOS_FOLDER_ID || Boolean(icon.isDocumentosFolder);
}

/** Verifica se `iconId` está dentro da árvore de `ancestorFolderId`. */
export function isIconInsideFolder(
  icons: DesktopIconModel[],
  iconId: string,
  ancestorFolderId: string
) {
  let current: DesktopIconModel | undefined = icons.find((i) => i.id === iconId);
  while (current?.parentId) {
    if (current.parentId === ancestorFolderId) return true;
    const parentId = current.parentId;
    current = icons.find((i) => i.id === parentId);
  }
  return false;
}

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
