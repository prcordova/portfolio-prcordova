import type { GridMetrics } from "./desktopConfig";
import { pixelToCell } from "./desktopConfig";
import type { DesktopShortcutDragPayload } from "./desktopShortcutDrag";
import { useDesktopIconsStore, type ShortcutAddResult } from "./desktopIconsStore";

export function applyDesktopShortcutAt(
  payload: DesktopShortcutDragPayload,
  clientX: number,
  clientY: number,
  grid: GridMetrics
): ShortcutAddResult {
  const { col, row } = pixelToCell(clientX, clientY, grid);
  const store = useDesktopIconsStore.getState();

  if (payload.type === "steamGame") {
    return store.addSteamGameShortcut(payload.gameId, { col, row });
  }

  return store.addImageFileShortcut(payload.src, payload.label, { col, row });
}

export function shortcutResultMessage(result: ShortcutAddResult) {
  if (result === "added") return "Atalho criado na Área de Trabalho.";
  if (result === "exists") return "Este item já possui um atalho na Área de Trabalho.";
  return null;
}
