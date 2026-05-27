import type { DesktopIconModel } from "./desktopIcons";

export type DesktopSortBy = "name" | "date" | "type" | "size";

export const DESKTOP_SORT_LABELS: Record<DesktopSortBy, string> = {
  name: "Nome",
  date: "Data de modificação",
  type: "Tipo",
  size: "Tamanho",
};

function iconTypeRank(icon: DesktopIconModel) {
  const order: Record<string, number> = {
    folder: 0,
    txt: 1,
    md: 2,
    pdf: 3,
    game: 4,
    recycle: 5,
  };
  return order[icon.icon] ?? 9;
}

function iconSizeKb(icon: DesktopIconModel) {
  if (icon.sizeKb != null) return icon.sizeKb;
  if (icon.icon === "pdf") return 420;
  if (icon.icon === "md") return 12;
  if (icon.icon === "txt") return 1;
  if (icon.icon === "game") return 1024 * 50;
  return 0;
}

export function compareDesktopIcons(a: DesktopIconModel, b: DesktopIconModel, sortBy: DesktopSortBy) {
  switch (sortBy) {
    case "name":
      return a.label.localeCompare(b.label, "pt-BR", { sensitivity: "base" });
    case "date":
      return (b.modifiedAt ?? b.createdAt ?? 0) - (a.modifiedAt ?? a.createdAt ?? 0);
    case "type": {
      const t = iconTypeRank(a) - iconTypeRank(b);
      return t !== 0 ? t : a.label.localeCompare(b.label, "pt-BR");
    }
    case "size":
      return iconSizeKb(b) - iconSizeKb(a);
    default:
      return 0;
  }
}

/** Reatribui col/row na grade para ícones da raiz após ordenar. */
export function assignGridPositions(icons: DesktopIconModel[]): DesktopIconModel[] {
  const sorted = [...icons].sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });

  const cols = 12;
  return sorted.map((icon, index) => ({
    ...icon,
    col: index % cols,
    row: Math.floor(index / cols),
  }));
}

export function sortRootIcons(icons: DesktopIconModel[], sortBy: DesktopSortBy): DesktopIconModel[] {
  const sorted = [...icons].sort((a, b) => compareDesktopIcons(a, b, sortBy));
  return assignGridPositions(sorted);
}
