import type { MarkdownDocId } from "./markdownDocs";
import type { ExplorerNavState } from "./explorerNav";
import type { AppWindow } from "./types";

/** Inline para evitar ciclo desktopIcons → explorerNav → documentosFolder → desktopIcons. */
const DOCUMENTOS_FOLDER_NAV: ExplorerNavState = { mode: "folder", folderId: "docs" };
const STEAM_EXPLORER_NAV: ExplorerNavState = {
  mode: "disk",
  segments: ["Program Files", "Steam"],
};

export type DesktopIconKind = "folder" | "pdf" | "md" | "recycle" | "game" | "txt";

export type DesktopIconModel = {
  id: string;
  icon: DesktopIconKind;
  label: string;
  col: number;
  row: number;
  windowType: AppWindow["type"];
  windowId: string;
  windowTitle: string;
  /** Item criado pelo usuário (pasta/arquivo) ou cópia de atalho. */
  userItem?: boolean;
  /** Pasta vazia criada na área de trabalho. */
  isUserFolder?: boolean;
  /** Pasta Documentos built-in (abre janela de pasta com membros fixos). */
  isDocumentosFolder?: boolean;
  /** Atalho saiu da pasta Documentos (ainda pode existir no Explorador). */
  awayFromDocumentosFolder?: boolean;
  /** Ícone dentro de uma pasta (`parentId` = id da pasta). */
  parentId?: string | null;
  createdAt?: number;
  modifiedAt?: number;
  sizeKb?: number;
  /** Conteúdo de arquivo .txt do usuário (chave = userFileId). */
  userFileId?: string;
  /** Abre o Explorador já nesta pasta (ex.: atalho para Steam). */
  explorerInitialNav?: ExplorerNavState;
  /** Atalho de jogo da biblioteca Steam. */
  steamGameId?: string;
  /** Miniatura na área de trabalho (capa do jogo, etc.). */
  thumbnailSrc?: string;
  /** Atalho para arquivo de imagem (pasta Imagens). */
  imageFileSrc?: string;
  /** Documento Markdown interno. */
  markdownDocId?: MarkdownDocId;
};

export const INITIAL_DESKTOP_ICONS: DesktopIconModel[] = [
  {
    id: "docs",
    icon: "folder",
    label: "Documentos",
    col: 0,
    row: 0,
    windowType: "explorer",
    windowId: "explorer-docs",
    windowTitle: "Documentos",
    isDocumentosFolder: true,
    explorerInitialNav: DOCUMENTOS_FOLDER_NAV,
  },
  {
    id: "technologies",
    icon: "md",
    label: "Tecnologias.md",
    col: 1,
    row: 0,
    windowType: "markdown",
    windowId: "technologies-md",
    windowTitle: "Tecnologias.md",
    markdownDocId: "technologies",
  },
  {
    id: "resume",
    icon: "pdf",
    label: "Currículo.pdf",
    col: 0,
    row: 1,
    windowType: "pdf",
    windowId: "resume",
    windowTitle: "Currículo - Pedro Cordova.pdf",
  },
  {
    id: "recycle",
    icon: "recycle",
    label: "Lixeira",
    col: 0,
    row: 2,
    windowType: "recycleBin",
    windowId: "recycle",
    windowTitle: "Lixeira",
  },
  {
    id: "mygames",
    icon: "game",
    label: "Meus jogos",
    col: 0,
    row: 3,
    windowType: "explorer",
    windowId: "explorer-mygames",
    windowTitle: "Meus jogos",
    explorerInitialNav: STEAM_EXPLORER_NAV,
  },
];

export const BUILTIN_DESKTOP_ICON_IDS = new Set(INITIAL_DESKTOP_ICONS.map((i) => i.id));
