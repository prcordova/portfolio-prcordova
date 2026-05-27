export type WindowType =
  | "explorer"
  | "pdf"
  | "markdown"
  | "recycleBin"
  | "personalize"
  | "folder"
  | "textFile"
  | "htmlPreview";

export type WindowIcon = "folder" | "pdf" | "md" | "recycle" | "personalize" | "txt" | "html";

export type WindowId = string;

export type Rect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type AppWindow = {
  id: WindowId;
  type: WindowType;
  title: string;
  icon: WindowIcon;
  rect: Rect;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Posição/tamanho antes de maximizar (para restaurar). */
  restoreRect?: Rect;
  payload?: Record<string, unknown>;
};

