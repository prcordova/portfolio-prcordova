import type { DesktopIconModel } from "./desktopIcons";
import { INITIAL_DESKTOP_ICONS } from "./desktopIcons";
import { getBuiltinDefault, type DesktopIconsPersist } from "./desktopTrash";

/** Pasta Documentos na área de trabalho (built-in). */
export const DOCUMENTOS_FOLDER_ID = "docs";

/** Atalhos cujo arquivo “real” continua no Explorador → Documentos. */
export const DOCUMENTOS_MEMBER_IDS = ["technologies", "resume"] as const;

export type DocumentosMemberId = (typeof DOCUMENTOS_MEMBER_IDS)[number];

export function isDocumentosFolderId(folderId: string) {
  return folderId === DOCUMENTOS_FOLDER_ID;
}

export function isDocumentosMemberId(iconId: string): iconId is DocumentosMemberId {
  return (DOCUMENTOS_MEMBER_IDS as readonly string[]).includes(iconId);
}

function shouldShowInDocumentosFolder(entry: DesktopIconModel) {
  if (entry.awayFromDocumentosFolder) return false;
  if (entry.parentId === DOCUMENTOS_FOLDER_ID) return true;
  if (isDocumentosMemberId(entry.id) && !entry.parentId) return true;
  return false;
}

/** Conteúdo da janela da pasta Documentos (posição do atalho, não o Explorador). */
export function getDocumentosFolderChildren(state: DesktopIconsPersist): DesktopIconModel[] {
  const trashed = new Set([
    ...state.trashedBuiltinIds,
    ...state.trashedCustom.map((t) => t.id),
  ]);
  const byId = new Map(state.icons.map((i) => [i.id, i]));
  const children: DesktopIconModel[] = [];

  for (const memberId of DOCUMENTOS_MEMBER_IDS) {
    if (trashed.has(memberId)) continue;
    const entry = byId.get(memberId) ?? getBuiltinDefault(memberId);
    if (entry && shouldShowInDocumentosFolder(entry) && !children.some((c) => c.id === entry.id)) {
      children.push(entry);
    }
  }

  for (const icon of state.icons) {
    if (icon.parentId !== DOCUMENTOS_FOLDER_ID || trashed.has(icon.id)) continue;
    if (children.some((c) => c.id === icon.id)) continue;
    children.push(icon);
  }

  for (const builtin of INITIAL_DESKTOP_ICONS) {
    const entry = byId.get(builtin.id) ?? builtin;
    if (
      entry.parentId === DOCUMENTOS_FOLDER_ID &&
      !trashed.has(entry.id) &&
      !children.some((c) => c.id === entry.id)
    ) {
      children.push(entry);
    }
  }

  return children;
}
