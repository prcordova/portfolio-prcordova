/** Arquivos exibidos na visualização rápida Documentos do Explorador (lista canônica). */

export { DOCUMENTOS_NAV } from "./explorerNav";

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
