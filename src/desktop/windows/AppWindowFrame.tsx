import { useEffect, useState } from "react";
import { Rnd } from "react-rnd";
import clsx from "clsx";
import { useDesktopStore } from "../store";
import type { AppWindow } from "../types";
import { AppIcon } from "../icons";
import { TASKBAR_H, Z_WINDOW_BASE } from "../desktopConfig";
import { useViewport } from "../useViewport";
import { useUiStore } from "../uiStore";

export function AppWindowFrame({ win, children }: { win: AppWindow; children: React.ReactNode }) {
  const { isMobile, workArea } = useViewport();
  const setWindowDragActive = useUiStore((s) => s.setWindowDragActive);
  const focusedId = useDesktopStore((s) => s.focusedId);
  const focus = useDesktopStore((s) => s.focus);
  const close = useDesktopStore((s) => s.close);
  const toggleMinimize = useDesktopStore((s) => s.toggleMinimize);
  const toggleMaximize = useDesktopStore((s) => s.toggleMaximize);
  const setRect = useDesktopStore((s) => s.setRect);

  const [livePos, setLivePos] = useState<{ x: number; y: number } | null>(null);

  const isFocused = focusedId === win.id;
  const fillScreen = win.maximized || isMobile;
  const margin = isMobile ? 4 : 0;
  const canDrag = !fillScreen;

  const size = fillScreen
    ? {
        width: win.maximized ? "100%" : workArea.width - margin * 2,
        height: win.maximized ? `calc(100% - ${TASKBAR_H}px)` : workArea.height - margin * 2,
      }
    : { width: win.rect.w, height: win.rect.h };

  const position = fillScreen
    ? { x: margin, y: margin }
    : livePos ?? { x: win.rect.x, y: win.rect.y };

  useEffect(() => {
    setLivePos(null);
  }, [win.rect.x, win.rect.y, win.rect.w, win.rect.h, win.maximized]);

  if (win.minimized) return null;

  const minWidth = isMobile ? 280 : 320;
  const minHeight = isMobile ? 200 : 220;

  return (
    <Rnd
      bounds="window"
      size={size}
      position={position}
      minWidth={minWidth}
      minHeight={minHeight}
      enableResizing={canDrag}
      disableDragging={!canDrag}
      dragHandleClassName="win-titlebar"
      style={{ zIndex: Math.max(win.z, Z_WINDOW_BASE) }}
      onDragStart={() => setWindowDragActive(true)}
      onDrag={(_, d) => {
        if (canDrag) setLivePos({ x: d.x, y: d.y });
      }}
      onDragStop={(_, d) => {
        setLivePos(null);
        setWindowDragActive(false);
        if (!canDrag) return;
        setRect(win.id, { ...win.rect, x: d.x, y: d.y });
      }}
      onResizeStart={() => setWindowDragActive(true)}
      onResizeStop={(_, __, ref, ___, pos) => {
        setWindowDragActive(false);
        if (!canDrag) return;
        setRect(win.id, {
          x: pos.x,
          y: pos.y,
          w: ref.offsetWidth,
          h: ref.offsetHeight,
        });
      }}
    >
      <div
        data-app-window
        data-window-frame
        className={clsx(
          "flex h-full w-full flex-col overflow-hidden border shadow-win",
          isMobile ? "rounded-md" : "rounded-[10px]",
          isFocused ? "border-white/20" : "border-white/10",
          "bg-zinc-950/70 backdrop-blur-[10px]"
        )}
        onMouseDown={() => focus(win.id)}
      >
        <div
          className={clsx(
            "win-titlebar flex h-9 shrink-0 cursor-default items-center justify-between border-b px-1 md:h-10 md:px-2",
            isFocused ? "border-white/15" : "border-white/10",
            canDrag && "cursor-grab active:cursor-grabbing"
          )}
          onDoubleClick={() => !isMobile && toggleMaximize(win.id)}
        >
          <div className="pointer-events-none flex min-w-0 flex-1 items-center gap-1.5 pl-1 text-white/90 md:gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center md:h-6 md:w-6">
              {AppIcon({ kind: win.icon, size: isMobile ? 18 : 22 })}
            </span>
            <span className="truncate text-[11px] md:text-[13px]">{win.title}</span>
          </div>

          <div className="flex shrink-0 items-center">
            <TitlebarButton title="Minimizar" compact={isMobile} onClick={() => toggleMinimize(win.id)}>
              <span className="block h-[2px] w-3 bg-white/85" />
            </TitlebarButton>
            {!isMobile ? (
              <TitlebarButton
                title={win.maximized ? "Restaurar" : "Maximizar"}
                onClick={() => toggleMaximize(win.id)}
              >
                <MaximizeRestoreIcon maximized={win.maximized} />
              </TitlebarButton>
            ) : null}
            <TitlebarButton danger compact={isMobile} title="Fechar" onClick={() => close(win.id)}>
              <span className="relative block h-3 w-3">
                <span className="absolute left-1/2 top-1/2 h-[1.8px] w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-white/90" />
                <span className="absolute left-1/2 top-1/2 h-[1.8px] w-4 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-white/90" />
              </span>
            </TitlebarButton>
          </div>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </Rnd>
  );
}

function MaximizeRestoreIcon({ maximized }: { maximized: boolean }) {
  if (maximized) {
    return (
      <span className="relative block h-3 w-3">
        <span className="absolute bottom-0 left-0 block h-2 w-2 border border-white/85" />
        <span className="absolute right-0 top-0 block h-2 w-2 border border-white/85 bg-zinc-900/90" />
      </span>
    );
  }
  return <span className="block h-3 w-3 border border-white/85" />;
}

function TitlebarButton({
  title,
  onClick,
  danger,
  compact,
  children,
}: {
  title: string;
  onClick: () => void;
  danger?: boolean;
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={clsx(
        "flex items-center justify-center transition-colors",
        compact ? "h-9 w-10" : "h-10 w-12",
        danger ? "hover:bg-[#c42b1c]" : "hover:bg-white/10"
      )}
    >
      {children}
    </button>
  );
}
