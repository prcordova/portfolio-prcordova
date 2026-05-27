import { useEffect, useState } from "react";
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
  const win = useDesktopStore((s) => s.windows.find((w) => w.id === windowId));
  const userFileId = readUserFileId(windowId);
  const stored = useDesktopIconsStore((s) => s.getUserFileContent(userFileId));
  const setContent = useDesktopIconsStore((s) => s.setUserFileContent);
  const [draft, setDraft] = useState(stored);

  useEffect(() => {
    setDraft(stored);
  }, [stored, userFileId]);

  useEffect(() => {
    const t = window.setTimeout(() => setContent(userFileId, draft), 400);
    return () => window.clearTimeout(t);
  }, [draft, userFileId, setContent]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#1e1e1e] text-white/90">
      <div className="shrink-0 border-b border-white/10 bg-[#2d2d2d] px-3 py-2">
        <div className="truncate text-[13px] font-medium text-white/95">{win?.title ?? "Documento de texto"}</div>
        <div className="text-[11px] text-white/50">Bloco de notas</div>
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
