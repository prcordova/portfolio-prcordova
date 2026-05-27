/**
 * Descobre imagens em public/assets/images no build.
 * Suporta: avif, webp, png, jpg, jpeg, gif, svg, bmp (qualquer combinação de maiúsculas).
 */

/** Vite exige string literal no import.meta.glob */
const imageModules = import.meta.glob(
  "../../public/assets/images/*.{avif,webp,png,jpg,jpeg,gif,svg,bmp}",
  { eager: true }
);

export const SUPPORTED_IMAGE_EXTENSIONS = [
  "avif",
  "webp",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "svg",
  "bmp",
] as const;

const EXT_PRIORITY: Record<string, number> = {
  avif: 0,
  webp: 1,
  png: 2,
  jpg: 3,
  jpeg: 4,
  gif: 5,
  svg: 6,
  bmp: 7,
};

export type ImageAsset = {
  /** Nome do arquivo com extensão (ex: eldenring.png) */
  filename: string;
  /** Caminho público (ex: /assets/images/eldenring.png) */
  src: string;
  /** Nome sem extensão, minúsculo */
  basename: string;
  extension: string;
};

function parseFilename(path: string): ImageAsset | null {
  const filename = path.split("/").pop();
  if (!filename) return null;

  const match = filename.match(/^(.+)\.([a-zA-Z0-9]+)$/);
  if (!match) return null;

  const basename = match[1]!.toLowerCase();
  const extension = match[2]!.toLowerCase();

  if (!SUPPORTED_IMAGE_EXTENSIONS.includes(extension as (typeof SUPPORTED_IMAGE_EXTENSIONS)[number])) {
    return null;
  }

  return {
    filename,
    src: `/assets/images/${filename}`,
    basename,
    extension,
  };
}

function extRank(ext: string) {
  return EXT_PRIORITY[ext] ?? 99;
}

/** basename (sem ext) → melhor arquivo encontrado (prioridade de extensão) */
const byBasename = new Map<string, ImageAsset>();

/** filename completo → asset */
const byFilename = new Map<string, ImageAsset>();

const allAssets: ImageAsset[] = [];

for (const path of Object.keys(imageModules)) {
  const asset = parseFilename(path);
  if (!asset) continue;

  allAssets.push(asset);
  byFilename.set(asset.filename.toLowerCase(), asset);

  const prev = byBasename.get(asset.basename);
  if (!prev || extRank(asset.extension) < extRank(prev.extension)) {
    byBasename.set(asset.basename, asset);
  }
}

allAssets.sort((a, b) => a.filename.localeCompare(b.filename));

export { allAssets as IMAGE_ASSETS };

export function getAllImageAssets() {
  return allAssets;
}

/** Resolve por um ou mais nomes-base (sem extensão). Ex: ["residentevil1", "residentevil"] */
export function resolveImageByBasenames(basenames: string[]): ImageAsset | null {
  for (const key of basenames) {
    const asset = byBasename.get(key.toLowerCase());
    if (asset) return asset;
  }
  return null;
}

/** Resolve por caminho salvo (/assets/images/foo.png) ou só pelo nome do arquivo */
export function resolveImageSrc(srcOrFilename: string): ImageAsset | null {
  if (!srcOrFilename) return null;

  const normalized = srcOrFilename.replace(/\\/g, "/");
  const filename = normalized.includes("/")
    ? (normalized.split("/").pop() ?? normalized)
    : normalized;

  const byName = byFilename.get(filename.toLowerCase());
  if (byName) return byName;

  const base = filename.replace(/\.[^.]+$/, "").toLowerCase();
  return byBasename.get(base) ?? null;
}

export function isPublicImageSrc(src: string) {
  if (src === "/wallpaper.svg") return true;
  return resolveImageSrc(src) !== null;
}

export function formatBasenamesHint(basenames: string[]) {
  const names = basenames.join(", ");
  const exts = SUPPORTED_IMAGE_EXTENSIONS.join(", ");
  return `Nomes aceitos: ${names} · Formatos: ${exts}`;
}
