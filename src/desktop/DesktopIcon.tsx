import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { ICON_BOX_W } from "./desktopConfig";
import { AppIcon } from "./icons";
import { useViewport } from "./useViewport";

function DesktopIconThumb({
  icon,
  thumbnailSrc,
}: {
  icon: "folder" | "pdf" | "md" | "recycle" | "game" | "txt";
  thumbnailSrc?: string;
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

  return AppIcon({ kind: icon, size: 32 });
}

export function DesktopIcon({
  icon,
  label,
  thumbnailSrc,
  boxWidth = ICON_BOX_W,
  selected,
  isDragging,
  isCut,
  refreshFlash,
  dropHighlight,
  renaming,
  renameValue,
  onRenameChange,
  onRenameCommit,
  onRenameCancel,
  onOpen,
  onSelect,
  onContextMenu,
  onPointerDown,
}: {
  icon: "folder" | "pdf" | "md" | "recycle" | "game" | "txt";
  label: string;
  thumbnailSrc?: string;
  boxWidth?: number;
  selected?: boolean;
  isDragging?: boolean;
  isCut?: boolean;
  refreshFlash?: boolean;
  dropHighlight?: boolean;
  renaming?: boolean;
  renameValue?: string;
  onRenameChange?: (value: string) => void;
  onRenameCommit?: () => void;
  onRenameCancel?: () => void;
  onOpen: () => void;
  onSelect: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onPointerDown: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const { isMobile } = useViewport();
  const renameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) renameRef.current?.focus();
  }, [renaming]);

  return (
    <button
      type="button"
      style={{ width: boxWidth, touchAction: "none" }}
      onPointerDown={(e) => {
        if (renaming) return;
        if (e.button !== 0) return;
        e.stopPropagation();
        onSelect(e);
        onPointerDown(e);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (renaming) return;
        if (isMobile || e.detail === 2) onOpen();
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!renaming) onOpen();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(e);
      }}
      className={clsx(
        "flex flex-col items-center rounded px-1 py-1 text-center text-white/95 outline-none transition-opacity duration-150",
        selected ? "bg-[#3399ff]/55 ring-1 ring-[#99c9ff]/80" : "hover:bg-white/10",
        isDragging && "opacity-90",
        isCut && "opacity-45",
        refreshFlash && "animate-pulse",
        dropHighlight && "scale-105 bg-[#107c10]/45 ring-2 ring-[#107c10]"
      )}
      title={dropHighlight ? "Solte para excluir" : isMobile ? "Toque para abrir" : "Duplo clique para abrir"}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden drop-shadow">
        <DesktopIconThumb icon={icon} thumbnailSrc={thumbnailSrc} />
      </div>
      {renaming ? (
        <input
          ref={renameRef}
          value={renameValue ?? label}
          onChange={(e) => onRenameChange?.(e.target.value)}
          onBlur={() => onRenameCommit?.()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") onRenameCommit?.();
            if (e.key === "Escape") onRenameCancel?.();
          }}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 w-full rounded border border-[#3399ff] bg-white px-1 py-0.5 text-center text-[11px] leading-[14px] text-black outline-none"
        />
      ) : (
        <span className="mt-1 w-full px-0.5 text-center text-[12px] leading-[14px] [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]">
          {label}
        </span>
      )}
    </button>
  );
}
