"use client";

import { useState } from "react";
import type { ImprecisionKind } from "@/lib/game/types";

const KIND_LABEL: Record<ImprecisionKind, string> = {
  evaluation: "la evaluación de similitud",
  transcription: "la transcripción automática",
};

const FlagIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5 shrink-0"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);

interface ReportImprecisionProps {
  roomId: string;
  submissionId: string;
  kind: ImprecisionKind;
  alreadyReported: boolean;
  onReported?: () => void;
}

export const ReportImprecision = ({
  roomId,
  submissionId,
  kind,
  alreadyReported,
  onReported,
}: ReportImprecisionProps) => {
  const [reportedHere, setReportedHere] = useState(false);
  const [open, setOpen] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reported = alreadyReported || reportedHere;

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/rooms/${roomId}/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          submissionId: Number(submissionId),
          kind,
          explanation,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(body.error ?? "No se pudo enviar el reporte");
      }
      setReportedHere(true);
      setOpen(false);
      setExplanation("");
      onReported?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo enviar el reporte",
      );
    } finally {
      setBusy(false);
    }
  };

  if (reported) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
        <FlagIcon filled />
        Imprecisión reportada en {KIND_LABEL[kind]}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600"
        onClick={() => setOpen(true)}
      >
        <FlagIcon />
        Reportar imprecisión en {KIND_LABEL[kind]}
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Reportar imprecisión en ${KIND_LABEL[kind]}`}
            className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-4 shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-sm font-medium text-zinc-800">
              Reportar imprecisión en {KIND_LABEL[kind]}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Se marcará como imprecisa para que pueda revisarse. Puedes añadir
              una explicación opcional.
            </p>
            <textarea
              className="mt-3 w-full rounded border border-zinc-300 p-2 text-sm"
              rows={3}
              placeholder="Explicación (opcional)"
              value={explanation}
              onChange={(event) => setExplanation(event.target.value)}
            />
            {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="rounded bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
                disabled={busy}
                onClick={() => void send()}
              >
                Enviar reporte
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
