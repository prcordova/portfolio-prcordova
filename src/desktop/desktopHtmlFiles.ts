import type { DesktopIconModel } from "./desktopIcons";
import { DOCUMENTOS_FOLDER_ID } from "./documentosFolder";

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
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Meu site no portfólio</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", system-ui, sans-serif;
      margin: 0;
      min-height: 100vh;
      padding: 2.5rem 1.5rem;
      background: linear-gradient(160deg, #0f172a 0%, #1e293b 45%, #0f172a 100%);
      color: #e2e8f0;
    }
    h1 {
      font-size: clamp(1.75rem, 4vw, 2.5rem);
      color: #38bdf8;
      margin: 0 0 1rem;
    }
    p {
      line-height: 1.65;
      max-width: 40rem;
      margin: 0 0 1rem;
      color: #cbd5e1;
    }
    .tag {
      display: inline-block;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      background: #334155;
      font-size: 0.8rem;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <span class="tag">portfolio-desktop</span>
  <h1>Olá, mundo!</h1>
  <p>
    Este HTML roda dentro do desktop simulado — como um site dentro do site.
    Edite pelo duplo clique e use <strong>Abrir</strong> no menu de contexto para executar a página.
  </p>
  <p>Experimente mudar cores no <code>&lt;style&gt;</code> ou adicionar mais tags <code>h1</code> e <code>p</code>.</p>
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
  parentId: DOCUMENTOS_FOLDER_ID,
  createdAt: 1,
  modifiedAt: 1,
  sizeKb: 2,
};

export const DEFAULT_USER_FILE_CONTENTS: Record<string, string> = {
  [INDEX_HTML_USER_FILE_ID]: DEFAULT_INDEX_HTML,
};
