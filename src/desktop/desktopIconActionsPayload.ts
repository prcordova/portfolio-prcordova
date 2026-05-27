import type { DesktopIconModel } from "./desktopIcons";

export function buildDesktopIconPayload(icon: DesktopIconModel): Record<string, unknown> | undefined {
  const payload: Record<string, unknown> = {};
  if (icon.explorerInitialNav) payload.initialNav = icon.explorerInitialNav;
  if (icon.steamGameId) payload.selectedGameId = icon.steamGameId;
  if (icon.imageFileSrc) payload.previewImageSrc = icon.imageFileSrc;
  if (icon.markdownDocId) payload.markdownDocId = icon.markdownDocId;
  return Object.keys(payload).length > 0 ? payload : undefined;
}
