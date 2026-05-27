import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDesktopStore } from "./store";
import { formatPc } from "./factoryReset";
import { useUiStore } from "./uiStore";
import { AppIcon } from "./icons";

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

export function Taskbar() {
  const windows = useDesktopStore((s) => s.windows);
  const focusedId = useDesktopStore((s) => s.focusedId);
  const focus = useDesktopStore((s) => s.focus);
  const toggleMinimize = useDesktopStore((s) => s.toggleMinimize);
  const open = useDesktopStore((s) => s.open);
  const minimizeAll = useDesktopStore((s) => s.minimizeAll);
  const focusDesktop = useDesktopStore((s) => s.focusDesktop);
  const showAvisosCascade = useUiStore((s) => s.showAvisosCascade);
  const showAlert = useUiStore((s) => s.showAlert);

  const [startOpen, setStartOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const startMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!startOpen) return;

    const closeIfOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (startButtonRef.current?.contains(target) || startMenuRef.current?.contains(target)) return;
      setStartOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStartOpen(false);
    };

    document.addEventListener("pointerdown", closeIfOutside, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [startOpen]);

  const running = useMemo(() => windows.slice().sort((a, b) => a.z - b.z), [windows]);

  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  const dateStr = `${pad2(now.getDate())}/${pad2(now.getMonth() + 1)}/${now.getFullYear()}`;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[9999] h-11 border-t border-white/10 bg-black/55 backdrop-blur-[12px]">
      <div className="flex h-full items-center gap-1 px-2">
        <button
          ref={startButtonRef}
          type="button"
          onClick={() => setStartOpen((v) => !v)}
          className={clsx(
            "flex h-9 w-11 items-center justify-center rounded hover:bg-white/10",
            startOpen && "bg-white/10"
          )}
          title="Iniciar"
        >
          {AppIcon({ kind: "start", size: 18 })}
        </button>

        <div
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto win-scrollbar"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              minimizeAll();
              focusDesktop();
              setStartOpen(false);
            }
          }}
        >
          {running.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                if (focusedId === w.id) toggleMinimize(w.id);
                else focus(w.id);
              }}
              className={clsx(
                "flex h-9 min-w-[44px] max-w-[120px] items-center gap-1.5 rounded px-1.5 text-left text-white/90 hover:bg-white/10 sm:min-w-[100px] sm:max-w-[180px] sm:gap-2 sm:px-2 md:min-w-[140px] md:max-w-[220px]",
                focusedId === w.id && "bg-white/10"
              )}
              title={w.title}
            >
              <span className="flex h-6 w-6 items-center justify-center">
                {AppIcon({ kind: w.icon, size: 18 })}
              </span>
              <span className="hidden truncate text-[12.5px] sm:inline">{w.title}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="h-9 rounded px-2 text-[11px] text-white/80 hover:bg-white/10 sm:text-[12px]"
            title="Avisos de segurança"
            onClick={() => {
              setStartOpen(false);
              showAvisosCascade();
            }}
          >
            Avisos
          </button>
          <div className="h-9 rounded px-2 text-right text-[11px] leading-4 text-white/90 hover:bg-white/10 sm:px-3 sm:text-[12px]">
            <div>{timeStr}</div>
            <div className="hidden text-white/75 sm:block">{dateStr}</div>
          </div>
        </div>
      </div>

      {startOpen ? (
        <div
          ref={startMenuRef}
          className="absolute bottom-11 left-2 right-2 max-w-[320px] overflow-hidden rounded-lg border border-white/12 bg-zinc-950/80 shadow-win backdrop-blur-[14px] sm:right-auto"
        >
          <div className="border-b border-white/10 px-3 py-2 text-[12px] text-white/70">Pedro Cordova</div>
          <div className="p-2">
            <StartItem
              label="Explorador de Arquivos"
              icon="folder"
              onClick={() => {
                open("explorer", {
                  id: "explorer",
                  title: "Explorador de Arquivos",
                  payload: { initialNav: { mode: "quick", path: "documentos" } },
                });
                setStartOpen(false);
              }}
            />
            <StartItem
              label="Tecnologias.md"
              icon="md"
              onClick={() => {
                open("markdown", {
                  id: "technologies-md",
                  title: "Tecnologias.md",
                  icon: "md",
                  payload: { markdownDocId: "technologies" },
                });
                setStartOpen(false);
              }}
            />
            <StartItem
              label="Currículo - Pedro Cordova.pdf"
              icon="pdf"
              onClick={() => {
                open("pdf", { id: "resume", title: "Currículo - Pedro Cordova.pdf" });
                setStartOpen(false);
              }}
            />
            <StartItem
              label="Lixeira"
              icon="recycle"
              onClick={() => {
                open("recycleBin", { id: "recycle", title: "Lixeira" });
                setStartOpen(false);
              }}
            />
            <div className="my-1 border-t border-white/10" />
            <StartItem
              label="Formatar PC"
              icon="folder"
              variant="danger"
              onClick={() => {
                setStartOpen(false);
                void formatPc().then((done) => {
                  if (done) showAlert("Formatação concluída. O desktop foi restaurado ao estado padrão.");
                });
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StartItem({
  label,
  icon,
  variant = "default",
  onClick,
}: {
  label: string;
  icon: "folder" | "pdf" | "md" | "recycle";
  variant?: "default" | "danger";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-white/10",
        variant === "danger" ? "text-red-300 hover:bg-red-500/15" : "text-white/90"
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center">{AppIcon({ kind: icon, size: 22 })}</span>
      <span className="truncate text-[13px]">{label}</span>
    </button>
  );
}

