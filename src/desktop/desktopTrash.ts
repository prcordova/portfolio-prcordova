import {
  BUILTIN_DESKTOP_ICON_IDS,
  INITIAL_DESKTOP_ICONS,
  type DesktopIconModel,
} from "./desktopIcons";

export type TrashedDesktopIcon = {
  id: string;
  trashedAt: number;
  /** Snapshot para exibir na Lixeira. */
  icon: DesktopIconModel;
  isBuiltin: boolean;
};

export type DesktopIconsPersist = {
  icons: DesktopIconModel[];
  trashedBuiltinIds: string[];
  trashedCustom: TrashedDesktopIcon[];
};

export function getBuiltinDefault(id: string): DesktopIconModel | undefined {
  return INITIAL_DESKTOP_ICONS.find((i) => i.id === id);
}

export function getIconLocationHint(icon: DesktopIconModel): string {
  if (icon.id === "recycle") return "Área de trabalho";
  if (icon.steamGameId || icon.explorerInitialNav?.mode === "disk") return "Meus jogos · Steam";
  if (icon.imageFileSrc) return "Imagens";
  if (icon.markdownDocId || icon.id === "technologies") return "Documentos";
  if (icon.id === "docs" || icon.explorerInitialNav?.path === "documentos") return "Documentos";
  if (icon.windowType === "pdf") return "Documentos";
  return "Área de trabalho";
}

export function computeVisibleIcons(state: DesktopIconsPersist): DesktopIconModel[] {
  const trashed = new Set([
    ...state.trashedBuiltinIds,
    ...state.trashedCustom.map((t) => t.id),
  ]);

  const byId = new Map(state.icons.map((i) => [i.id, i]));
  const merged: DesktopIconModel[] = [];

  for (const builtin of INITIAL_DESKTOP_ICONS) {
    if (trashed.has(builtin.id)) continue;
    merged.push(byId.get(builtin.id) ?? builtin);
    byId.delete(builtin.id);
  }

  for (const icon of byId.values()) {
    if (trashed.has(icon.id)) continue;
    if (
      icon.steamGameId ||
      icon.imageFileSrc ||
      icon.id.startsWith("desktop-game-") ||
      icon.id.startsWith("desktop-image-")
    ) {
      merged.push(icon);
    }
  }

  return merged;
}

export function listTrashedItems(state: DesktopIconsPersist): TrashedDesktopIcon[] {
  const custom = [...state.trashedCustom].sort((a, b) => b.trashedAt - a.trashedAt);
  const builtins: TrashedDesktopIcon[] = state.trashedBuiltinIds.map((id) => {
    const icon = getBuiltinDefault(id)!;
    return {
      id,
      trashedAt: 0,
      icon,
      isBuiltin: true,
    };
  });
  return [...custom, ...builtins];
}

export function canTrashDesktopIcon(id: string) {
  return id !== "recycle" && (BUILTIN_DESKTOP_ICON_IDS.has(id) || id.startsWith("desktop-"));
}
