import clsx from "clsx";
import { useState } from "react";
import { ICON_BOX_W } from "./desktopConfig";
import { AppIcon } from "./icons";
import { useViewport } from "./useViewport";

function DesktopIconThumb({
  icon,
  thumbnailSrc,
  size,
}: {
  icon: "folder" | "pdf" | "md" | "recycle" | "game";
  thumbnailSrc?: string;
  size: number;
}) {
  const [failed, setFailed] = useState(false);

  if (thumbnailSrc && !failed) {
    return (
      <img
        src={thumbnailSrc}
        alt=""
        className="h-full w-full rounded object-cover"
        draggable={false}
        onError={() => setFailed(true)}
      />
    );
  }

  return AppIcon({ kind: icon, size });
}

export function DesktopIcon({
  icon,
  label,
  thumbnailSrc,
  boxWidth = ICON_BOX_W,
  selected,
  isDragging,
  dropHighlight,
  onOpen,
  onSelect,
  onContextMenu,
  onPointerDown,
}: {
  icon: "folder" | "pdf" | "md" | "recycle" | "game";
  label: string;
  thumbnailSrc?: string;
  boxWidth?: number;
  selected?: boolean;
  isDragging?: boolean;
  /** Destaque ao arrastar outro ícone sobre a Lixeira. */
  dropHighlight?: boolean;
  onOpen: () => void;
  onSelect: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onPointerDown: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const { isMobile } = useViewport();

  return (
    <button
      type="button"
      style={{ width: boxWidth, touchAction: "none" }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        onSelect(e);
        onPointerDown(e);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isMobile || e.detail === 2) onOpen();
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onOpen();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(e);
      }}
      className={clsx(
        "flex flex-col items-center rounded px-1 py-1 text-center text-white/95 outline-none",
        selected ? "bg-[#3399ff]/55 ring-1 ring-[#99c9ff]/80" : "hover:bg-white/10",
        isDragging && "opacity-90",
        dropHighlight && "bg-[#107c10]/45 ring-2 ring-[#107c10] scale-105"
      )}
      title={dropHighlight ? "Solte para excluir" : isMobile ? "Toque para abrir" : "Duplo clique para abrir"}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden drop-shadow">
        <DesktopIconThumb icon={icon} thumbnailSrc={thumbnailSrc} size={32} />
      </div>
      <span className="mt-1 w-full px-0.5 text-center text-[12px] leading-[14px] [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]">
        {label}
      </span>
    </button>
  );
}
