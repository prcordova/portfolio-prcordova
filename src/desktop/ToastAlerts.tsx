import clsx from "clsx";
import { TASKBAR_H } from "./desktopConfig";
import { useUiStore } from "./uiStore";

const TOAST_STEP_PX = 96;
const TOAST_BASE_BOTTOM = TASKBAR_H + 10;

export function ToastAlerts() {
  const toasts = useUiStore((s) => s.toastAlerts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9600]" aria-live="polite">
      {toasts.map((toast, index) => (
        <div
          key={toast.id}
          className={clsx(
            "pointer-events-auto fixed left-3 right-3 mx-auto max-w-[380px] animate-toast-rise sm:left-auto sm:right-4",
            index > 0 && "shadow-[0_-4px_20px_rgba(0,0,0,0.25)]"
          )}
          style={{
            bottom: TOAST_BASE_BOTTOM + index * TOAST_STEP_PX,
            animationDelay: "0ms",
            zIndex: 9600 + index,
          }}
        >
          <div className="overflow-hidden rounded border border-[#808080] bg-[#f0f0f0] shadow-[2px_2px_12px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-2 border-b border-[#d4d4d4] bg-[#c42b1c] px-3 py-1.5">
              <span className="text-[12px] font-semibold text-white">⚠ Segurança — Avisos</span>
            </div>
            <div className="flex gap-3 px-3 py-3 sm:px-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c42b1c] text-[17px] font-bold text-white">
                !
              </div>
              <p className="text-[12px] leading-snug text-black sm:text-[12.5px]">{toast.message}</p>
            </div>
            <div className="flex justify-end border-t border-[#d4d4d4] bg-[#f0f0f0] px-3 py-2">
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="min-w-[72px] border border-[#707070] bg-[#e1e1e1] px-3 py-1 text-[12px] text-black hover:bg-[#e5f1fb] active:bg-[#cde6f7]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
