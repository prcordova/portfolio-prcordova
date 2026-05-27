import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ContextMenu, type ContextMenuState } from "./ContextMenu";
import { CustomAlert } from "./CustomAlert";
import { ToastAlerts } from "./ToastAlerts";
import { DesktopIcon } from "./DesktopIcon";
import {
  cellToPixel,
  getGridMetrics,
  pixelToCell,
  TASKBAR_H,
  Z_DESKTOP_BACKDROP,
  Z_DESKTOP_ICON,
  Z_DESKTOP_ICON_DRAG,
  Z_DESKTOP_MARQUEE,
  Z_DESKTOP_WELCOME,
} from "./desktopConfig";
import { DESKTOP_CONTEXT_MENU, ICON_CONTEXT_MENU } from "./contextMenuItems";
import { isDesktopShortcutDrag, openDesktopIcon, readDesktopShortcutDrag } from "./desktopIconActions";
import { applyDesktopShortcutAt, shortcutResultMessage } from "./desktopShortcutDrop";
import type { DesktopIconModel } from "./desktopIcons";
import { useDesktopIconsStore, useVisibleDesktopIcons } from "./desktopIconsStore";
import { useDesktopStore } from "./store";
import { WindowHost } from "./WindowHost";
import { useViewport } from "./useViewport";
import { useUiStore } from "./uiStore";

type Marquee = { x1: number; y1: number; x2: number; y2: number } | null;

type IconDrag = {
  id: string;
  startX: number;
  startY: number;
  originCol: number;
  originRow: number;
};

type DragState = { kind: "marquee"; startX: number; startY: number } | { kind: "icon"; drag: IconDrag } | null;

type PendingIcon = IconDrag | null;

const DRAG_THRESHOLD = 5;

function normRect(m: NonNullable<Marquee>) {
  const left = Math.min(m.x1, m.x2);
  const top = Math.min(m.y1, m.y2);
  const right = Math.max(m.x1, m.x2);
  const bottom = Math.max(m.y1, m.y2);
  return { left, top, right, bottom, w: right - left, h: bottom - top };
}

function rectsOverlap(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number }
) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function iconRect(icon: DesktopIconModel, metrics: ReturnType<typeof getGridMetrics>) {
  const { x, y } = cellToPixel(icon.col, icon.row, metrics);
  return {
    left: x,
    top: y,
    right: x + metrics.iconW,
    bottom: y + metrics.cellH,
  };
}

