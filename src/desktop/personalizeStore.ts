import { create } from "zustand";
import { persist } from "zustand/middleware";
import { EXPLORER_IMAGES } from "./explorerImages";
import { isPublicImageSrc, resolveImageSrc } from "./imageAssets";

export const DEFAULT_WALLPAPER = "/wallpaper.svg";

export type WallpaperOption = {
  id: string;
  name: string;
  src: string;
};

export const WALLPAPER_OPTIONS: WallpaperOption[] = [
  { id: "default-svg", name: "Tema padrão", src: DEFAULT_WALLPAPER },
  ...EXPLORER_IMAGES.map((img) => ({ id: img.id, name: img.name, src: img.src })),
];

type PersonalizeState = {
  wallpaperSrc: string;
  setWallpaper: (src: string) => void;
};

function normalizeWallpaperSrc(src: string) {
  const asset = resolveImageSrc(src);
  if (asset) return asset.src;
  if (src === DEFAULT_WALLPAPER) return src;
  return DEFAULT_WALLPAPER;
}

export const usePersonalizeStore = create<PersonalizeState>()(
  persist(
    (set) => ({
      wallpaperSrc: DEFAULT_WALLPAPER,
      setWallpaper: (src) => set({ wallpaperSrc: normalizeWallpaperSrc(src) }),
    }),
    {
      name: "portfolio-desktop-wallpaper",
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as PersonalizeState;
        if (version < 2) {
          return {
            ...state,
            wallpaperSrc: isPublicImageSrc(state.wallpaperSrc)
              ? normalizeWallpaperSrc(state.wallpaperSrc)
              : DEFAULT_WALLPAPER,
          };
        }
        return state;
      },
    }
  )
);

export function getWallpaperLabel(src: string) {
  const resolved = resolveImageSrc(src)?.src ?? src;
  return WALLPAPER_OPTIONS.find((o) => o.src === resolved)?.name ?? "Personalizado";
}
