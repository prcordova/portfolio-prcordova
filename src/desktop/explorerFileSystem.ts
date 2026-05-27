/** Navegação simulada: Disco (C:) → Steam → jogos com capas em /assets/images */

import { STEAM_FOLDER_SEGMENTS } from "./explorerNav";
import { formatBasenamesHint, resolveImageByBasenames, type ImageAsset } from "./imageAssets";

export { STEAM_FOLDER_SEGMENTS, STEAM_EXPLORER_NAV } from "./explorerNav";

export type SteamGame = {
  id: string;
  name: string;
  /** Nomes-base aceitos (sem extensão). Qualquer ext suportada: png, jpg, avif… */
  imageBasenames: string[];
  sizeGb: number;
};

export const DISK_C_TOTAL_GB = 512;
export const DISK_C_FREE_GB = 447;

export const STEAM_GAMES: SteamGame[] = [
  { id: "darksouls", name: "Dark Souls", imageBasenames: ["darksouls"], sizeGb: 24 },
  { id: "grandtheftautovi", name: "Grand Theft Auto VI", imageBasenames: ["grandtheftautovi"], sizeGb: 110 },
  { id: "tombraider", name: "Tomb Raider", imageBasenames: ["tombraider"], sizeGb: 22 },
  { id: "eldenring", name: "Elden Ring", imageBasenames: ["eldenring"], sizeGb: 60 },
  {
    id: "residentevil",
    name: "Resident Evil",
    imageBasenames: ["residentevil1", "residentevil", "residentevil3"],
    sizeGb: 18,
  },
  { id: "thedriver", name: "The Driver", imageBasenames: ["thedriver"], sizeGb: 12 },
  { id: "fortnite", name: "Fortnite", imageBasenames: ["fortnite"], sizeGb: 45 },
  { id: "battlefieldv", name: "Battlefield V", imageBasenames: ["battlefieldv", "battlefield"], sizeGb: 55 },
  { id: "callofduty", name: "Call of Duty", imageBasenames: ["callofduty"], sizeGb: 85 },
  { id: "phasmophobia", name: "Phasmophobia", imageBasenames: ["phasmophobia"], sizeGb: 13 },
];

export type DiskEntry = {
  id: string;
  label: string;
  kind: "folder" | "app";
  hint: string;
  navigateTo?: string[];
};

export const C_DRIVE_ROOT_ENTRIES: DiskEntry[] = [
  { id: "pf", label: "Program Files", kind: "folder", hint: "Pasta de arquivos", navigateTo: ["Program Files"] },
  {
    id: "pfx86",
    label: "Program Files (x86)",
    kind: "folder",
    hint: "Pasta de arquivos",
    navigateTo: ["Program Files (x86)"],
  },
  { id: "steam", label: "Steam", kind: "app", hint: "Aplicativo", navigateTo: ["Program Files", "Steam"] },
  { id: "users", label: "Users", kind: "folder", hint: "Pasta de arquivos", navigateTo: ["Users"] },
  { id: "windows", label: "Windows", kind: "folder", hint: "Pasta do sistema", navigateTo: ["Windows"] },
  { id: "pagefile", label: "pagefile.sys", kind: "app", hint: "Arquivo de sistema", navigateTo: undefined },
];

export function resolveGameImage(game: SteamGame): ImageAsset | null {
  return resolveImageByBasenames(game.imageBasenames);
}

export function gameImageSrc(game: SteamGame): string | null {
  return resolveGameImage(game)?.src ?? null;
}

export function gameImageHint(game: SteamGame) {
  return formatBasenamesHint(game.imageBasenames);
}

export function findGame(id: string) {
  return STEAM_GAMES.find((g) => g.id === id);
}

export function isSteamFolder(segments: string[]) {
  return (
    segments.length >= 2 &&
    segments[0] === STEAM_FOLDER_SEGMENTS[0] &&
    segments[1] === STEAM_FOLDER_SEGMENTS[1]
  );
}

export function isGameFolder(segments: string[]) {
  return isSteamFolder(segments) && segments.length === 3;
}

export type DiskBreadcrumb = { label: string; segments: string[] };

export function getDiskBreadcrumbs(segments: string[]): DiskBreadcrumb[] {
  const crumbs: DiskBreadcrumb[] = [{ label: "Disco Local (C:)", segments: [] }];
  if (segments.length === 0) return crumbs;

  if (segments[0] === "Program Files") {
    crumbs.push({ label: "Program Files", segments: ["Program Files"] });
    if (segments[1] === "Steam") {
      crumbs.push({ label: "Steam", segments: ["Program Files", "Steam"] });
      if (segments[2]) {
        const game = findGame(segments[2]);
        crumbs.push({
          label: game?.name ?? segments[2],
          segments: ["Program Files", "Steam", segments[2]],
        });
      }
    }
  }

  return crumbs;
}
