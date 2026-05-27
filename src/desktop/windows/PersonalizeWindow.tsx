import clsx from "clsx";
import { resolveImageSrc } from "../imageAssets";
import {
  getWallpaperLabel,
  usePersonalizeStore,
  WALLPAPER_OPTIONS,
} from "../personalizeStore";

export function PersonalizeWindow() {
  const wallpaperSrc = usePersonalizeStore((s) => s.wallpaperSrc);
  const setWallpaper = usePersonalizeStore((s) => s.setWallpaper);

  return (
    <div className="flex h-full min-h-0 min-w-0 bg-[#1a1a1a] text-white/90">
      <aside className="hidden w-44 shrink-0 border-r border-white/10 bg-black/30 py-3 md:block">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wide text-white/50">
          Personalizar
        </div>
        <button
          type="button"
          className="flex w-full items-center gap-2 bg-white/10 px-3 py-2 text-left text-[13px]"
        >
          <span className="text-[16px]">🖼</span>
          <span>Plano de fundo</span>
        </button>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="border-b border-white/10 px-3 py-2 md:px-4 md:py-3">
          <h2 className="text-[14px] font-semibold md:text-[15px]">Plano de fundo</h2>
          <p className="mt-1 text-[11px] text-white/55 md:text-[12px]">
            Escolha uma imagem de <code className="text-white/70">public/assets/images</code>.
            A seleção é salva automaticamente.
          </p>
          <p className="mt-1 text-[11px] text-white/45">
            Atual: <span className="text-white/75">{getWallpaperLabel(wallpaperSrc)}</span>
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-3 win-scrollbar md:p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WALLPAPER_OPTIONS.map((opt) => {
              const currentSrc = resolveImageSrc(wallpaperSrc)?.src ?? wallpaperSrc;
              const selected = currentSrc === opt.src;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWallpaper(opt.src)}
                  className={clsx(
                    "overflow-hidden rounded-lg border text-left transition-all hover:brightness-110",
                    selected
                      ? "border-[#0078d4] ring-2 ring-[#0078d4]/60"
                      : "border-white/15 hover:border-white/30"
                  )}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                    <img
                      src={opt.src}
                      alt={opt.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      draggable={false}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                    {selected ? (
                      <span className="absolute right-2 top-2 rounded-full bg-[#0078d4] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                        ✓ Ativo
                      </span>
                    ) : null}
                  </div>
                  <div className="border-t border-white/10 bg-black/35 px-2 py-2">
                    <div className="truncate text-[12px] font-medium">{opt.name}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
