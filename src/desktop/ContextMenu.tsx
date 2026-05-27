import clsx from "clsx";
import { useEffect } from "react";
import type { ContextMenuItem } from "./contextMenuItems";
import { useUiStore } from "./uiStore";

export type ContextMenuState = {
  x: number;
  y: number;
  items: ContextMenuItem[];
  /** Retorna true se a ação foi tratada (não exibe alerta meme). */
  onAction?: (label: string) => boolean;
} | null;

export function ContextMenu({
  menu,
  onClose,
}: {
  menu: ContextMenuState;
  onClose: () => void;
}) {
  const showUpdateAlert = useUiStore((s) => s.showUpdateAlert);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, onClose]);

  if (!menu) return null;

  const menuW = Math.min(240, window.innerWidth - 16);
  const left = Math.min(menu.x, window.innerWidth - menuW - 8);
  const top = Math.min(menu.y, window.innerHeight - 280);

  return (
    <>
      <button
        type="button"
        aria-label="Fechar menu"
        className="fixed inset-0 z-[9000] cursor-default bg-transparent"
        onClick={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      <div
        className="fixed z-[9001] overflow-hidden rounded border border-[#808080] bg-[#f0f0f0] py-1 shadow-[2px_2px_6px_rgba(0,0,0,0.35)]"
        style={{ left, top, width: menuW, maxWidth: "calc(100vw - 16px)" }}
        role="menu"
      >
        {menu.items.map((item, i) =>
          item.type === "separator" ? (
            <div key={`sep-${i}`} className="my-1 border-t border-[#d4d4d4]" />
          ) : (
            <button
              key={`${item.label}-${i}`}
              type="button"
              role="menuitem"
              onClick={() => {
                const handled = menu.onAction?.(item.label) ?? false;
                if (!handled) showUpdateAlert();
                onClose();
              }}
              className={clsx(
                "flex w-full items-center px-6 py-[5px] text-left text-[12px] text-black",
                item.disabled
                  ? "text-black/45 hover:bg-[#91c9f7]/60"
                  : "hover:bg-[#91c9f7] active:bg-[#7eb8ea]"
              )}
            >
              {item.label}
            </button>
          )
        )}
      </div>
    </>
  );
}
