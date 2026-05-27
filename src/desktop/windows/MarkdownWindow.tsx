import { getMarkdownDoc, parseMarkdownDocId, type MarkdownDocId } from "../markdownDocs";
import { MarkdownPreview } from "../components/MarkdownPreview";
import { useDesktopStore } from "../store";

const FALLBACK_DOC_ID: MarkdownDocId = "technologies";

function readDocId(windowId: string): MarkdownDocId {
  const payload = useDesktopStore.getState().windows.find((w) => w.id === windowId)?.payload;
  return parseMarkdownDocId(payload) ?? FALLBACK_DOC_ID;
}

export function MarkdownWindow({ windowId }: { windowId: string }) {
  const docId = readDocId(windowId);
  const doc = getMarkdownDoc(docId) ?? getMarkdownDoc(FALLBACK_DOC_ID)!;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#1e1e1e] text-white/90">
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#2d2d2d] px-3 py-2">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-medium text-white/95">{doc.filename}</div>
          <div className="text-[11px] text-white/50">Modo de visualização · Markdown</div>
        </div>
        <span className="shrink-0 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-white/55">
          Preview
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-4 py-4 win-scrollbar md:px-6 md:py-5">
        <MarkdownPreview source={doc.content} />
      </div>
    </div>
  );
}
