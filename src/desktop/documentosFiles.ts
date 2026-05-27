/** Arquivos exibidos dentro da pasta Documentos (atalhos, sem a pasta pai). */

import type { ExplorerNavState } from "./explorerNav";

export const DOCUMENTOS_NAV: ExplorerNavState = { mode: "quick", path: "documentos" };

export type DocumentosFileEntry = {
  id: string;
  label: string;
  hint: string;
  kind: "pdf" | "md";
};

export const DOCUMENTOS_FILES: DocumentosFileEntry[] = [
  {
    id: "technologies",
    label: "Tecnologias.md",
    hint: "Arquivo Markdown · Stack do portfólio",
    kind: "md",
  },
  {
    id: "resume",
    label: "Currículo - Pedro Cordova.pdf",
    hint: "Documento PDF",
    kind: "pdf",
  },
];
