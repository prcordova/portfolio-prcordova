import { getAllImageAssets, type ImageAsset } from "./imageAssets";

export type ExplorerImage = ImageAsset & { id: string; name: string };

export const EXPLORER_IMAGES: ExplorerImage[] = getAllImageAssets().map((asset) => ({
  ...asset,
  id: asset.filename,
  name: asset.filename,
}));
