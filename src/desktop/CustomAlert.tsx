import { useEffect } from "react";
import { useUiStore } from "./uiStore";

export function CustomAlert() {
  const message = useUiStore((s) => s.alertMessage);
  const dismiss = useUiStore((s) => s.dismissAlert);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(dismiss, 7000);
    return () => clearTimeout(t);
  }, [message, dismiss]);

  if (!message) return null;

  return (
    <div className="pointer-events-none fixed bottom-14 left-3 right-3 z-[9500] mx-auto max-w-[360px] sm:left-auto sm:right-4">
      <div className="pointer-events-auto overflow-hidden rounded border border-[#808080] bg-[#f0f0f0] shadow-[2px_2px_10px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-2 border-b border-[#d4d4d4] bg-[#0078d4] px-3 py-2">
          <span className="text-[13px] font-semibold text-white">Windows</span>
        </div>
        <div className="flex gap-3 px-4 py-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0078d4] text-[18px] font-bold text-white">
            i
          </div>
          <p className="text-[12.5px] leading-snug text-black">{message}</p>
        </div>
        <div className="flex justify-end border-t border-[#d4d4d4] bg-[#f0f0f0] px-3 py-2">
          <button
            type="button"
            onClick={dismiss}
            className="min-w-[88px] border border-[#707070] bg-[#e1e1e1] px-4 py-1 text-[12px] text-black hover:bg-[#e5f1fb] active:bg-[#cde6f7]"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
