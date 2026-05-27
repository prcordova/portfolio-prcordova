import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { ContextMenuItem } from "./contextMenuItems";
import { useUiStore } from "./uiStore";

export type ContextMenuState = {
  x: number;
  y: number;
  items: ContextMenuItem[];
  /** Retorna true se a ação foi tratada (não exibe alerta meme). */
  onAction?: (label: string, parentLabel?: string) => boolean;
} | null;

function MenuPanel({
  items,
  onAction,
  onClose,
  showUpdateAlert,
  className,
  style,
}: {
  items: ContextMenuItem[];
  onAction?: (label: string, parentLabel?: string) => boolean;
  onClose: () => void;
  showUpdateAlert: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const submenuRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={clsx(
        "overflow-hidden rounded border border-[#808080] bg-[#f0f0f0] py-1 shadow-[2px_2px_6px_rgba(0,0,0,0.35)]",
        className
      )}
      style={style}
      role="menu"
      onMouseLeave={() => setOpenSubmenu(null)}
    >
      {items.map((item, i) =>
        item.type === "separator" ? (
          <div key={`sep-${i}`} className="my-1 border-t border-[#d4d4d4]" />
        ) : (
          <div
            key={`${item.label}-${i}`}
            className="relative"
            onMouseEnter={() => {
              if (item.submenu?.length) setOpenSubmenu(item.label);
            }}
          >
            <button
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (item.submenu?.length) return;
                const handled = onAction?.(item.label) ?? false;
                if (!handled) showUpdateAlert();
                onClose();
              }}
              className={clsx(
                "flex w-full items-center gap-2 px-6 py-[5px] text-left text-[12px]",
                item.disabled
                  ? "cursor-default text-black/45"
                  : "text-black hover:bg-[#91c9f7] active:bg-[#7eb8ea]"
              )}
            >
              <span className="flex-1">{item.label}</span>
              {item.submenu?.length ? (
                <span className="text-[10px] text-black/55" aria-hidden>
                  ▶
                </span>
              ) : null}
            </button>
            {item.submenu?.length && openSubmenu === item.label ? (
              <div
                ref={submenuRef}
                className="absolute left-full top-0 z-[2] ml-0.5 min-w-[200px]"
                role="menu"
              >
                <MenuPanel
                  items={item.submenu}
                  onAction={(label) => onAction?.(label, item.label) ?? false}
                  onClose={onClose}
                  showUpdateAlert={showUpdateAlert}
                />
              </div>
            ) : null}
          </div>
        )
      )}
    </div>
  );
}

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
      <div className="fixed z-[9001]" style={{ left, top, width: menuW, maxWidth: "calc(100vw - 16px)" }}>
        <MenuPanel items={menu.items} onAction={menu.onAction} onClose={onClose} showUpdateAlert={showUpdateAlert} />
      </div>
    </>
  );
}
