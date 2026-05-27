export type ContextMenuItem =
  | { type: "item"; label: string; disabled?: boolean }
  | { type: "separator" };

export const DESKTOP_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Visualizar" },
  { type: "item", label: "Ordenar por" },
  { type: "item", label: "Atualizar" },
  { type: "separator" },
  { type: "item", label: "Colar", disabled: true },
  { type: "item", label: "Colar atalho", disabled: true },
  { type: "item", label: "Desfazer Copiar", disabled: true },
  { type: "separator" },
  { type: "item", label: "Novo" },
  { type: "item", label: "Configurações de exibição" },
  { type: "separator" },
  { type: "item", label: "Personalizar" },
];

/** Menu de contexto para imagens (Steam, pasta Imagens, etc.). */
export const IMAGE_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Abrir" },
  { type: "item", label: "Visualizar" },
  { type: "separator" },
  { type: "item", label: "Definir como imagem de fundo da área de trabalho" },
  { type: "item", label: "Definir como imagem de fundo da tela de bloqueio" },
  { type: "item", label: "Definir como imagem de fundo da tela de apresentação (slides)" },
  { type: "separator" },
  { type: "item", label: "Recortar" },
  { type: "item", label: "Copiar" },
  { type: "item", label: "Definir como imagem de fundo" },
  { type: "separator" },
  { type: "item", label: "Propriedades" },
];

export const ICON_CONTEXT_MENU: ContextMenuItem[] = [
  { type: "item", label: "Abrir" },
  { type: "separator" },
  { type: "item", label: "Executar como administrador" },
  { type: "item", label: "Abrir local do arquivo" },
  { type: "separator" },
  { type: "item", label: "Recortar" },
  { type: "item", label: "Copiar" },
  { type: "item", label: "Criar atalho" },
  { type: "item", label: "Excluir" },
  { type: "item", label: "Renomear" },
  { type: "separator" },
  { type: "item", label: "Propriedades" },
];
