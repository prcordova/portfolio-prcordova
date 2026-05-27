import { useEffect, useState } from "react";
import { isHtmlFileLabel } from "../desktopHtmlFiles";
import { openHtmlInBrowser } from "../desktopHtmlBrowser";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { useDesktopStore } from "../store";

function readUserFileId(windowId: string) {
  const payload = useDesktopStore.getState().windows.find((w) => w.id === windowId)?.payload;
  const id = payload?.userFileId;
  if (typeof id === "string") return id;
  if (windowId.startsWith("text-")) return windowId.slice("text-".length);
  return windowId;
}

export function TextFileWindow({ windowId }: { windowId: string }) {
  const open = useDesktopStore((s) => s.open);
  const win = useDesktopStore((s) => s.windows.find((w) => w.id === windowId));
  const userFileId = readUserFileId(windowId);
  const icon = useDesktopIconsStore((s) => s.icons.find((i) => i.userFileId === userFileId || i.id === userFileId));
  const stored = useDesktopIconsStore((s) => s.userFileContents[userFileId] ?? "");
  const setContent = useDesktopIconsStore((s) => s.setUserFileContent);
  const [draft, setDraft] = useState(stored);

  const title = win?.title ?? "Documento de texto";
  const isHtml = isHtmlFileLabel(title);

  useEffect(() => {
    setDraft(stored);
  }, [stored, userFileId]);

  useEffect(() => {
    const t = window.setTimeout(() => setContent(userFileId, draft), 400);
    return () => window.clearTimeout(t);
  }, [draft, userFileId, setContent]);

  const preview = (brand: "default" | "google") => {
    if (!icon) return;
    openHtmlInBrowser(icon, open, brand);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#1e1e1e] text-white/90">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#2d2d2d] px-3 py-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium text-white/95">{title}</div>
          <div className="text-[11px] text-white/50">{isHtml ? "Editor HTML" : "Bloco de notas"}</div>
        </div>
        {isHtml && icon ? (
          <div className="flex shrink-0 flex-wrap gap-1.5">
            <button
              type="button"
              className="rounded border border-white/15 px-2 py-1 text-[11px] text-white/85 hover:bg-white/10"
              onClick={() => preview("default")}
            >
              Executar página
            </button>
            <button
              type="button"
              className="rounded border border-[#4285f4]/40 bg-[#4285f4]/15 px-2 py-1 text-[11px] text-white/90 hover:bg-[#4285f4]/25"
              onClick={() => preview("google")}
            >
              Abrir com Google
            </button>
          </div>
        ) : null}
      </div>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="min-h-0 flex-1 resize-none bg-[#1e1e1e] px-4 py-3 font-mono text-[13px] leading-relaxed text-white/90 outline-none win-scrollbar"
        spellCheck={false}
      />
    </div>
  );
}
