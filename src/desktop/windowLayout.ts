import type { Rect } from "./types";
import { TASKBAR_H } from "./desktopConfig";

const MOBILE_BP = 768;

export function isMobileViewport() {
  return typeof window !== "undefined" && window.innerWidth < MOBILE_BP;
}

export function getWorkAreaSize() {
  if (typeof window === "undefined") {
    return { width: 1280, height: 720 };
  }
  return {
    width: window.innerWidth,
    height: Math.max(200, window.innerHeight - TASKBAR_H),
  };
}

/** Janela ocupa a largura útil no mobile; no desktop respeita limites da tela. */
export function clampWindowRect(rect: Rect): Rect {
  const { width: maxW, height: maxH } = getWorkAreaSize();
  const mobile = isMobileViewport();

  if (mobile) {
    const margin = 4;
    return {
      x: margin,
      y: margin,
      w: Math.max(280, maxW - margin * 2),
      h: Math.max(220, maxH - margin * 2),
    };
  }

  const minW = 320;
  const minH = 220;
  const w = Math.min(Math.max(minW, rect.w), maxW - 8);
  const h = Math.min(Math.max(minH, rect.h), maxH - 8);
  const x = Math.max(0, Math.min(rect.x, maxW - w));
  const y = Math.max(0, Math.min(rect.y, maxH - h));

  return { x, y, w, h };
}

export function defaultWindowRect(
  preset: "explorer" | "pdf" | "markdown" | "recycle" | "personalize" | "folder" | "textFile" | "htmlPreview"
): Rect {
  const { width: maxW, height: maxH } = getWorkAreaSize();
  const mobile = isMobileViewport();

  if (mobile) {
    return clampWindowRect({ x: 0, y: 0, w: maxW, h: maxH });
  }

  const presets: Record<typeof preset, Rect> = {
    explorer: { x: 120, y: 80, w: Math.min(980, maxW - 24), h: Math.min(620, maxH - 16) },
    pdf: { x: 180, y: 110, w: Math.min(960, maxW - 24), h: Math.min(640, maxH - 16) },
    markdown: { x: 160, y: 90, w: Math.min(900, maxW - 24), h: Math.min(680, maxH - 16) },
    recycle: { x: 240, y: 140, w: Math.min(720, maxW - 24), h: Math.min(520, maxH - 16) },
    personalize: { x: 160, y: 70, w: Math.min(720, maxW - 24), h: Math.min(560, maxH - 16) },
    folder: { x: 200, y: 120, w: Math.min(640, maxW - 24), h: Math.min(480, maxH - 16) },
    textFile: { x: 220, y: 100, w: Math.min(560, maxW - 24), h: Math.min(420, maxH - 16) },
    htmlPreview: { x: 140, y: 72, w: Math.min(920, maxW - 24), h: Math.min(580, maxH - 16) },
  };

  return clampWindowRect(presets[preset]);
}
