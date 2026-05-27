import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DesktopIconModel } from "../desktopIcons";
import { openDesktopIcon } from "../desktopIconActions";
import { useDesktopIconDragStore } from "../desktopIconDragStore";
import { isDocumentosFolderId } from "../documentosFolder";
import { getFolderChildren } from "../desktopTrash";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { useDesktopStore } from "../store";
import { AppIcon } from "../icons";

const DRAG_THRESHOLD = 5;

function parseFolderId(windowId: string, payload: Record<string, unknown> | undefined) {
  const fromPayload = payload?.folderId;
  if (typeof fromPayload === "string") return fromPayload;
  if (windowId.startsWith("folder-")) return windowId.slice("folder-".length);
  return windowId.replace(/^folder-/, "");
}

function FolderItemRow({
  icon,
  folderId,
  renaming,
  renameDraft,
  onRenameChange,
  onRenameCommit,
  onRenameCancel,
  onStartRename,
  onOpen,
  onBeginPointerDrag,
}: {
  icon: DesktopIconModel;
  folderId: string;
  renaming: boolean;
  renameDraft: string;
  onRenameChange: (v: string) => void;
  onRenameCommit: () => void;
  onRenameCancel: () => void;
  onStartRename: () => void;
  onOpen: () => void;
  onBeginPointerDrag: (icon: DesktopIconModel, clientX: number, clientY: number) => void;
}) {
  const externalDrag = useDesktopIconDragStore((s) => s.drag);
  const isDraggingOut = externalDrag?.iconId === icon.id;

  return (
    <div
      className={clsx(
        "flex items-center gap-3 rounded-md border border-white/10 bg-black/25 px-2 py-2 hover:bg-white/5",
        isDraggingOut && "opacity-40",
        !renaming && "cursor-grab active:cursor-grabbing"
      )}
      onPointerDown={(e) => {
        if (e.button !== 0 || renaming) return;
        e.stopPropagation();
        onBeginPointerDrag(icon, e.clientX, e.clientY);
      }}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-white/10 bg-black/40">
        {AppIcon({ kind: icon.icon === "txt" ? "txt" : icon.icon, size: 22 })}
      </span>
      {renaming ? (
        <input
          autoFocus
          value={renameDraft}
          onChange={(e) => onRenameChange(e.target.value)}
          onBlur={onRenameCommit}
          onKeyDown={(e) => {
            if (e.key === "Enter") onRenameCommit();
            if (e.key === "Escape") onRenameCancel();
          }}
          className="min-w-0 flex-1 rounded border border-[#3399ff] bg-white px-2 py-0.5 text-[13px] text-black outline-none"
        />
      ) : (
        <button
          type="button"
          className="min-w-0 flex-1 truncate text-left text-[13px] text-white/90"
          onClick={onOpen}
          onDoubleClick={onOpen}
        >
          {icon.label}
        </button>
      )}
      <button
        type="button"
        title="Renomear"
        className="shrink-0 rounded px-2 py-1 text-[11px] text-white/50 hover:bg-white/10 hover:text-white/80"
        onClick={onStartRename}
      >
        Renomear
      </button>
    </div>
  );
}

