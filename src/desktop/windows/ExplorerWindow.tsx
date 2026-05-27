import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { ContextMenu, type ContextMenuState } from "../ContextMenu";
import { IMAGE_CONTEXT_MENU } from "../contextMenuItems";
import { getGridMetrics } from "../desktopConfig";
import type { DesktopShortcutDragPayload } from "../desktopShortcutDrag";
import { useVisibleDesktopIcons } from "../desktopIconsStore";
import { handleExplorerImageContextAction } from "../explorerImageContext";
import { finishExplorerShortcutDrag, startExplorerShortcutDrag } from "../explorerShortcutDrag";
import type { DesktopIconModel } from "../desktopIcons";
import { DOCUMENTOS_FOLDER_ID } from "../documentosFolder";
import { isHtmlFileLabel } from "../desktopHtmlFiles";
import { openDesktopIcon } from "../desktopIconActions";
import { resolveDesktopIcon } from "../desktopIconResolve";
import { useDesktopIconsStore } from "../desktopIconsStore";
import { getFolderChildren, getIconLocationHint, type DesktopIconsPersist } from "../desktopTrash";
import type { AppWindow } from "../types";
import type { ExplorerNavState, ExplorerQuickPath } from "../explorerNav";
import {
  parseExplorerInitialNav,
  parseExplorerPreviewImage,
  parseExplorerSelectedGameId,
  STEAM_FOLDER_SEGMENTS,
} from "../explorerNav";
import { usePersonalizeStore } from "../personalizeStore";
import { useUiStore } from "../uiStore";
import { useViewport } from "../useViewport";
import { DOCUMENTOS_FILES } from "../documentosFiles";
import type { MarkdownDocId } from "../markdownDocs";
import { EXPLORER_IMAGES } from "../explorerImages";
import {
  C_DRIVE_ROOT_ENTRIES,
  DISK_C_FREE_GB,
  DISK_C_TOTAL_GB,
  STEAM_GAMES,
  getDiskBreadcrumbs,
  findGame,
  gameImageHint,
  gameImageSrc,
  isSteamFolder,
  resolveGameImage,
} from "../explorerFileSystem";
import { useDesktopStore } from "../store";
import { AppIcon, type ExplorerItemIcon } from "../icons";

type ExplorerNav = ExplorerNavState;

type ExplorerItem = {
  id: string;
  icon: ExplorerItemIcon;
  label: string;
  hint?: string;
  imageSrc?: string;
  shortcutDrag?: DesktopShortcutDragPayload;
  onOpen: () => void;
};

const QUICK_LABELS: Record<ExplorerQuickPath, string> = {
  desktop: "Área de Trabalho",
  documentos: "Documentos",
  downloads: "Downloads",
  imagens: "Imagens",
};

const DEFAULT_EXPLORER_NAV: ExplorerNav = { mode: "quick", path: "documentos" };

type OpenWindow = (type: AppWindow["type"], opts?: Partial<AppWindow>) => string;

function desktopIconToExplorerItem(
  icon: DesktopIconModel,
  open: OpenWindow,
  goFolder: (folderId: string) => void
): ExplorerItem {
  let shortcutDrag: DesktopShortcutDragPayload | undefined;
  if (icon.steamGameId) {
    shortcutDrag = {
      type: "steamGame",
      gameId: icon.steamGameId,
      label: icon.label,
      imageSrc: icon.thumbnailSrc,
    };
  } else if (icon.imageFileSrc) {
    shortcutDrag = { type: "image", src: icon.imageFileSrc, label: icon.label };
  }

  const onOpen = () => {
    if (icon.isUserFolder || icon.isDocumentosFolder) {
      goFolder(icon.id);
      return;
    }
    openDesktopIcon(icon, open);
  };

  const itemIcon: ExplorerItemIcon =
    icon.icon === "game"
      ? "game"
      : isHtmlFileLabel(icon.label)
        ? "html"
        : icon.icon === "txt"
          ? "txt"
          : icon.icon === "folder" && (icon.windowType === "textFile" || icon.userFileId)
            ? "txt"
            : icon.icon;

  return {
    id: icon.id,
    icon: itemIcon,
    label: icon.label,
    hint: getIconLocationHint(icon),
    imageSrc: icon.thumbnailSrc,
    shortcutDrag,
    onOpen,
  };
}

