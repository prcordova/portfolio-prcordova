import { useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { useElementWidth } from "../useElementWidth";

/** Worker na mesma versão do pdfjs usado pelo react-pdf (evita mismatch 4.8 vs 4.10). */
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const RESUME_URL = "/resume.pdf";

export function PdfWindow() {
  const fileUrl = useMemo(() => RESUME_URL, []);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { ref: scrollRef, width: pageWidth } = useElementWidth<HTMLDivElement>(32);

  const renderWidth = Math.max(240, Math.min(820, pageWidth));

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col bg-black/10">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 px-2 py-1.5 text-white/85 md:px-3 md:py-2">
        <div className="text-[11px] md:text-[12px]">Visualizador de PDF</div>
        <div className="flex items-center gap-2 text-[11px] text-white/75 md:text-[12px]">
          <button
            type="button"
            className="rounded px-2 py-1 hover:bg-white/10 disabled:opacity-40"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            ←
          </button>
          <span>
            {page} / {numPages || "—"}
          </span>
          <button
            type="button"
            className="rounded px-2 py-1 hover:bg-white/10 disabled:opacity-40"
            onClick={() => setPage((p) => (numPages ? Math.min(numPages, p + 1) : p + 1))}
            disabled={numPages ? page >= numPages : false}
          >
            →
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 min-w-0 flex-1 overflow-auto p-2 win-scrollbar md:p-3">
        <div className="mx-auto w-full max-w-full rounded-lg border border-white/10 bg-white/5 p-2 md:p-3">
          {loadError ? (
            <div className="p-4 text-[12px] text-white/80 md:p-6 md:text-[13px]">
              <p>Não consegui abrir o PDF.</p>
              <p className="mt-2 text-white/55">{loadError}</p>
              <p className="mt-2 text-white/55">
                Arquivo esperado: <code className="text-white/70">public/resume.pdf</code>
              </p>
            </div>
          ) : (
            <Document
              file={fileUrl}
              onLoadSuccess={(info) => {
                setLoadError(null);
                setNumPages(info.numPages);
                setPage((p) => Math.min(Math.max(1, p), info.numPages));
              }}
              onLoadError={(err) => {
                setLoadError(err?.message ?? "Erro ao carregar o documento.");
              }}
              loading={<div className="p-4 text-[12px] text-white/70 md:p-6 md:text-[13px]">Carregando PDF…</div>}
            >
              {numPages > 0 ? (
                <Page
                  pageNumber={page}
                  renderTextLayer
                  renderAnnotationLayer
                  className="mx-auto max-w-full overflow-hidden rounded-md bg-white"
                  width={renderWidth}
                />
              ) : null}
            </Document>
          )}
        </div>
      </div>
    </div>
  );
}