export function FolderWindow({ windowId }: { windowId: string }) {
  const open = useDesktopStore((s) => s.open);
  const win = useDesktopStore((s) => s.windows.find((w) => w.id === windowId));
  const folderId = parseFolderId(windowId, win?.payload);
  const folderIcon = useDesktopIconsStore((s) => s.icons.find((i) => i.id === folderId));
  const icons = useDesktopIconsStore((s) => s.icons);
  const trashedBuiltinIds = useDesktopIconsStore((s) => s.trashedBuiltinIds);
  const trashedCustom = useDesktopIconsStore((s) => s.trashedCustom);
  const beginExternalDrag = useDesktopIconDragStore((s) => s.begin);
  const children = useMemo(
    () => getFolderChildren({ icons, trashedBuiltinIds, trashedCustom }, folderId),
    [icons, trashedBuiltinIds, trashedCustom, folderId]
  );
  const createUserFolder = useDesktopIconsStore((s) => s.createUserFolder);
  const createUserTextFile = useDesktopIconsStore((s) => s.createUserTextFile);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const renameIcon = useDesktopIconsStore((s) => s.renameIcon);

  const pendingDragRef = useRef<{
    icon: DesktopIconModel;
    startX: number;
    startY: number;
  } | null>(null);

  const isDocumentos = isDocumentosFolderId(folderId) || Boolean(folderIcon?.isDocumentosFolder);
  const title = folderIcon?.label ?? win?.title ?? "Pasta";

  const sorted = useMemo(
    () => [...children].sort((a, b) => a.label.localeCompare(b.label, "pt-BR")),
    [children]
  );

  const startRename = (icon: DesktopIconModel) => {
    setRenamingId(icon.id);
    setRenameDraft(icon.label);
  };

  const commitRename = () => {
    if (renamingId) renameIcon(renamingId, renameDraft);
    setRenamingId(null);
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pending = pendingDragRef.current;
      if (!pending) return;

      const dx = Math.abs(e.clientX - pending.startX) + Math.abs(e.clientY - pending.startY);
      if (!useDesktopIconDragStore.getState().drag && dx >= DRAG_THRESHOLD) {
        beginExternalDrag({
          iconId: pending.icon.id,
          sourceParentId: folderId,
          startX: pending.startX,
          startY: pending.startY,
          label: pending.icon.label,
          icon: pending.icon.icon,
          thumbnailSrc: pending.icon.thumbnailSrc,
        });
        pendingDragRef.current = null;
      }

      if (useDesktopIconDragStore.getState().drag) {
        useDesktopIconDragStore.getState().move(e.clientX, e.clientY);
      }
    };

    const onUp = () => {
      pendingDragRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [folderId, beginExternalDrag]);

  return (
    <div
      className="flex h-full min-h-0 flex-col bg-black/20"
      data-folder-window
      data-folder-id={folderId}
    >
      <div className="border-b border-white/10 px-3 py-2 text-[12px] text-white/70">
        {sorted.length} item(ns) · {title}
        <span className="mt-0.5 block text-[10px] text-white/45">
          {isDocumentos
            ? "Arraste para a Área de Trabalho ou outra pasta para mover o atalho. No Explorador, os arquivos continuam em Documentos."
            : "Arraste um item para fora para colocá-lo na Área de Trabalho ou em outra pasta."}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3 win-scrollbar">
        {sorted.length === 0 ? (
          <p className="text-[13px] text-white/55">Esta pasta está vazia.</p>
        ) : (
          <div className="flex flex-col gap-1">
            {sorted.map((icon) => (
              <FolderItemRow
                key={icon.id}
                icon={icon}
                folderId={folderId}
                renaming={renamingId === icon.id}
                renameDraft={renameDraft}
                onRenameChange={setRenameDraft}
                onRenameCommit={commitRename}
                onRenameCancel={() => setRenamingId(null)}
                onStartRename={() => startRename(icon)}
                onOpen={() => openDesktopIcon(icon, open)}
                onBeginPointerDrag={(item, clientX, clientY) => {
                  pendingDragRef.current = { icon: item, startX: clientX, startY: clientY };
                }}
              />
            ))}
          </div>
        )}
      </div>
      {!isDocumentos ? (
        <div className="flex flex-wrap gap-2 border-t border-white/10 px-3 py-2">
          <button
            type="button"
            className={clsx(
              "rounded border border-white/15 px-3 py-1 text-[12px] text-white/85 hover:bg-white/10"
            )}
            onClick={() => {
              const id = createUserFolder(folderId);
              const child = useDesktopIconsStore.getState().icons.find((i) => i.id === id);
              if (child) startRename(child);
            }}
          >
            Nova pasta
          </button>
          <button
            type="button"
            className="rounded border border-white/15 px-3 py-1 text-[12px] text-white/85 hover:bg-white/10"
            onClick={() => {
              const id = createUserTextFile(folderId);
              const child = useDesktopIconsStore.getState().icons.find((i) => i.id === id);
              if (child) startRename(child);
            }}
          >
            Novo documento de texto
          </button>
        </div>
      ) : null}
    </div>
  );
}