export function DesktopSurface() {
  const open = useDesktopStore((s) => s.open);
  const minimizeAll = useDesktopStore((s) => s.minimizeAll);
  const focusDesktop = useDesktopStore((s) => s.focusDesktop);
  const { isMobile } = useViewport();
  const windowDragActive = useUiStore((s) => s.windowDragActive);
  const showAlert = useUiStore((s) => s.showAlert);
  const shortcutDragHint = useUiStore((s) => s.shortcutDragHint);
  const icons = useVisibleDesktopIcons();
  const moveIcon = useDesktopIconsStore((s) => s.moveIcon);
  const trashIcon = useDesktopIconsStore((s) => s.trashIcon);
  const closeWindow = useDesktopStore((s) => s.close);
  const windows = useDesktopStore((s) => s.windows);
  const grid = getGridMetrics(isMobile);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [drag, setDrag] = useState<DragState>(null);
  const [marquee, setMarquee] = useState<Marquee>(null);
  const [dragPos, setDragPos] = useState<{ id: string; x: number; y: number } | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);
  const [recycleDropHover, setRecycleDropHover] = useState(false);

  const pendingIconRef = useRef<PendingIcon>(null);
  const dragPosRef = useRef(dragPos);
  const dragRef = useRef(drag);
  dragPosRef.current = dragPos;
  dragRef.current = drag;

  const openIconWindow = useCallback((icon: DesktopIconModel) => openDesktopIcon(icon, open), [open]);

  const applyIconDrop = useCallback(
    (id: string, col: number, row: number) => {
      moveIcon(id, col, row);
    },
    [moveIcon]
  );

  const handleShortcutDrop = useCallback(
    (clientX: number, clientY: number, dataTransfer: DataTransfer) => {
      const payload = readDesktopShortcutDrag(dataTransfer);
      if (!payload) return;
      const result = applyDesktopShortcutAt(payload, clientX, clientY, grid);
      const msg = shortcutResultMessage(result);
      if (msg) showAlert(msg);
    },
    [grid, showAlert]
  );

  useEffect(() => {
    if (windowDragActive) {
      setDrag(null);
      setMarquee(null);
      pendingIconRef.current = null;
    }
  }, [windowDragActive]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (useUiStore.getState().windowDragActive) return;

      const currentDrag = dragRef.current;
      const pending = pendingIconRef.current;

      if (pending && currentDrag?.kind !== "icon") {
        const dx = e.clientX - pending.startX;
        const dy = e.clientY - pending.startY;
        if (Math.abs(dx) + Math.abs(dy) >= DRAG_THRESHOLD) {
          const next = { kind: "icon" as const, drag: pending };
          dragRef.current = next;
          setDrag(next);
          pendingIconRef.current = null;
          const origin = cellToPixel(pending.originCol, pending.originRow, grid);
          setDragPos({ id: pending.id, x: origin.x + dx, y: origin.y + dy });
        }
      }

      if (currentDrag?.kind === "marquee") {
        setMarquee({ x1: currentDrag.startX, y1: currentDrag.startY, x2: e.clientX, y2: e.clientY });
        const box = normRect({
          x1: currentDrag.startX,
          y1: currentDrag.startY,
          x2: e.clientX,
          y2: e.clientY,
        });
        const next = new Set<string>();
        icons.forEach((icon) => {
          if (rectsOverlap(box, iconRect(icon, grid))) next.add(icon.id);
        });
        setSelected(next);
        return;
      }

      if (currentDrag?.kind === "icon") {
        const d = currentDrag.drag;
        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;
        const origin = cellToPixel(d.originCol, d.originRow, grid);
        const x = origin.x + dx;
        const y = origin.y + dy;
        setDragPos({ id: d.id, x, y });

        const recycle = icons.find((i) => i.id === "recycle");
        if (recycle && d.id !== "recycle") {
          const dragged = {
            left: x,
            top: y,
            right: x + grid.iconW,
            bottom: y + grid.cellH,
          };
          setRecycleDropHover(rectsOverlap(dragged, iconRect(recycle, grid)));
        } else {
          setRecycleDropHover(false);
        }
      }
    };

    const onUp = () => {
      const currentDrag = dragRef.current;
      if (currentDrag?.kind === "icon") {
        const pos = dragPosRef.current;
        const draggedId = currentDrag.drag.id;
        const recycle = icons.find((i) => i.id === "recycle");
        let droppedOnRecycle = false;

        if (pos?.id === draggedId && recycle && draggedId !== "recycle") {
          const dragged = {
            left: pos.x,
            top: pos.y,
            right: pos.x + grid.iconW,
            bottom: pos.y + grid.cellH,
          };
          droppedOnRecycle = rectsOverlap(dragged, iconRect(recycle, grid));
        }

        if (droppedOnRecycle) {
          const target = icons.find((i) => i.id === draggedId);
          const result = trashIcon(draggedId);
          if (result === "trashed" && target) {
            const win = windows.find((w) => w.id === target.windowId);
            if (win) closeWindow(win.id);
            setSelected((prev) => {
              const next = new Set(prev);
              next.delete(draggedId);
              return next;
            });
            showAlert(`${target.label} foi movido para a Lixeira.`);
          }
        } else if (pos?.id === draggedId) {
          const { col, row } = pixelToCell(pos.x, pos.y, grid);
          applyIconDrop(draggedId, col, row);
        }
      }

      pendingIconRef.current = null;
      dragRef.current = null;
      setDrag(null);
      setMarquee(null);
      setDragPos(null);
      setRecycleDropHover(false);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [icons, applyIconDrop, grid, trashIcon, windows, closeWindow, showAlert]);

  const beginDesktopInteraction = (clientX: number, clientY: number) => {
    minimizeAll();
    focusDesktop();
    setContextMenu(null);
    setSelected(new Set());
    const next = { kind: "marquee" as const, startX: clientX, startY: clientY };
    dragRef.current = next;
    setDrag(next);
    setMarquee({ x1: clientX, y1: clientY, x2: clientX, y2: clientY });
  };

  const handleBackdropPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    beginDesktopInteraction(e.clientX, e.clientY);
  };

  const handleBackdropContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    minimizeAll();
    focusDesktop();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: DESKTOP_CONTEXT_MENU,
      onAction: (label) => {
        if (label === "Personalizar") {
          open("personalize", {
            id: "personalize",
            title: "Personalizar área de trabalho",
            icon: "personalize",
          });
          return true;
        }
        return false;
      },
    });
  };

  const marqueeBox = marquee ? normRect(marquee) : null;

  return (
    <div
      data-desktop-surface
      className="relative h-full w-full cursor-default"
      style={{ paddingBottom: TASKBAR_H }}
      onDragOver={(e) => {
        if (isDesktopShortcutDrag(e.dataTransfer)) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }
      }}
      onDrop={(e) => {
        if (!isDesktopShortcutDrag(e.dataTransfer)) return;
        e.preventDefault();
        handleShortcutDrop(e.clientX, e.clientY, e.dataTransfer);
      }}
    >
      {/* Camada do wallpaper clicável — fica abaixo dos ícones e janelas */}
      <div
        data-desktop-backdrop
        className="absolute inset-0"
        style={{ zIndex: Z_DESKTOP_BACKDROP }}
        onPointerDown={handleBackdropPointerDown}
        onContextMenu={handleBackdropContextMenu}
        aria-hidden
      />

      <h1
        className={clsx(
          "pointer-events-none absolute left-1/2 max-w-[94vw] -translate-x-1/2 -translate-y-1/2 select-none px-3 text-center font-semibold tracking-tight text-white/[0.22]",
          isMobile ? "top-[38%]" : "top-[42%]"
        )}
        style={{
          zIndex: Z_DESKTOP_WELCOME,
          fontSize: isMobile ? "clamp(1.35rem, 7vw, 2.25rem)" : "clamp(2rem, 5.8vw, 5.25rem)",
          lineHeight: 1.15,
          textShadow: "0 2px 28px rgba(0,0,0,0.35)",
        }}
      >
        Bem vindo ao Portfólio de Pedro Cordova
      </h1>

      {icons.map((icon) => {
        const isDragging = dragPos?.id === icon.id;
        const pos = isDragging ? dragPos! : cellToPixel(icon.col, icon.row, grid);
        const isSelected = selected.has(icon.id);

        return (
          <div
            key={icon.id}
            data-desktop-icon
            className="absolute"
            style={{
              left: pos.x,
              top: pos.y,
              zIndex: isDragging ? Z_DESKTOP_ICON_DRAG : Z_DESKTOP_ICON,
            }}
          >
            <DesktopIcon
              boxWidth={grid.iconW}
              icon={icon.icon}
              thumbnailSrc={icon.thumbnailSrc}
              label={icon.label}
              selected={isSelected}
              isDragging={isDragging}
              dropHighlight={icon.id === "recycle" && recycleDropHover}
              onOpen={() => openIconWindow(icon)}
              onSelect={(e) => {
                if (e.ctrlKey || e.metaKey) {
                  setSelected((prev) => {
                    const next = new Set(prev);
                    if (next.has(icon.id)) next.delete(icon.id);
                    else next.add(icon.id);
                    return next;
                  });
                } else {
                  setSelected(new Set([icon.id]));
                }
              }}
              onContextMenu={(e) => {
                setSelected(new Set([icon.id]));
                setContextMenu({
                  x: e.clientX,
                  y: e.clientY,
                  items: ICON_CONTEXT_MENU,
                  onAction: (label) => {
                    if (label === "Abrir") {
                      openIconWindow(icon);
                      return true;
                    }
                    return false;
                  },
                });
              }}
              onPointerDown={(e) => {
                pendingIconRef.current = {
                  id: icon.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  originCol: icon.col,
                  originRow: icon.row,
                };
              }}
            />
          </div>
        );
      })}

      {marqueeBox && marqueeBox.w > 2 && marqueeBox.h > 2 ? (
        <div
          className="pointer-events-none fixed border border-[#3399ff] bg-[#3399ff]/25"
          style={{
            zIndex: Z_DESKTOP_MARQUEE,
            left: marqueeBox.left,
            top: marqueeBox.top,
            width: marqueeBox.w,
            height: marqueeBox.h,
          }}
        />
      ) : null}

      <WindowHost />
      {shortcutDragHint ? (
        <div
          className="pointer-events-none fixed left-1/2 z-[8500] max-w-[min(92vw,420px)] -translate-x-1/2 rounded-md border border-[#0078d4]/50 bg-[#1a1a1a]/95 px-4 py-2 text-center text-[12px] text-white/85 shadow-lg"
          style={{ bottom: TASKBAR_H + 12 }}
        >
          {shortcutDragHint}
        </div>
      ) : null}
      <ContextMenu menu={contextMenu} onClose={() => setContextMenu(null)} />
      <ToastAlerts />
      <CustomAlert />
    </div>
  );
}
