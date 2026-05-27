import { useMemo } from "react";
import clsx from "clsx";

type Block =
  | { type: "h1" | "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "hr" }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

function inlineFormat(text: string) {
  const parts: (string | JSX.Element)[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const token = m[0];
    if (token.startsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-white/95">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`")) {
      parts.push(
        <code key={key++} className="rounded bg-white/10 px-1 py-0.5 font-mono text-[12px] text-[#9cdcfe]">
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const link = /\[([^\]]+)\]\(([^)]+)\)/.exec(token);
      if (link) {
        parts.push(
          <a
            key={key++}
            href={link[2]}
            target="_blank"
            rel="noreferrer"
            className="text-[#4fc3f7] underline hover:text-[#81d4fa]"
          >
            {link[1]}
          </a>
        );
      }
    }
    last = m.index + token.length;
  }

  if (last < text.length) parts.push(text.slice(last));
  return parts.length ? parts : [text];
}

function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    if (/^---+$/.test(line.trim())) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4) });
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3) });
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push({ type: "h1", text: line.slice(2) });
      i++;
      continue;
    }

    if (line.startsWith("> ")) {
      blocks.push({ type: "quote", text: line.slice(2) });
      i++;
      continue;
    }

    if (line.startsWith("|") && lines[i + 1]?.includes("---")) {
      const headers = line
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.startsWith("|")) {
        rows.push(
          lines[i]!
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean)
        );
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i]!.startsWith("- ")) {
        items.push(lines[i]!.slice(2));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    const para: string[] = [line];
    i++;
    while (i < lines.length && lines[i]!.trim() !== "" && !/^#{1,3} /.test(lines[i]!) && !lines[i]!.startsWith("- ") && !lines[i]!.startsWith("|") && !lines[i]!.startsWith(">")) {
      para.push(lines[i]!);
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }

  return blocks;
}

export function MarkdownPreview({ source, className }: { source: string; className?: string }) {
  const blocks = useMemo(() => parseMarkdown(source), [source]);

  return (
    <article className={clsx("max-w-none text-[13px] leading-relaxed text-white/85 md:text-[14px]", className)}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h1":
            return (
              <h1 key={idx} className="mb-4 mt-1 text-[22px] font-bold text-white md:text-[26px]">
                {inlineFormat(block.text)}
              </h1>
            );
          case "h2":
            return (
              <h2 key={idx} className="mb-3 mt-6 border-b border-white/10 pb-1 text-[17px] font-semibold text-white/95 md:text-[19px]">
                {inlineFormat(block.text)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={idx} className="mb-2 mt-4 text-[15px] font-semibold text-white/90">
                {inlineFormat(block.text)}
              </h3>
            );
          case "quote":
            return (
              <blockquote
                key={idx}
                className="my-3 border-l-4 border-[#0078d4] bg-[#0078d4]/10 px-3 py-2 text-white/75"
              >
                {inlineFormat(block.text)}
              </blockquote>
            );
          case "hr":
            return <hr key={idx} className="my-5 border-white/10" />;
          case "ul":
            return (
              <ul key={idx} className="my-2 list-disc space-y-1 pl-5">
                {block.items.map((item, j) => (
                  <li key={j}>{inlineFormat(item)}</li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={idx} className="my-3 overflow-x-auto rounded border border-white/10">
                <table className="w-full min-w-[280px] border-collapse text-left text-[12px] md:text-[13px]">
                  <thead className="bg-white/10">
                    <tr>
                      {block.headers.map((h, j) => (
                        <th key={j} className="px-3 py-2 font-semibold text-white/90">
                          {inlineFormat(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="border-t border-white/10 even:bg-white/[0.03]">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2 text-white/80">
                            {inlineFormat(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "p":
            return (
              <p key={idx} className="my-2 text-white/80">
                {inlineFormat(block.text)}
              </p>
            );
          default:
            return null;
        }
      })}
    </article>
  );
}
