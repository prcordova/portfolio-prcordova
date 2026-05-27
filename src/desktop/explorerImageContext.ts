/** Ações do menu de contexto em imagens do Explorador. */

export function handleExplorerImageContextAction(
  label: string,
  ctx: {
    imageSrc: string;
    onOpen?: () => void;
    onPreview?: () => void;
    setWallpaper: (src: string) => void;
    showAlert: (message: string) => void;
  }
): boolean {
  if (label === "Abrir" || label === "Visualizar") {
    if (label === "Visualizar" && ctx.onPreview) {
      ctx.onPreview();
    } else {
      ctx.onOpen?.() ?? ctx.onPreview?.();
    }
    return true;
  }

  if (
    label === "Definir como imagem de fundo da área de trabalho" ||
    label === "Definir como imagem de fundo"
  ) {
    ctx.setWallpaper(ctx.imageSrc);
    ctx.showAlert("Imagem de fundo da área de trabalho atualizada.");
    return true;
  }

  return false;
}
