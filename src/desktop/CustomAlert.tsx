import clsx from "clsx";
import { useEffect } from "react";
import { INFO_ALERT_DISMISS_MS, useUiStore } from "./uiStore";

function WindowsAlertShell({
  message,
  children,
  className,
  footerClassName,
}: {
  message: string;
  children: React.ReactNode;
  className?: string;
  footerClassName?: string;
}) {
  return (
    <div
      className={clsx(
        "pointer-events-auto overflow-hidden rounded border border-[#808080] bg-[#f0f0f0] shadow-[2px_2px_10px_rgba(0,0,0,0.45)]",
        className
      )}
    >
      <div className="flex items-center gap-2 border-b border-[#d4d4d4] bg-[#0078d4] px-3 py-2">
        <span className="text-[13px] font-semibold text-white">Windows</span>
      </div>
      <div className="flex gap-3 px-4 py-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0078d4] text-[18px] font-bold text-white">
          i
        </div>
        <p className="whitespace-pre-line text-[12.5px] leading-snug text-black">{message}</p>
      </div>
      <div
        className={clsx(
          "flex gap-2 border-t border-[#d4d4d4] bg-[#f0f0f0] px-3 py-2",
          footerClassName ?? "justify-center"
        )}
      >
        {children}
      </div>
    </div>
  );
}

function AlertButton({
  label,
  onClick,
  primary,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "min-w-[88px] border px-4 py-1 text-[12px] text-black",
        primary
          ? "border-[#005a9e] bg-[#0078d4] text-white hover:bg-[#106ebe] active:bg-[#005a9e]"
          : "border-[#707070] bg-[#e1e1e1] hover:bg-[#e5f1fb] active:bg-[#cde6f7]"
      )}
    >
      {label}
    </button>
  );
}

export function CustomAlert() {
  const alert = useUiStore((s) => s.alert);
  const dismiss = useUiStore((s) => s.dismissAlert);
  const resolveConfirm = useUiStore((s) => s.resolveAlertConfirm);
  const resolveCancel = useUiStore((s) => s.resolveAlertCancel);

  useEffect(() => {
    if (!alert || alert.kind !== "info") return;
    const t = setTimeout(dismiss, INFO_ALERT_DISMISS_MS);
    return () => clearTimeout(t);
  }, [alert, dismiss]);

  useEffect(() => {
    if (!alert || alert.kind !== "confirm") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") resolveCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alert, resolveCancel]);

  if (!alert) return null;

  if (alert.placement === "center") {
    return (
      <div
        className="fixed inset-0 z-[9500] flex items-center justify-center bg-black/45 p-4"
        role="presentation"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) resolveCancel();
        }}
      >
        <WindowsAlertShell message={alert.message} className="w-full max-w-[420px]">
          {alert.kind === "confirm" ? (
            <>
              <AlertButton label={alert.cancelLabel ?? "Cancelar"} onClick={resolveCancel} />
              <AlertButton
                label={alert.confirmLabel ?? "OK"}
                onClick={resolveConfirm}
                primary
              />
            </>
          ) : (
            <AlertButton label="OK" onClick={dismiss} primary />
          )}
        </WindowsAlertShell>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed bottom-14 left-3 right-3 z-[9500] mx-auto max-w-[360px] sm:left-auto sm:right-4">
      <WindowsAlertShell message={alert.message} footerClassName="justify-end">
        <AlertButton label="OK" onClick={dismiss} />
      </WindowsAlertShell>
    </div>
  );
}
