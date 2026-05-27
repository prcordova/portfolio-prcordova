import { DESKTOP_SORT_LABELS, type DesktopSortBy } from "./desktopSort";
import { isHtmlFileLabel, supportsOpenWithGoogle } from "./desktopHtmlFiles";

export type ContextMenuItem =
  | { type: "item"; label: string; disabled?: boolean; submenu?: ContextMenuItem[] }
  | { type: "separator" };

const SORT_SUBMENU: ContextMenuItem[] = (Object.keys(DESKTOP_SORT_LABELS) as DesktopSortBy[]).map(
  (key) => ({
    type: "item" as const,
    label: DESKTOP_SORT_LABELS[key],
  })
);

const NEW_SUBMENU: ContextMenuItem[] = [
  { type: "item", label: "Pasta" },
  { type: "item", label: "Documento de texto" },
];

export const DESKTOP_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Visualizar", disabled: true },
  { type: "item", label: "Ordenar por", submenu: SORT_SUBMENU },
  { type: "item", label: "Atualizar" },
  { type: "separator" },
  { type: "item", label: "Colar" },
  { type: "item", label: "Colar atalho", disabled: true },
  { type: "item", label: "Desfazer Copiar", disabled: true },
  { type: "separator" },
  { type: "item", label: "Novo", submenu: NEW_SUBMENU },
  { type: "item", label: "Configurações de exibição", disabled: true },
  { type: "separator" },
  { type: "item", label: "Personalizar" },
];

/** Menu de contexto para imagens (Steam, pasta Imagens, etc.). */
export const IMAGE_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Abrir" },
  { type: "item", label: "Visualizar" },
  { type: "separator" },
  { type: "item", label: "Definir como imagem de fundo da área de trabalho" },
  { type: "item", label: "Definir como imagem de fundo da tela de bloqueio" },
  { type: "item", label: "Definir como imagem de fundo da tela de apresentação (slides)" },
  { type: "separator" },
  { type: "item", label: "Recortar" },
  { type: "item", label: "Copiar" },
  { type: "item", label: "Definir como imagem de fundo" },
  { type: "separator" },
  { type: "item", label: "Propriedades" },
];

export const ICON_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Abrir" },
  { type: "separator" },
  { type: "item", label: "Executar como administrador", disabled: true },
  { type: "item", label: "Abrir local do arquivo" },
  { type: "separator" },
  { type: "item", label: "Recortar" },
  { type: "item", label: "Copiar" },
  { type: "item", label: "Criar atalho", disabled: true },
  { type: "item", label: "Excluir" },
  { type: "item", label: "Renomear" },
  { type: "separator" },
  { type: "item", label: "Propriedades", disabled: true },
];

export function iconContextMenu(label: string): ContextMenuItem[] {
  if (!isHtmlFileLabel(label)) return ICON_CONTEXT_MENU;

  const items: ContextMenuItem[] = [];
  for (const item of ICON_CONTEXT_MENU) {
    items.push(item);
    if (item.type === "item" && item.label === "Abrir" && supportsOpenWithGoogle(label)) {
      items.push({ type: "item", label: "Abrir com Google" });
    }
  }
  return items;
}

export function desktopContextMenu(pasteEnabled: boolean): ContextMenuItem[] {
  return DESKTOP_CONTEXT_MENU.map((item) => {
    if (item.type === "item" && item.label === "Colar") {
      return { ...item, disabled: !pasteEnabled };
    }
    return item;
  });
}
