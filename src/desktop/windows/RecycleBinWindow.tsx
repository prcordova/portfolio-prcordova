import { useMemo, useState } from "react";
import clsx from "clsx";
import { getIconLocationHint, listTrashedItems } from "../desktopTrash";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { useUiStore } from "../uiStore";
import { AppIcon, type ExplorerItemIcon } from "../icons";

const EASTER_EGGS = [
  {
    id: "techdebt",
    kind: "folder" as const,
    label: "botar_fora_agora",
    detail: "Easter egg: algo que todo dev precisa jogar fora (tech debt).",
  },
  {
    id: "hotfix",
    kind: "pdf" as const,
    label: "hotfix_sem_testes.pdf",
    detail: "Dica: não faça isso em produção.",
  },
];

function desktopIconKind(icon: string): ExplorerItemIcon {
  if (icon === "pdf" || icon === "md" || icon === "recycle" || icon === "game" || icon === "folder") {
    return icon;
  }
  return "folder";
}

export function RecycleBinWindow() {
  const icons = useDesktopIconsStore((s) => s.icons);
  const trashedBuiltinIds = useDesktopIconsStore((s) => s.trashedBuiltinIds);
  const trashedCustom = useDesktopIconsStore((s) => s.trashedCustom);
  const restoreFromTrash = useDesktopIconsStore((s) => s.restoreFromTrash);

  const trashed = useMemo(
    () => listTrashedItems({ icons, trashedBuiltinIds, trashedCustom }),
    [icons, trashedBuiltinIds, trashedCustom]
  );
  const showAlert = useUiStore((s) => s.showAlert);

  const items = useMemo(
    () =>
      trashed.map((t) => ({
        id: t.id,
        kind: desktopIconKind(t.icon.icon),
        label: t.icon.label,
        detail: t.isBuiltin
          ? `Atalho padrão · restaurar em ${getIconLocationHint(t.icon)}`
          : `Atalho personalizado · ${getIconLocationHint(t.icon)}`,
        isBuiltin: t.isBuiltin,
      })),
    [trashed]
  );

  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const sel = items.find((i) => i.id === selected) ?? null;

  const handleRestore = () => {
    if (!selected) return;
    const label = items.find((i) => i.id === selected)?.label ?? "Item";
    const ok = restoreFromTrash(selected);
    if (ok) {
      showAlert(`${label} restaurado na Área de Trabalho (posição padrão).`);
      const next = useDesktopIconsStore.getState().getTrashedItems();
      setSelected(next[0]?.id ?? null);
    }
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col bg-black/15 md:flex-row">
      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-2 win-scrollbar md:p-3">
        {items.length === 0 ? (
          <p className="px-1 text-[12px] text-white/55 md:text-[13px]">
            A lixeira está vazia. Arraste um ícone da área de trabalho para cima da Lixeira para excluí-lo.
          </p>
        ) : (
          <div className="flex w-full flex-col gap-2">
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => setSelected(it.id)}
                className={clsx(
                  "flex w-full min-w-0 items-center gap-2 rounded-md border px-2 py-2 text-left text-white/90 transition-colors md:gap-3 md:px-3",
                  selected === it.id
                    ? "border-white/25 bg-white/10"
                    : "border-white/10 bg-black/25 hover:bg-white/5"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center md:h-10 md:w-10">
                  {AppIcon({ kind: it.kind, size: 24 })}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] md:text-[13px]">{it.label}</div>
                  <div className="truncate text-[11px] text-white/55 md:text-[12px]">Item excluído</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <div className="mt-4 border-t border-white/10 pt-3">
            <div className="mb-2 text-[11px] text-white/45">Sugestões do sistema</div>
            <div className="flex flex-col gap-2 opacity-80">
              {EASTER_EGGS.map((egg) => (
                <div
                  key={egg.id}
                  className="flex items-center gap-2 rounded-md border border-white/10 bg-black/20 px-2 py-2"
                >
                  <span className="flex h-8 w-8 items-center justify-center">
                    {AppIcon({ kind: egg.kind, size: 22 })}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[12px] text-white/75">{egg.label}</div>
                    <div className="text-[10px] text-white/45">{egg.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <aside className="shrink-0 border-t border-white/10 bg-black/25 p-2 md:w-52 md:border-l md:border-t-0 md:p-3 lg:w-60">
        <div className="text-[11px] text-white/70 md:text-[12px]">Detalhes</div>
        {sel ? (
          <>
            <div className="mt-1.5 rounded-md border border-white/10 bg-black/20 p-2 text-[12px] text-white/85 md:mt-2 md:p-3 md:text-[13px]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center md:h-8 md:w-8">
                  {AppIcon({ kind: sel.kind, size: 20 })}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-medium">{sel.label}</div>
                  <div className="truncate text-[11px] text-white/60">Lixeira</div>
                </div>
              </div>
              <div className="mt-2 text-[11px] leading-snug text-white/75 md:mt-3 md:text-[13px]">{sel.detail}</div>
            </div>
            <button
              type="button"
              onClick={handleRestore}
              className="mt-3 w-full rounded border border-[#0078d4]/50 bg-[#0078d4]/25 px-3 py-2 text-[12px] font-medium text-white/90 hover:bg-[#0078d4]/40"
            >
              Restaurar na Área de Trabalho
            </button>
          </>
        ) : (
          <div className="mt-1.5 text-[12px] text-white/70 md:mt-2">
            {items.length > 0 ? "Selecione um item para restaurar." : "Nenhum item da área de trabalho na lixeira."}
          </div>
        )}
      </aside>
    </div>
  );
}
