import { DOCUMENTOS_NAV } from "./documentosFiles";
import { DEFAULT_USER_FILE_CONTENTS } from "./desktopHtmlFiles";
import { INITIAL_DESKTOP_ICONS } from "./desktopIcons";
import { useDesktopIconsStore } from "./desktopIconsStore";
import { DEFAULT_WALLPAPER, usePersonalizeStore } from "./personalizeStore";
import { useDesktopStore } from "./store";
import { useDesktopClipboardStore } from "./desktopClipboardStore";
import { useUiStore } from "./uiStore";

const PERSIST_KEYS = ["portfolio-desktop-icons", "portfolio-desktop-wallpaper"] as const;

/** Zera persistência e estado em memória (como “formatar o PC”). */
export async function formatPc(): Promise<boolean> {
  const confirmed = await useUiStore.getState().showFormatConfirm();
  if (!confirmed) return false;

  useUiStore.getState().resetTransientUi();
  useDesktopClipboardStore.getState().clear();

  useDesktopStore.setState({
    windows: [],
    focusedId: null,
  });

  await Promise.all([
    useDesktopIconsStore.persist.clearStorage(),
    usePersonalizeStore.persist.clearStorage(),
  ]);

  for (const key of PERSIST_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }

  useDesktopIconsStore.setState({
    icons: [...INITIAL_DESKTOP_ICONS],
    trashedBuiltinIds: [],
    trashedCustom: [],
    userFileContents: { ...DEFAULT_USER_FILE_CONTENTS },
  });

  usePersonalizeStore.setState({
    wallpaperSrc: DEFAULT_WALLPAPER,
  });

  await Promise.all([
    useDesktopIconsStore.persist.rehydrate(),
    usePersonalizeStore.persist.rehydrate(),
  ]);

  useDesktopStore.getState().open("explorer", {
    id: "explorer",
    title: "Explorador de Arquivos",
    payload: { initialNav: DOCUMENTOS_NAV },
  });

  return true;
}
