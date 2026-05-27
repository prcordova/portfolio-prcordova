import type { RefObject } from "react";
import type { GridMetrics } from "./desktopConfig";
import { applyDesktopShortcutAt, shortcutResultMessage } from "./desktopShortcutDrop";
import type { DesktopShortcutDragPayload } from "./desktopShortcutDrag";
import { setShortcutDragImage, writeDesktopShortcutDrag } from "./desktopShortcutDrag";

export function startExplorerShortcutDrag(
  e: React.DragEvent,
  payload: DesktopShortcutDragPayload,
  setHint: (hint: string | null) => void
) {
  writeDesktopShortcutDrag(e.dataTransfer, payload);
  const thumb = payload.type === "image" ? payload.src : payload.imageSrc;
  setShortcutDragImage(e.dataTransfer, payload.label, thumb);
  setHint("Solte na Área de Trabalho — fora desta janela — para criar o atalho");
}

export function finishExplorerShortcutDrag(
  e: React.DragEvent,
  payload: DesktopShortcutDragPayload,
  windowFrameRef: RefObject<HTMLElement | null>,
  grid: GridMetrics,
  showAlert: (message: string) => void,
  setHint: (hint: string | null) => void
) {
  setHint(null);

  if (e.dataTransfer.dropEffect === "copy") return;

  const frame = windowFrameRef.current?.closest("[data-window-frame]");
  const rect = frame?.getBoundingClientRect();
  if (
    rect &&
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom
  ) {
    return;
  }

  const result = applyDesktopShortcutAt(payload, e.clientX, e.clientY, grid);
  const msg = shortcutResultMessage(result);
  if (msg) showAlert(msg);
}
