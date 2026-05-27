export const DESKTOP_ORIGIN = { x: 24, y: 24 };
export const GRID_CELL_W = 96;
export const GRID_CELL_H = 100;
export const ICON_BOX_W = 88;
export const TASKBAR_H = 44;

/** Camadas do desktop: ícones sempre abaixo das janelas. */
export const Z_DESKTOP_WELCOME = 1;
export const Z_DESKTOP_BACKDROP = 2;
export const Z_DESKTOP_ICON = 5;
export const Z_DESKTOP_ICON_DRAG = 15;
export const Z_DESKTOP_MARQUEE = 18;
export const Z_WINDOW_BASE = 100;
export const Z_WINDOW_MAX = 8999;

export type GridMetrics = {
  origin: { x: number; y: number };
  cellW: number;
  cellH: number;
  iconW: number;
};

export function getGridMetrics(isMobile: boolean): GridMetrics {
  if (isMobile) {
    return { origin: { x: 12, y: 12 }, cellW: 80, cellH: 88, iconW: 76 };
  }
  return { origin: DESKTOP_ORIGIN, cellW: GRID_CELL_W, cellH: GRID_CELL_H, iconW: ICON_BOX_W };
}

export function cellToPixel(col: number, row: number, metrics = getGridMetrics(false)) {
  return {
    x: metrics.origin.x + col * metrics.cellW,
    y: metrics.origin.y + row * metrics.cellH,
  };
}

export function pixelToCell(x: number, y: number, metrics = getGridMetrics(false)) {
  const col = Math.round((x - metrics.origin.x) / metrics.cellW);
  const row = Math.round((y - metrics.origin.y) / metrics.cellH);
  return {
    col: Math.max(0, col),
    row: Math.max(0, row),
  };
}

export function cellKey(col: number, row: number) {
  return `${col},${row}`;
}
