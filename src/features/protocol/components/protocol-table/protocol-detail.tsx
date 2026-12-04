"use client";

import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DetailSection } from "@/components/detail-drawer";
import { ProtocolDuplicateDialog } from "./protocol-duplicate-dialog";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createProtocol } from "@/lib/store/protocolsSlice";
import { shortId } from "@/lib/utils";
import { Protocol } from "@/services/protocol-service";
import { Tour } from "@/services/tour-service";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { toErrorMessage } from "@/lib/api-client";

export function tourLabelFor(protocol: Protocol, tour?: Tour): string {
  return tour
    ? `#${shortId(tour.id)} — ${tour.title}`
    : `#${shortId(protocol.tourId)}`;
}

export function protocolSections(
  protocol: Protocol,
  tour?: Tour,
): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "Tour", value: tourLabelFor(protocol, tour) },
        { label: "ID", value: protocol.id },
      ],
    },
  ];
}

function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "protocolo";
}

/** Funciones de color que html2canvas no sabe interpretar. */
const UNSAFE_CSS_RE = /oklch|oklab|[^a-z]lab\(|[^a-z]lch\(|color-mix|light-dark/i;

/** Quita del clon las declaraciones CSS que romperían la conversión a PDF. */
function sanitizeCloneForCanvas(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  const elements: HTMLElement[] = [root];
  let node: Node | null = walker.nextNode();
  while (node) {
    elements.push(node as HTMLElement);
    node = walker.nextNode();
  }
  elements.forEach((element) => {
    const style = element.getAttribute("style");
    if (!style || !UNSAFE_CSS_RE.test(style)) return;
    const kept = style
      .split(";")
      .map((part) => part.trim())
      .filter((part) => part && !UNSAFE_CSS_RE.test(part));
    if (kept.length > 0) {
      element.setAttribute("style", kept.join("; "));
    } else {
      element.removeAttribute("style");
    }
  });
}

type ProtocolDetailContentProps = {
  protocol: Protocol;
  tour?: Tour;
  tours: Tour[];
  canWrite: boolean;
  /** Se llama con el id de la copia tras duplicar (para abrirla). */
  onDuplicated: (id: string) => void;
};

/** Acciones (PDF, duplicar) + contenido del protocolo. */
export function ProtocolDetailContent({
  protocol,
  tour,
  tours,
  canWrite,
  onDuplicated,
}: ProtocolDetailContentProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.protocols.saveStatus);

  const [pdfBusy, setPdfBusy] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const cleanHtml = useMemo(
    () => (protocol.description ? sanitizeHtml(protocol.description) : ""),
    [protocol.description],
  );
  const tourLabel = tourLabelFor(protocol, tour);

  const handleDownloadPdf = async () => {
    if (!pdfRef.current || pdfBusy) return;
    setPdfBusy(true);
    const stage = document.createElement("div");
    stage.style.cssText =
      "position:fixed;left:-10000px;top:0;width:794px;background:#ffffff;";
    try {
      const { default: html2pdf } = await import("html2pdf.js");
      const clone = pdfRef.current.cloneNode(true) as HTMLElement;
      sanitizeCloneForCanvas(clone);
      stage.appendChild(clone);
      document.body.appendChild(stage);
      await html2pdf()
        .set({
          margin: [12, 12, 12, 12],
          filename: `${slugify(protocol.title)}.pdf`,
          image: { type: "jpeg", quality: 0.96 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["css", "legacy"] },
        })
        .from(clone)
        .save();
      toast.success("PDF descargado con éxito");
    } catch (err: unknown) {
      toast.error(toErrorMessage(err) || "No se pudo generar el PDF.");
    } finally {
      stage.remove();
      setPdfBusy(false);
    }
  };

  const handleConfirmDuplicate = async (tourId: string) => {
    try {
      const copy = await dispatch(
        createProtocol({
          tourId,
          title: `${protocol.title} (copia)`,
          description: protocol.description,
        }),
      ).unwrap();
      toast.success("Protocolo duplicado con éxito");
      setDuplicateOpen(false);
      onDuplicated(copy.id);
    } catch (err: unknown) {
      toast.error(toErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleDownloadPdf}
          disabled={pdfBusy}
        >
          <Download className="h-4 w-4" />
          {pdfBusy ? "Generando…" : "Descargar PDF"}
        </Button>
        {canWrite && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDuplicateOpen(true)}
          >
            <Copy className="h-4 w-4" /> Duplicar
          </Button>
        )}
      </div>

      <section
        aria-label="Contenido"
        className="rounded-2xl border border-border p-4"
      >
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Contenido
        </h3>
        {cleanHtml ? (
          <div
            className="rich-text-content text-sm text-foreground"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Este protocolo no tiene descripción.
          </p>
        )}
      </section>

      <div
        aria-hidden
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          width: "794px",
          backgroundColor: "#ffffff",
        }}
      >
        <div
          ref={pdfRef}
          style={{
            backgroundColor: "#ffffff",
            color: "#111111",
            fontFamily: "Arial, Helvetica, sans-serif",
            padding: "32px",
          }}
        >
          <div
            style={{
              borderBottom: "2px solid #111111",
              paddingBottom: "12px",
              marginBottom: "20px",
            }}
          >
            <div style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>
              {protocol.title}
            </div>
            <div style={{ fontSize: "12px", color: "#555555", marginTop: "4px" }}>
              {`Tour: ${tourLabel}`}
            </div>
          </div>
          {cleanHtml ? (
            <div
              className="rich-text-content"
              style={{ fontSize: "13px" }}
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          ) : (
            <p style={{ fontSize: "13px", color: "#555555" }}>
              Este protocolo no tiene descripción.
            </p>
          )}
        </div>
      </div>

      <ProtocolDuplicateDialog
        key={`drawer-${duplicateOpen}`}
        open={duplicateOpen}
        onOpenChange={setDuplicateOpen}
        protocol={protocol}
        tours={tours}
        saving={saveStatus === "loading"}
        onConfirm={handleConfirmDuplicate}
      />
    </div>
  );
}
