import type { DesktopIconModel } from "./desktopIcons";

export const INDEX_HTML_ICON_ID = "index-html";
export const INDEX_HTML_USER_FILE_ID = "builtin-index-html";

export function isHtmlFileLabel(label: string) {
  return /\.html?$/i.test(label.trim());
}

export function isTextFileLabel(label: string) {
  return /\.(html?|txt)$/i.test(label.trim());
}

/** Corrige metadados quando um arquivo foi salvo/persistido como pasta por engano. */
export function repairUserFileIcon(icon: DesktopIconModel): DesktopIconModel {
  if (icon.isUserFolder) return icon;
  const looksLikeFile =
    icon.windowType === "textFile" ||
    Boolean(icon.userFileId) ||
    isTextFileLabel(icon.label) ||
    icon.icon === "txt";
  if (!looksLikeFile) return icon;

  return {
    ...icon,
    icon: "txt",
    windowType: "textFile",
    isUserFolder: undefined,
    userFileId:
      icon.userFileId ??
      (icon.id === INDEX_HTML_ICON_ID ? INDEX_HTML_USER_FILE_ID : undefined),
  };
}

/** Menu "Abrir com Google" (arquivos index.html). */
export function supportsOpenWithGoogle(label: string) {
  return /index\.html$/i.test(label.trim());
}

export const DEFAULT_INDEX_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Portfólio</title>
</head>
<body>
  <h1>Esse é meu portfólio</h1>
</body>
</html>`;

export function wrapHtmlDocument(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"></head><body></body></html>";
  }
  if (/<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed)) return trimmed;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${trimmed}</body></html>`;
}

export const INDEX_HTML_ICON: DesktopIconModel = {
  id: INDEX_HTML_ICON_ID,
  icon: "txt",
  label: "index.html",
  col: 2,
  row: 0,
  windowType: "textFile",
  windowId: "text-index-html",
  windowTitle: "index.html",
  userItem: true,
  userFileId: INDEX_HTML_USER_FILE_ID,
  parentId: null,
  createdAt: 1,
  modifiedAt: 1,
  sizeKb: 1,
};

/** Garante index.html na área de trabalho (não dentro de pastas). */
export function ensureIndexHtmlOnDesktop(icon: DesktopIconModel): DesktopIconModel {
  if (icon.id !== INDEX_HTML_ICON_ID) return icon;
  return {
    ...INDEX_HTML_ICON,
    ...icon,
    parentId: null,
    col: icon.parentId != null ? INDEX_HTML_ICON.col : icon.col,
    row: icon.parentId != null ? INDEX_HTML_ICON.row : icon.row,
    windowType: "textFile",
    icon: "txt",
    userFileId: INDEX_HTML_USER_FILE_ID,
    isUserFolder: undefined,
  };
}

export const DEFAULT_USER_FILE_CONTENTS: Record<string, string> = {
  [INDEX_HTML_USER_FILE_ID]: DEFAULT_INDEX_HTML,
};
