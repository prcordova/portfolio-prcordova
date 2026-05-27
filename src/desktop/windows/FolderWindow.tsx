import clsx from "clsx";
import { useMemo, useState } from "react";
import type { DesktopIconModel } from "../desktopIcons";
import { openDesktopIcon } from "../desktopIconActions";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { useDesktopStore } from "../store";
import { AppIcon } from "../icons";

function parseFolderId(windowId: string, payload: Record<string, unknown> | undefined) {
  const fromPayload = payload?.folderId;
  if (typeof fromPayload === "string") return fromPayload;
  if (windowId.startsWith("folder-")) return windowId.slice("folder-".length);
  return windowId.replace(/^folder-/, "");
}

export function FolderWindow({ windowId }: { windowId: string }) {
  const open = useDesktopStore((s) => s.open);
  const win = useDesktopStore((s) => s.windows.find((w) => w.id === windowId));
  const folderId = parseFolderId(windowId, win?.payload);
  const folderIcon = useDesktopIconsStore((s) => s.icons.find((i) => i.id === folderId));
  const children = useDesktopIconsStore((s) => s.getFolderChildren(folderId));
  const createUserFolder = useDesktopIconsStore((s) => s.createUserFolder);
  const createUserTextFile = useDesktopIconsStore((s) => s.createUserTextFile);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const renameIcon = useDesktopIconsStore((s) => s.renameIcon);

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

  return (
    <div className="flex h-full min-h-0 flex-col bg-black/20">
      <div className="border-b border-white/10 px-3 py-2 text-[12px] text-white/70">
        {sorted.length} item(ns) · {title}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3 win-scrollbar">
        {sorted.length === 0 ? (
          <p className="text-[13px] text-white/55">Esta pasta está vazia.</p>
        ) : (
          <div className="flex flex-col gap-1">
            {sorted.map((icon) => (
              <div
                key={icon.id}
                className="flex items-center gap-3 rounded-md border border-white/10 bg-black/25 px-2 py-2 hover:bg-white/5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-white/10 bg-black/40">
                  {AppIcon({ kind: icon.icon === "txt" ? "txt" : icon.icon, size: 22 })}
                </span>
                {renamingId === icon.id ? (
                  <input
                    autoFocus
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename();
                      if (e.key === "Escape") setRenamingId(null);
                    }}
                    className="min-w-0 flex-1 rounded border border-[#3399ff] bg-white px-2 py-0.5 text-[13px] text-black outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    className="min-w-0 flex-1 truncate text-left text-[13px] text-white/90"
                    onClick={() => openDesktopIcon(icon, open)}
                    onDoubleClick={() => openDesktopIcon(icon, open)}
                  >
                    {icon.label}
                  </button>
                )}
                <button
                  type="button"
                  title="Renomear"
                  className="shrink-0 rounded px-2 py-1 text-[11px] text-white/50 hover:bg-white/10 hover:text-white/80"
                  onClick={() => startRename(icon)}
                >
                  Renomear
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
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
    </div>
  );
}
