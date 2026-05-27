/** Avisos exibidos em cascata ao clicar em "Avisos" na barra de tarefas. */

export const AVISOS_CASCADE_MESSAGES = [
  "URGENTE: Remova o arquivo .env da produção imediatamente!",
  "Secrets no build detectados — rotacione suas chaves agora.",
  "O pipeline está em pânico. Confira variáveis de ambiente.",
  ".env em prod não é feature: é incidente. Corrija antes do café esfriar.",
] as const;

export const AVISOS_CASCADE_DELAY_MS = 2400;
