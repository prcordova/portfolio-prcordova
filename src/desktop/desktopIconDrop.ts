import type { DesktopIconModel } from "./desktopIcons";
import { cellToPixel, getGridMetrics, pixelToCell } from "./desktopConfig";
import { resolveDesktopIcon } from "./desktopIconResolve";
import { isUserDropTargetFolder } from "./desktopIconUtils";
import type { MoveIntoFolderResult, TrashIconResult } from "./desktopIconsStore";

function rectsOverlap(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number }
) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function iconRect(icon: DesktopIconModel, metrics: ReturnType<typeof getGridMetrics>) {
  const { x, y } = cellToPixel(icon.col, icon.row, metrics);
  return {
    left: x,
    top: y,
    right: x + metrics.iconW,
    bottom: y + metrics.cellH,
  };
}

function ghostRect(clientX: number, clientY: number, metrics: ReturnType<typeof getGridMetrics>) {
  const w = metrics.iconW;
  const h = metrics.cellH;
  return {
    left: clientX - w / 2,
    top: clientY - h / 2,
    right: clientX + w / 2,
    bottom: clientY + h / 2,
  };
}

export type IconDropResult =
  | { kind: "desktop" }
  | { kind: "folder"; folderId: string }
  | { kind: "recycle" }
  | { kind: "cancelled" };

export function resolveIconDropAt(
  clientX: number,
  clientY: number,
  iconId: string,
  sourceParentId: string | null,
  visibleDesktopIcons: DesktopIconModel[],
  metrics: ReturnType<typeof getGridMetrics>
): IconDropResult {
  const dragged = ghostRect(clientX, clientY, metrics);

  for (const target of visibleDesktopIcons) {
    if (target.id === iconId || !isUserDropTargetFolder(target)) continue;
    if (rectsOverlap(dragged, iconRect(target, metrics))) {
      if (target.id !== sourceParentId) return { kind: "folder", folderId: target.id };
      return { kind: "cancelled" };
    }
  }

  const recycle = visibleDesktopIcons.find((i) => i.id === "recycle");
  if (recycle && iconId !== "recycle" && rectsOverlap(dragged, iconRect(recycle, metrics))) {
    return { kind: "recycle" };
  }

  const el = document.elementFromPoint(clientX, clientY);
  const folderWin = el?.closest("[data-folder-window]");
  if (folderWin) {
    const folderId = folderWin.getAttribute("data-folder-id");
    if (folderId && folderId !== sourceParentId && folderId !== iconId) {
      return { kind: "folder", folderId };
    }
    return { kind: "cancelled" };
  }

  if (el?.closest("[data-desktop-surface]")) {
    return { kind: "desktop" };
  }

  return { kind: "cancelled" };
}

export function applyIconDropResult(
  result: IconDropResult,
  clientX: number,
  clientY: number,
  iconId: string,
  sourceParentId: string | null,
  allIcons: DesktopIconModel[],
  metrics: ReturnType<typeof getGridMetrics>,
  actions: {
    moveIconToDesktop: (id: string, col: number, row: number) => boolean;
    moveIcon: (id: string, col: number, row: number) => void;
    moveIconIntoFolder: (iconId: string, folderId: string) => MoveIntoFolderResult;
    trashIcon: (id: string) => TrashIconResult;
  }
): string | null {
  const icon = resolveDesktopIcon({ icons: allIcons }, iconId);

  if (result.kind === "folder") {
    const folder = resolveDesktopIcon({ icons: allIcons }, result.folderId);
    const move = actions.moveIconIntoFolder(iconId, result.folderId);
    if (move === "moved" && icon && folder) {
      return `"${icon.label}" foi movido para "${folder.label}".`;
    }
    return null;
  }

  if (result.kind === "recycle") {
    const move = actions.trashIcon(iconId);
    if (move === "trashed" && icon) return `"${icon.label}" foi movido para a Lixeira.`;
    return null;
  }

  if (result.kind === "desktop") {
    const { col, row } = pixelToCell(clientX, clientY, metrics);
    if (sourceParentId) actions.moveIconToDesktop(iconId, col, row);
    else actions.moveIcon(iconId, col, row);
    if (icon) return `"${icon.label}" foi movido para a Área de Trabalho.`;
    return null;
  }

  return null;
}