function readWindowPayload(windowId: string) {
  return useDesktopStore.getState().windows.find((w) => w.id === windowId)?.payload;
}

export function ExplorerWindow({ windowId }: { windowId: string }) {
  const open = useDesktopStore((s) => s.open);
  const showAlert = useUiStore((s) => s.showAlert);
  const setShortcutDragHint = useUiStore((s) => s.setShortcutDragHint);
  const setWallpaper = usePersonalizeStore((s) => s.setWallpaper);
  const desktopIcons = useVisibleDesktopIcons();
  const { isMobile } = useViewport();
  const grid = getGridMetrics(isMobile);
  const explorerRef = useRef<HTMLDivElement>(null);
  const dragPayloadRef = useRef<DesktopShortcutDragPayload | null>(null);

  const [nav, setNav] = useState<ExplorerNav>(
    () => parseExplorerInitialNav(readWindowPayload(windowId)) ?? DEFAULT_EXPLORER_NAV
  );
  const [previewImage, setPreviewImage] = useState<string | null>(
    () => parseExplorerPreviewImage(readWindowPayload(windowId))
  );
  const [selectedGameId, setSelectedGameId] = useState<string | null>(() =>
    parseExplorerSelectedGameId(readWindowPayload(windowId))
  );
  const [imageMenu, setImageMenu] = useState<ContextMenuState>(null);

  /** Ao restaurar ou reabrir o atalho (ex.: Meus jogos), reaplica rota do payload. */
  useEffect(() => {
    const unsub = useDesktopStore.subscribe((state, prev) => {
      const win = state.windows.find((w) => w.id === windowId);
      const prevWin = prev.windows.find((w) => w.id === windowId);
      if (!win) return;

      const payloadChanged = win.payload !== prevWin?.payload;
      const unminimized = Boolean(prevWin?.minimized && !win.minimized);
      if (!payloadChanged && !unminimized) return;

      const nextNav = parseExplorerInitialNav(win.payload);
      if (nextNav) setNav(nextNav);
      setSelectedGameId(parseExplorerSelectedGameId(win.payload));
      setPreviewImage(parseExplorerPreviewImage(win.payload));
    });
    return unsub;
  }, [windowId]);

  const openImageContextMenu = (
    e: React.MouseEvent,
    imageSrc: string,
    actions: { onOpen?: () => void; onPreview?: () => void }
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setImageMenu({
      x: e.clientX,
      y: e.clientY,
      items: IMAGE_CONTEXT_MENU,
      onAction: (label) =>
        handleExplorerImageContextAction(label, {
          imageSrc,
          ...actions,
          setWallpaper,
          showAlert,
        }),
    });
  };

  const bindShortcutDrag = (payload: DesktopShortcutDragPayload) => ({
    draggable: true as const,
    onDragStart: (e: React.DragEvent) => {
      dragPayloadRef.current = payload;
      startExplorerShortcutDrag(e, payload, setShortcutDragHint);
    },
    onDragEnd: (e: React.DragEvent) => {
      const p = dragPayloadRef.current;
      dragPayloadRef.current = null;
      if (!p) return;
      finishExplorerShortcutDrag(e, p, explorerRef, grid, showAlert, setShortcutDragHint);
    },
  });

  const goDisk = (segments: string[]) => {
    setNav({ mode: "disk", segments });
    setPreviewImage(null);
    setSelectedGameId(null);
  };

  const goQuick = (path: ExplorerQuickPath) => {
    setNav({ mode: "quick", path });
    setPreviewImage(null);
    setSelectedGameId(null);
  };

  const goSteam = () => goDisk([...STEAM_FOLDER_SEGMENTS]);

  const goFolder = (folderId: string) => {
    setNav({ mode: "folder", folderId });
    setPreviewImage(null);
    setSelectedGameId(null);
  };

  const storeIcons = useDesktopIconsStore((s) => s.icons);
  const trashedBuiltinIds = useDesktopIconsStore((s) => s.trashedBuiltinIds);
  const trashedCustom = useDesktopIconsStore((s) => s.trashedCustom);
  const iconsPersist = useMemo(
    (): DesktopIconsPersist => ({ icons: storeIcons, trashedBuiltinIds, trashedCustom }),
    [storeIcons, trashedBuiltinIds, trashedCustom]
  );

  const folderItems: ExplorerItem[] = useMemo(() => {
    if (nav.mode !== "folder") return [];
    const children = getFolderChildren(iconsPersist, nav.folderId);
    return [...children]
      .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"))
      .map((icon) => desktopIconToExplorerItem(icon, open, goFolder));
  }, [nav, iconsPersist, open]);

  const folderTitle =
    nav.mode === "folder"
      ? resolveDesktopIcon(iconsPersist, nav.folderId)?.label ?? "Pasta"
      : "";

  const documentosItems: ExplorerItem[] = useMemo(
    () =>
      DOCUMENTOS_FILES.map((file) => ({
        id: file.id,
        icon: (file.kind === "pdf" ? "pdf" : "md") as ExplorerItemIcon,
        label: file.label,
        hint: file.hint,
        onOpen: () => {
          if (file.kind === "pdf") {
            open("pdf", { id: "resume", title: file.label, icon: "pdf" });
            return;
          }
          open("markdown", {
            id: "technologies-md",
            title: "Tecnologias.md",
            icon: "md",
            payload: { markdownDocId: "technologies" satisfies MarkdownDocId },
          });
        },
      })),
    [open]
  );

  const imageItems: ExplorerItem[] = EXPLORER_IMAGES.map((img) => ({
    id: img.id,
    icon: "folder" as const,
    label: img.name,
    hint: "Arquivo de imagem",
    imageSrc: img.src,
    shortcutDrag: { type: "image" as const, src: img.src, label: img.name },
    onOpen: () => setPreviewImage(img.src),
  }));

  const diskItems = useMemo((): ExplorerItem[] => {
    if (nav.mode !== "disk") return [];
    const { segments } = nav;

    if (isSteamFolder(segments)) {
      return STEAM_GAMES.map((g) => ({
        id: g.id,
        icon: "game" as const,
        label: g.name,
        hint: `Steam · ${g.sizeGb} GB instalados`,
        imageSrc: gameImageSrc(g) ?? undefined,
        shortcutDrag: {
          type: "steamGame" as const,
          gameId: g.id,
          label: g.name,
          imageSrc: gameImageSrc(g) ?? undefined,
        },
        onOpen: () => setSelectedGameId(g.id),
      }));
    }

    if (segments.length === 0) {
      return C_DRIVE_ROOT_ENTRIES.map((e) => ({
        id: e.id,
        icon: e.kind === "app" ? "app" : "folder",
        label: e.label,
        hint: e.hint,
        onOpen: () => {
          if (e.navigateTo) goDisk(e.navigateTo);
        },
      }));
    }

    return [];
  }, [nav]);

  const desktopItems: ExplorerItem[] = useMemo(
    () =>
      desktopIcons.map((icon) => ({
        id: icon.id,
        icon: icon.icon,
        label: icon.label,
        hint: icon.steamGameId ? "Atalho de jogo · Steam" : "Atalho",
        imageSrc: icon.thumbnailSrc,
        onOpen: () => openDesktopIcon(icon, open),
      })),
    [desktopIcons, open]
  );

  const quickItems =
    nav.mode === "quick" && nav.path === "desktop"
      ? desktopItems
      : nav.mode === "quick" && nav.path === "imagens"
        ? imageItems
        : nav.mode === "quick" && nav.path === "documentos"
          ? documentosItems
          : [];

  const diskCrumbs = useMemo(
    () => (nav.mode === "disk" ? getDiskBreadcrumbs(nav.segments) : []),
    [nav]
  );

  const steamListActive = nav.mode === "disk" && isSteamFolder(nav.segments);
  const selectedGame = selectedGameId ? findGame(selectedGameId) : null;
  const steamSidebarActive = steamListActive;
  const documentosSidebarActive =
    (nav.mode === "quick" && nav.path === "documentos") ||
    (nav.mode === "folder" && nav.folderId === DOCUMENTOS_FOLDER_ID);

  const sidebarDiscoActive = nav.mode === "disk" && !steamListActive;

  const selectedGameDrag =
    selectedGame && gameImageSrc(selectedGame)
      ? ({
          type: "steamGame" as const,
          gameId: selectedGame.id,
          label: selectedGame.name,
          imageSrc: gameImageSrc(selectedGame) ?? undefined,
        } satisfies DesktopShortcutDragPayload)
      : null;

  return (
    <div
      ref={explorerRef}
      className="flex h-full min-h-0 min-w-0 bg-black/20"
      {...(nav.mode === "folder"
        ? { "data-folder-window": true, "data-folder-id": nav.folderId }
        : {})}
    >
      <aside className="flex w-11 shrink-0 flex-col border-r border-white/10 bg-black/25 md:w-44 lg:w-48">
        <div className="hidden border-b border-white/10 px-3 py-2 text-[11px] text-white/70 md:block">
          Acesso rápido
        </div>
        <nav className="flex flex-1 flex-col py-1 md:py-0">
          <NavItem label="Área de Trabalho" short="⌂" active={nav.mode === "quick" && nav.path === "desktop"} onClick={() => goQuick("desktop")} />
          <NavItem label="Documentos" short="📁" active={documentosSidebarActive} onClick={() => goFolder(DOCUMENTOS_FOLDER_ID)} />
          <NavItem label="Downloads" short="⬇" active={nav.mode === "quick" && nav.path === "downloads"} onClick={() => goQuick("downloads")} />
          <NavItem label="Imagens" short="🖼" active={nav.mode === "quick" && nav.path === "imagens"} onClick={() => goQuick("imagens")} />
          <NavItem label="Meus jogos" short="🎮" active={steamSidebarActive} onClick={goSteam} />
        </nav>
        <div className="hidden border-t border-white/10 px-3 py-2 text-[11px] text-white/70 md:block">
          DESKTOP de Pedro Cordova
        </div>
        <NavItem
          label="Disco (C:)"
          short="💽"
          active={sidebarDiscoActive}
          className="border-t border-white/10 md:border-t-0"
          onClick={() => goDisk([])}
        />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col sm:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 flex-wrap items-center gap-1 border-b border-white/10 px-2 py-1.5 md:gap-2 md:px-3 md:py-2">
          {nav.mode === "disk" ? (
            <>
              <button type="button" onClick={() => goDisk([])} className="truncate text-[11px] text-white/70 hover:text-white md:text-[12px]">
                DESKTOP de Pedro Cordova
              </button>
              {diskCrumbs.map((crumb, i) => (
                <span key={`${crumb.label}-${i}`} className="flex min-w-0 items-center gap-1">
                  <span className="shrink-0 text-white/30">/</span>
                  {i < diskCrumbs.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => goDisk(crumb.segments)}
                      className="truncate text-[11px] text-white/70 hover:text-white md:text-[12px]"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="truncate text-[11px] text-white/85 md:text-[12px]">{crumb.label}</span>
                  )}
                </span>
              ))}
            </>
          ) : nav.mode === "quick" && nav.path === "imagens" ? (
            <>
              <button type="button" onClick={() => goDisk([])} className="truncate text-[11px] text-white/70 hover:text-white md:text-[12px]">
                DESKTOP de Pedro Cordova
              </button>
              <span className="shrink-0 text-white/30">/</span>
              <span className="truncate text-[11px] text-white/85 md:text-[12px]">Imagens</span>
            </>
          ) : nav.mode === "folder" ? (
            <>
              <button type="button" onClick={() => goQuick("desktop")} className="truncate text-[11px] text-white/70 hover:text-white md:text-[12px]">
                DESKTOP de Pedro Cordova
              </button>
              <span className="shrink-0 text-white/30">/</span>
              <span className="truncate text-[11px] text-white/85 md:text-[12px]">{folderTitle}</span>
            </>
          ) : (
            <span className="truncate text-[11px] text-white/85 md:text-[12px]">
              {nav.mode === "quick" ? QUICK_LABELS[nav.path] : "Documentos"}
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-2 win-scrollbar md:p-3">
          {nav.mode === "disk" && nav.segments.length === 0 ? <DiskStoragePanel /> : null}

          {nav.mode === "disk" ? (
            <div className="flex w-full flex-col gap-3">
              {diskItems.length === 0 ? (
                <p className="px-1 text-[12px] text-white/55 md:text-[13px]">Esta pasta está vazia.</p>
              ) : (
                diskItems.map((it) => (
                  <ExplorerFileRow
                    key={it.id}
                    item={it}
                    selected={steamListActive && selectedGameId === it.id}
                    bindShortcutDrag={bindShortcutDrag}
                    onImageContextMenu={openImageContextMenu}
                  />
                ))
              )}
            </div>
          ) : nav.mode === "folder" ? (
            <div className="flex w-full flex-col gap-2">
              {folderItems.length === 0 ? (
                <p className="px-1 text-[12px] text-white/55 md:text-[13px]">Esta pasta está vazia.</p>
              ) : (
                folderItems.map((it) => (
                  <ExplorerFileRow
                    key={it.id}
                    item={it}
                    bindShortcutDrag={bindShortcutDrag}
                    onImageContextMenu={openImageContextMenu}
                  />
                ))
              )}
            </div>
          ) : nav.mode === "quick" && nav.path === "downloads" ? (
            <p className="px-1 text-[12px] text-white/55 md:text-[13px]">Esta pasta está vazia.</p>
          ) : nav.mode === "quick" && nav.path === "imagens" ? (
            <ImagesGrid
              items={imageItems}
              previewImage={previewImage}
              onPreview={setPreviewImage}
              bindShortcutDrag={bindShortcutDrag}
              onImageContextMenu={openImageContextMenu}
            />
          ) : (
            <div className="flex w-full flex-col gap-2">
              {quickItems.length === 0 ? (
                <p className="px-1 text-[12px] text-white/55 md:text-[13px]">Esta pasta está vazia.</p>
              ) : (
                quickItems.map((it) => (
                  <ExplorerFileRow
                    key={it.id}
                    item={it}
                    bindShortcutDrag={bindShortcutDrag}
                    onImageContextMenu={openImageContextMenu}
                  />
                ))
              )}
              {nav.mode === "quick" && nav.path === "desktop" ? (
                <p className="px-1 pt-1 text-[11px] text-white/45">
                  Dica: arraste um jogo ou imagem para fora da janela do Explorador para criar um atalho na Área de
                  Trabalho.
                </p>
              ) : null}
            </div>
          )}
        </div>
        </div>

        {steamListActive && selectedGame ? (
          <SteamGamePreviewPane
            game={selectedGame}
            shortcutDrag={selectedGameDrag}
            bindShortcutDrag={bindShortcutDrag}
            onImageContextMenu={openImageContextMenu}
          />
        ) : null}
      </div>
      <ContextMenu menu={imageMenu} onClose={() => setImageMenu(null)} />
    </div>
  );
}

