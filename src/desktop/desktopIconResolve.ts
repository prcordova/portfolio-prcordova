import { getBuiltinDefault, type DesktopIconsPersist } from "./desktopTrash";
import type { DesktopIconModel } from "./desktopIcons";

/** Ícone efetivo (persistido ou padrão built-in). */
export function resolveDesktopIcon(
  state: Pick<DesktopIconsPersist, "icons">,
  id: string
): DesktopIconModel | undefined {
  return state.icons.find((i) => i.id === id) ?? getBuiltinDefault(id);
}

/** Garante entrada no array `icons` (atalhos built-in incluídos). */
export function upsertDesktopIcon(
  icons: DesktopIconModel[],
  id: string,
  patch: Partial<DesktopIconModel>
): DesktopIconModel[] {
  const base = icons.find((i) => i.id === id) ?? getBuiltinDefault(id);
  if (!base) return icons;

  const next: DesktopIconModel = {
    ...base,
    ...patch,
    id,
    modifiedAt: patch.modifiedAt ?? Date.now(),
  };

  return [...icons.filter((i) => i.id !== id), next];
}
