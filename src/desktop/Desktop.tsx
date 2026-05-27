import { useEffect } from "react";
import { DOCUMENTOS_NAV } from "./documentosFiles";
import { DesktopSurface } from "./DesktopSurface";
import { usePersonalizeStore } from "./personalizeStore";
import { useDesktopStore } from "./store";
import { Taskbar } from "./Taskbar";

export function Desktop() {
  const open = useDesktopStore((s) => s.open);
  const wallpaperSrc = usePersonalizeStore((s) => s.wallpaperSrc);

  useEffect(() => {
    open("explorer", {
      id: "explorer",
      title: "Explorador de Arquivos",
      payload: { initialNav: DOCUMENTOS_NAV },
    });
  }, [open]);

  return (
    <div className="h-full w-full">
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          background:
            "radial-gradient(1100px 680px at 30% 15%, rgba(0,120,212,0.25), transparent 60%), radial-gradient(900px 520px at 80% 25%, rgba(0,90,158,0.2), transparent 60%), #0a1628",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-95 transition-[background-image] duration-300"
          style={{ backgroundImage: `url("${wallpaperSrc}")` }}
          role="presentation"
        />

        <div className="relative h-full w-full">
          <DesktopSurface />
          <Taskbar />
        </div>
      </div>
    </div>
  );
}
