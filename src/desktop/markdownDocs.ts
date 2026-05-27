import technologiesMd from "../content/technologies.md?raw";

export type MarkdownDocId = "technologies";

export const MARKDOWN_DOCS: Record<
  MarkdownDocId,
  { title: string; filename: string; content: string }
> = {
  technologies: {
    title: "Tecnologias.md",
    filename: "Tecnologias.md",
    content: technologiesMd,
  },
};

export function getMarkdownDoc(id: string) {
  return MARKDOWN_DOCS[id as MarkdownDocId] ?? null;
}

export function parseMarkdownDocId(payload: Record<string, unknown> | undefined): MarkdownDocId | null {
  const id = payload?.markdownDocId;
  if (id === "technologies") return id;
  return null;
}
