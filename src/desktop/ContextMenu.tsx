import clsx from "clsx";
import { useEffect, useState } from "react";
import type { ContextMenuItem } from "./contextMenuItems";
import { useUiStore } from "./uiStore";

type MenuActionHandler = (label: string, parentLabel?: string) => boolean;

export type ContextMenuState = {
  x: number;
  y: number;
  items: ContextMenuItem[];
  /** Retorna true se a ação foi tratada (não exibe alerta meme). */
  onAction?: MenuActionHandler;
} | null;

function runMenuAction(
  label: string,
  parentLabel: string | undefined,
  onAction: MenuActionHandler | undefined,
  onClose: () => void,
  showUpdateAlert: () => void
) {
  const handled = onAction?.(label, parentLabel) ?? false;
  if (!handled) showUpdateAlert();
  onClose();
}

function MenuPanel({
  items,
  onAction,
  onClose,
  showUpdateAlert,
  className,
}: {
  items: ContextMenuItem[];
  onAction?: MenuActionHandler;
  onClose: () => void;
  showUpdateAlert: () => void;
  className?: string;
}) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  return (
    <div
      className={clsx(
        "min-w-[200px] rounded border border-[#808080] bg-[#f0f0f0] py-1 shadow-[2px_2px_6px_rgba(0,0,0,0.35)]",
        className
      )}
      role="menu"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {items.map((item, i) =>
        item.type === "separator" ? (
          <div key={`sep-${i}`} className="my-1 border-t border-[#d4d4d4]" />
        ) : (
          <div
            key={`${item.label}-${i}`}
            className="relative"
            onMouseEnter={() => {
              if (!item.disabled && item.submenu?.length) setOpenSubmenu(item.label);
            }}
          >
            <button
              type="button"
              role="menuitem"
              aria-haspopup={item.submenu?.length ? "menu" : undefined}
              aria-expanded={item.submenu?.length ? openSubmenu === item.label : undefined}
              disabled={item.disabled}
              onClick={(e) => {
                e.stopPropagation();
                if (item.submenu?.length) {
                  setOpenSubmenu((prev) => (prev === item.label ? null : item.label));
                  return;
                }
                runMenuAction(item.label, undefined, onAction, onClose, showUpdateAlert);
              }}
              className={clsx(
                "flex w-full items-center gap-2 px-6 py-[5px] text-left text-[12px]",
                item.disabled
                  ? "cursor-default text-black/45"
                  : "text-black hover:bg-[#91c9f7] active:bg-[#7eb8ea]",
                !item.disabled && item.submenu?.length && openSubmenu === item.label && "bg-[#91c9f7]"
              )}
            >
              <span className="flex-1">{item.label}</span>
              {item.submenu?.length ? (
                <span className="text-[10px] text-black/55" aria-hidden>
                  ▶
                </span>
              ) : null}
            </button>
            {!item.disabled && item.submenu?.length && openSubmenu === item.label ? (
              <div
                className="absolute left-full top-0 z-[20] -ml-px pl-px"
                role="presentation"
                onMouseEnter={() => setOpenSubmenu(item.label)}
              >
                <MenuPanel
                  items={item.submenu}
                  onAction={(label) => {
                    runMenuAction(label, item.label, onAction, onClose, showUpdateAlert);
                    return true;
                  }}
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
        onPointerDown={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      <div
        className="fixed z-[9001] overflow-visible"
        style={{ left, top }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <MenuPanel items={menu.items} onAction={menu.onAction} onClose={onClose} showUpdateAlert={showUpdateAlert} />
      </div>
    </>
  );
}
