import type { DesktopIconModel } from "./desktopIcons";
import { defaultWindowRect } from "./windowLayout";
import type { AppWindow } from "./types";

type OpenWindow = (type: AppWindow["type"], opts?: Partial<AppWindow>) => string;

export type HtmlBrowserBrand = "default" | "google";

export function openHtmlInBrowser(icon: DesktopIconModel, open: OpenWindow, brand: HtmlBrowserBrand) {
  const userFileId = icon.userFileId ?? icon.id;
  const title =
    brand === "google" ? `Google Chrome — ${icon.label}` : `${icon.label} — Navegador`;

  open("htmlPreview", {
    id: `browser-${userFileId}`,
    title,
    icon: "html",
    rect: defaultWindowRect("htmlPreview"),
    payload: { userFileId, browserBrand: brand, fileLabel: icon.label },
  });
}
