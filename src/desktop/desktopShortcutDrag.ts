/** Arrastar itens do Explorador para a Área de Trabalho. */

export const DESKTOP_SHORTCUT_DRAG_MIME = "application/x-portfolio-desktop-shortcut";

/** Legado — mantido para compatibilidade. */
export const STEAM_GAME_DRAG_MIME = "application/x-portfolio-steam-game";

export type DesktopShortcutDragPayload =
  | { type: "steamGame"; gameId: string; label: string; imageSrc?: string }
  | { type: "image"; src: string; label: string };

export function writeDesktopShortcutDrag(
  dataTransfer: DataTransfer,
  payload: DesktopShortcutDragPayload
) {
  dataTransfer.setData(DESKTOP_SHORTCUT_DRAG_MIME, JSON.stringify(payload));
  dataTransfer.setData(STEAM_GAME_DRAG_MIME, payload.type === "steamGame" ? payload.gameId : "");
  dataTransfer.effectAllowed = "copy";
}

export function readDesktopShortcutDrag(dataTransfer: DataTransfer): DesktopShortcutDragPayload | null {
  const raw = dataTransfer.getData(DESKTOP_SHORTCUT_DRAG_MIME);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as DesktopShortcutDragPayload;
      if (parsed.type === "steamGame" && parsed.gameId) return parsed;
      if (parsed.type === "image" && parsed.src) return parsed;
    } catch {
      /* ignore */
    }
  }

  const legacyGameId = dataTransfer.getData(STEAM_GAME_DRAG_MIME);
  if (legacyGameId) {
    return { type: "steamGame", gameId: legacyGameId, label: legacyGameId };
  }

  return null;
}

export function isDesktopShortcutDrag(dataTransfer: DataTransfer) {
  return (
    dataTransfer.types.includes(DESKTOP_SHORTCUT_DRAG_MIME) ||
    dataTransfer.types.includes(STEAM_GAME_DRAG_MIME)
  );
}

/** Define miniatura fantasma nativa do arraste. */
export function setShortcutDragImage(dataTransfer: DataTransfer, label: string, imageSrc?: string) {
  const ghost = document.createElement("div");
  ghost.style.cssText =
    "position:fixed;top:-1000px;left:-1000px;display:flex;flex-direction:column;align-items:center;width:72px;padding:4px;font:11px Segoe UI,sans-serif;color:#fff;text-align:center;";
  if (imageSrc) {
    const img = document.createElement("img");
    img.src = imageSrc;
    img.style.cssText = "width:48px;height:48px;object-fit:cover;border-radius:4px;border:1px solid rgba(255,255,255,0.35);";
    ghost.appendChild(img);
  } else {
    ghost.textContent = "📁";
    ghost.style.fontSize = "28px";
  }
  const cap = document.createElement("span");
  cap.textContent = label.length > 14 ? `${label.slice(0, 12)}…` : label;
  cap.style.cssText = "margin-top:4px;text-shadow:0 1px 3px #000;";
  ghost.appendChild(cap);
  document.body.appendChild(ghost);
  dataTransfer.setDragImage(ghost, 36, 36);
  requestAnimationFrame(() => ghost.remove());
}
