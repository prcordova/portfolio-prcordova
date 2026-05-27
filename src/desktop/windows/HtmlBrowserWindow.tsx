import { useMemo } from "react";
import { wrapHtmlDocument } from "../desktopHtmlFiles";
import type { HtmlBrowserBrand } from "../desktopHtmlBrowser";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { useDesktopStore } from "../store";

function readPayload(windowId: string) {
  return useDesktopStore.getState().windows.find((w) => w.id === windowId)?.payload;
}

function readUserFileId(windowId: string) {
  const payload = readPayload(windowId);
  const id = payload?.userFileId;
  if (typeof id === "string") return id;
  if (windowId.startsWith("browser-")) return windowId.slice("browser-".length);
  return windowId;
}

function readBrand(windowId: string): HtmlBrowserBrand {
  const brand = readPayload(windowId)?.browserBrand;
  return brand === "google" ? "google" : "default";
}

function readFileLabel(windowId: string) {
  const label = readPayload(windowId)?.fileLabel;
  return typeof label === "string" && label.length > 0 ? label : "index.html";
}

export function HtmlBrowserWindow({ windowId }: { windowId: string }) {
  const userFileId = readUserFileId(windowId);
  const brand = readBrand(windowId);
  const fileLabel = readFileLabel(windowId);
  const raw = useDesktopIconsStore((s) => s.userFileContents[userFileId] ?? "");

  const srcDoc = useMemo(() => wrapHtmlDocument(raw), [raw]);

  const address =
    brand === "google"
      ? `https://portfolio.local/${encodeURIComponent(fileLabel)}`
      : `file:///DESKTOP/${encodeURIComponent(fileLabel)}`;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#202124] text-white/90">
      <div
        className={
          brand === "google"
            ? "shrink-0 border-b border-white/10 bg-[#202124]"
            : "shrink-0 border-b border-white/10 bg-[#0078d4]/90"
        }
      >
        <div className="flex items-center gap-2 px-2 py-1.5">
          {brand === "google" ? (
            <>
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 truncate text-[11px] text-white/70">Google Chrome</span>
            </>
          ) : (
            <span className="truncate text-[11px] font-medium text-white/95">Portfolio Browser</span>
          )}
        </div>
        <div className="flex items-center gap-2 px-2 pb-2">
          <div className="flex shrink-0 gap-1 text-[10px] text-white/40">
            <span aria-hidden>←</span>
            <span aria-hidden>→</span>
            <span aria-hidden>↻</span>
          </div>
          <div
            className={
              brand === "google"
                ? "min-w-0 flex-1 truncate rounded-full bg-[#303134] px-3 py-1 text-[11px] text-white/80"
                : "min-w-0 flex-1 truncate rounded border border-white/20 bg-black/20 px-2 py-0.5 text-[11px] text-white/85"
            }
          >
            {address}
          </div>
        </div>
      </div>

      <iframe
        title={fileLabel}
        srcDoc={srcDoc}
        sandbox="allow-same-origin"
        className="min-h-0 w-full flex-1 border-0 bg-white"
      />

      <div className="shrink-0 border-t border-white/10 bg-[#2d2d2d] px-2 py-1 text-[10px] text-white/45">
        Visualização local · HTML/CSS do arquivo (sem rede externa)
      </div>
    </div>
  );
}
