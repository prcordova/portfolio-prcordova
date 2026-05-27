import { useMemo, useState } from "react";
import { AppIcon } from "../icons";

type TrashItem = {
  id: string;
  kind: "folder" | "pdf";
  label: string;
  detail: string;
};

export function RecycleBinWindow() {
  const items = useMemo<TrashItem[]>(
    () => [
      {
        id: "techdebt",
        kind: "folder",
        label: "botar_fora_agora",
        detail: "Easter egg: algo que todo dev precisa jogar fora (tech debt).",
      },
      {
        id: "hotfix",
        kind: "pdf",
        label: "hotfix_sem_testes.pdf",
        detail: "Dica: não faça isso em produção.",
      },
    ],
    []
  );

  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const sel = items.find((i) => i.id === selected) ?? null;

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col bg-black/15 md:flex-row">
      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-2 win-scrollbar md:p-3">
        <div className="flex w-full flex-col gap-2">
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => setSelected(it.id)}
              className={[
                "flex w-full min-w-0 items-center gap-2 rounded-md border px-2 py-2 text-left text-white/90 transition-colors md:gap-3 md:px-3",
                selected === it.id
                  ? "border-white/25 bg-white/10"
                  : "border-white/10 bg-black/25 hover:bg-white/5",
              ].join(" ")}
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
      </div>

      <aside className="shrink-0 border-t border-white/10 bg-black/25 p-2 md:w-52 md:border-l md:border-t-0 md:p-3 lg:w-60">
        <div className="text-[11px] text-white/70 md:text-[12px]">Detalhes</div>
        {sel ? (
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
        ) : (
          <div className="mt-1.5 text-[12px] text-white/70 md:mt-2">Selecione um item.</div>
        )}
      </aside>
    </div>
  );
}