function DiskStoragePanel() {
  const used = DISK_C_TOTAL_GB - DISK_C_FREE_GB;
  const pct = Math.round((used / DISK_C_TOTAL_GB) * 100);

  return (
    <div className="mb-3 rounded-md border border-white/10 bg-black/30 p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center text-2xl">💽</span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium text-white/90">Disco Local (C:)</div>
          <div className="text-[12px] text-white/60">
            {DISK_C_FREE_GB} GB livres de {DISK_C_TOTAL_GB} GB
          </div>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-[#0078d4]" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/45">
        <span>{used} GB usados</span>
        <span>{pct}%</span>
      </div>
    </div>
  );
}

function SteamGamePreviewPane({
  game,
  shortcutDrag,
  bindShortcutDrag,
  onImageContextMenu,
}: {
  game: (typeof STEAM_GAMES)[number];
  shortcutDrag: DesktopShortcutDragPayload | null;
  bindShortcutDrag: (payload: DesktopShortcutDragPayload) => {
    draggable: true;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: (e: React.DragEvent) => void;
  };
  onImageContextMenu: (
    e: React.MouseEvent,
    imageSrc: string,
    actions: { onOpen?: () => void; onPreview?: () => void }
  ) => void;
}) {
  const asset = resolveGameImage(game);
  const src = asset?.src ?? null;
  const [failed, setFailed] = useState(!src);
  const dragProps = shortcutDrag ? bindShortcutDrag(shortcutDrag) : null;

  useEffect(() => {
    setFailed(!src);
  }, [game.id, src]);

  return (
    <aside className="flex max-h-[min(40vh,300px)] w-full shrink-0 flex-col border-t border-white/10 bg-black/30 sm:max-h-none sm:w-[min(42%,280px)] sm:min-w-[200px] sm:max-w-[320px] sm:border-l sm:border-t-0">
      <div className="border-b border-white/10 px-3 py-2 text-[11px] text-white/60">Visualização</div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2 win-scrollbar">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-black/40">
          {src && !failed ? (
            <img
              key={src}
              src={src}
              alt={game.name}
              className={clsx(
                "max-h-full max-w-full object-contain p-1",
                dragProps && "cursor-grab active:cursor-grabbing"
              )}
              onError={() => setFailed(true)}
              onContextMenu={(e) => onImageContextMenu(e, src, {})}
              {...(dragProps ?? {})}
            />
          ) : (
            <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 p-4 text-center">
              <span className="text-3xl">🎮</span>
              <p className="text-[12px] text-white/70">Capa não encontrada</p>
              <p className="text-[10px] leading-relaxed text-white/50">
                <code className="text-white/65">public/assets/images</code>
                <br />
                <span className="text-white/65">{gameImageHint(game)}</span>
              </p>
            </div>
          )}
        </div>
        <div className="shrink-0 space-y-1 border-t border-white/10 pt-2">
          <div className="line-clamp-2 text-[13px] font-semibold leading-snug text-white/90">{game.name}</div>
          <div className="text-[11px] text-white/55">Steam · {game.sizeGb} GB instalados</div>
          {asset ? (
            <div className="truncate text-[10px] text-white/45" title={asset.filename}>
              {asset.filename} ({asset.extension.toUpperCase()})
            </div>
          ) : (
            <div className="text-[10px] text-white/45">Capa: {gameImageHint(game)}</div>
          )}
          <p className="pt-1 text-[10px] leading-relaxed text-white/40">
            Arraste a capa para fora do Explorador para criar um atalho na Área de Trabalho.
          </p>
        </div>
      </div>
    </aside>
  );
}

function ImagesGrid({
  items,
  previewImage,
  onPreview,
  bindShortcutDrag,
  onImageContextMenu,
}: {
  items: ExplorerItem[];
  previewImage: string | null;
  onPreview: (src: string | null) => void;
  bindShortcutDrag: (payload: DesktopShortcutDragPayload) => {
    draggable: true;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: (e: React.DragEvent) => void;
  };
  onImageContextMenu: (
    e: React.MouseEvent,
    imageSrc: string,
    actions: { onOpen?: () => void; onPreview?: () => void }
  ) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="px-1 text-[12px] text-white/55 md:text-[13px]">
        Nenhuma imagem em <code className="text-white/70">public/assets/images</code>.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => {
          const dragProps = it.shortcutDrag && it.imageSrc ? bindShortcutDrag(it.shortcutDrag) : null;
          return (
          <button
            key={it.id}
            type="button"
            onClick={() => it.onOpen()}
            {...(dragProps ?? {})}
            onContextMenu={(e) => {
              if (!it.imageSrc) return;
              onImageContextMenu(e, it.imageSrc, { onOpen: it.onOpen, onPreview: () => onPreview(it.imageSrc!) });
            }}
            className={clsx(
              "flex flex-col overflow-hidden rounded-md border border-white/10 bg-black/25 text-left transition-colors hover:bg-white/5",
              previewImage === it.imageSrc && "border-[#3399ff]/60 ring-1 ring-[#3399ff]/40",
              dragProps && "cursor-grab active:cursor-grabbing"
            )}
          >
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-black/30 p-1">
              <img src={it.imageSrc} alt={it.label} className="max-h-full max-w-full object-contain pointer-events-none" loading="lazy" draggable={false} />
            </div>
            <div className="border-t border-white/10 px-2 py-1.5">
              <div className="truncate text-[11px] text-white/90 md:text-[12px]">{it.label}</div>
            </div>
          </button>
          );
        })}
      </div>
      {previewImage ? (
        <div className="rounded-md border border-white/10 bg-black/30 p-2">
          <div className="mb-2 text-[11px] text-white/60">Visualização</div>
          <img
            src={previewImage}
            alt="Pré-visualização"
            className="mx-auto max-h-[min(40vh,280px)] max-w-full cursor-grab object-contain active:cursor-grabbing"
            onContextMenu={(e) =>
              onImageContextMenu(e, previewImage, { onPreview: () => onPreview(previewImage) })
            }
            {...bindShortcutDrag({
              type: "image",
              src: previewImage,
              label: previewImage.split("/").pop() ?? "Imagem",
            })}
          />
        </div>
      ) : null}
    </div>
  );
}

function GameThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <span className="text-lg opacity-80">🎮</span>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

function ExplorerFileRow({
  item,
  selected,
  bindShortcutDrag,
  onImageContextMenu,
}: {
  item: ExplorerItem;
  selected?: boolean;
  bindShortcutDrag: (payload: DesktopShortcutDragPayload) => {
    draggable: true;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: (e: React.DragEvent) => void;
  };
  onImageContextMenu: (
    e: React.MouseEvent,
    imageSrc: string,
    actions: { onOpen?: () => void; onPreview?: () => void }
  ) => void;
}) {
  const iconKind: ExplorerItemIcon =
    item.icon === "pdf"
      ? "pdf"
      : item.icon === "md"
        ? "md"
        : item.icon === "txt"
          ? "txt"
          : item.icon === "html"
            ? "html"
            : item.icon === "app"
              ? "app"
              : item.icon === "game"
                ? "game"
                : "folder";
  const opensOnSingleClick =
    item.icon === "pdf" ||
    item.icon === "md" ||
    item.icon === "game" ||
    item.icon === "txt" ||
    item.icon === "html";
  const dragProps = item.shortcutDrag ? bindShortcutDrag(item.shortcutDrag) : null;

  return (
    <button
      type="button"
      {...(dragProps ?? {})}
      onClick={(e) => {
        e.stopPropagation();
        if (opensOnSingleClick || e.detail === 2) item.onOpen();
      }}
      onContextMenu={(e) => {
        if (!item.imageSrc) return;
        onImageContextMenu(e, item.imageSrc, { onOpen: item.onOpen });
      }}
      className={clsx(
        "flex w-full min-w-0 items-center gap-2 rounded-md border border-white/10 bg-black/25 px-2 py-2 text-left text-white/90 hover:bg-white/5 md:gap-3 md:px-3",
        selected && "border-[#3399ff]/60 bg-[#3399ff]/10 ring-1 ring-[#3399ff]/40",
        dragProps && "cursor-grab active:cursor-grabbing"
      )}
      title={
        item.icon === "pdf" || item.icon === "md" || item.icon === "txt" || item.icon === "html"
          ? "Clique para abrir"
          : item.shortcutDrag
            ? "Clique para ver · Arraste para fora da janela e solte na Área de Trabalho"
            : item.icon === "game"
              ? "Clique para abrir"
              : "Duplo clique para abrir"
      }
    >
      <span className="flex h-10 w-10 shrink-0 overflow-hidden rounded border border-white/10 bg-black/40 md:h-12 md:w-12">
        {item.imageSrc ? (
          <GameThumb src={item.imageSrc} alt={item.label} />
        ) : (
          <span className="flex h-full w-full items-center justify-center">{AppIcon({ kind: iconKind, size: 24 })}</span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] md:text-[13px]">{item.label}</div>
        <div className="truncate text-[11px] text-white/55 md:text-[12px]">{item.hint}</div>
      </div>
    </button>
  );
}

function NavItem({
  label,
  short,
  active,
  className,
  onClick,
}: {
  label: string;
  short: string;
  active?: boolean;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={clsx(
        "flex w-full items-center justify-center gap-2 px-1 py-2 text-white/85 hover:bg-white/10 md:justify-start md:px-3",
        active && "bg-white/10",
        className
      )}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-[14px] md:hidden">{short}</span>
      <span className="hidden h-2 w-2 shrink-0 rounded-full bg-white/35 md:block" />
      <span className="hidden truncate text-left text-[12px] md:block lg:text-[13px]">{label}</span>
    </button>
  );
}
