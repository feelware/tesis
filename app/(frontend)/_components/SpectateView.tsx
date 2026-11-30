"use client";

import { useEffect, useState } from "react";
import { type NoteEvent } from "@/lib/music";
import type {
  GalleryMessage,
  GalleryStrand,
  GameSettings,
  ImprecisionKind,
  ImprecisionReportInfo,
  SpectateData,
} from "@/lib/game/types";
import {
  ACTIVITY_LABEL,
  GRID_BEATS,
  MelodyPanel,
  messageLabel,
  percent,
  playMelodyMidi,
  stopMelodyMidi,
} from "./melody-view";
import { ErrorBreakdown } from "./ErrorBreakdown";
import { ReportImprecision } from "./ReportImprecision";

interface SpectateViewProps {
  roomId: string;
  params: URLSearchParams;
  setParams: (updates: Record<string, string | null>) => void;
  onBack: () => void;
}

const POLL_INTERVAL_MS = 1200;

const COL_WIDTH = 150;
const ROW_HEIGHT = 92;
const NODE_PAD = 14;
const MIN_EDGE_WIDTH = 1;
const MAX_EDGE_WIDTH = 6;
const DEFAULT_EDGE_WIDTH = 2;

const hueFor = (strandIndex: number, total: number): number =>
  (strandIndex * 360) / Math.max(total, 1);

const Sparkline = ({ notes }: { notes: NoteEvent[] }) => {
  const width = COL_WIDTH - NODE_PAD * 2 - 12;
  const height = ROW_HEIGHT - NODE_PAD * 2 - 32;
  if (notes.length === 0) {
    return <svg width={width} height={height} />;
  }
  const pitches = notes.map((note) => note.midiPitch);
  const min = Math.min(...pitches);
  const max = Math.max(...pitches);
  const span = Math.max(max - min, 1);
  const step = notes.length > 1 ? width / (notes.length - 1) : 0;
  const points = notes
    .map(
      (note, index) =>
        `${notes.length > 1 ? index * step : width / 2},${height - ((note.midiPitch - min) / span) * (height - 4) - 2}`,
    )
    .join(" ");
  return (
    <svg width={width} height={height} aria-hidden>
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface GraphNode {
  strandIndex: number;
  message: GalleryMessage;
}

interface GeneralGraphProps {
  players: { userId: string; name: string }[];
  strands: GalleryStrand[];
  onSelectMelody: (strandIndex: number) => void;
  onSelectPlayer: (userId: string) => void;
}

const GeneralGraph = ({
  players,
  strands,
  onSelectMelody,
  onSelectPlayer,
}: GeneralGraphProps) => {
  let maxRound = 0;
  for (const strand of strands) {
    for (const message of strand.messages) {
      maxRound = Math.max(maxRound, message.roundNumber ?? 0);
    }
  }
  const columnCount = maxRound + 1;
  const grid: (GraphNode | null)[][] = players.map(() =>
    Array<GraphNode | null>(columnCount).fill(null),
  );
  const rowOf = (strandIndex: number, messageIndex: number): number =>
    messageIndex === 0
      ? strandIndex
      : players.findIndex(
          (player) =>
            player.userId ===
            strands[strandIndex].messages[messageIndex].authorUserId,
        );
  strands.forEach((strand, strandIndex) => {
    strand.messages.forEach((message, messageIndex) => {
      const row = rowOf(strandIndex, messageIndex);
      const column = message.roundNumber ?? 0;
      if (row >= 0 && row < players.length && column < columnCount) {
        grid[row][column] = { strandIndex, message };
      }
    });
  });

  const edges: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    hue: number;
    width: number;
  }[] = [];
  strands.forEach((strand, strandIndex) => {
    for (
      let messageIndex = 0;
      messageIndex < strand.messages.length - 1;
      messageIndex += 1
    ) {
      const row1 = rowOf(strandIndex, messageIndex);
      const row2 = rowOf(strandIndex, messageIndex + 1);
      const col1 = strand.messages[messageIndex].roundNumber ?? 0;
      const col2 = strand.messages[messageIndex + 1].roundNumber ?? 0;
      if (row1 < 0 || row2 < 0) continue;
      const overall = strand.messages[messageIndex + 1].evaluation?.overall;
      edges.push({
        x1: col1 * COL_WIDTH + COL_WIDTH / 2,
        y1: row1 * ROW_HEIGHT + ROW_HEIGHT / 2,
        x2: col2 * COL_WIDTH + COL_WIDTH / 2,
        y2: row2 * ROW_HEIGHT + ROW_HEIGHT / 2,
        hue: hueFor(strandIndex, strands.length),
        width:
          overall != null
            ? MIN_EDGE_WIDTH + overall * (MAX_EDGE_WIDTH - MIN_EDGE_WIDTH)
            : DEFAULT_EDGE_WIDTH,
      });
    }
  });

  return (
    <div className="flex overflow-x-auto">
      <div className="shrink-0">
        <div style={{ height: 32 }} />
        {players.map((player) => (
          <div
            key={player.userId}
            className="flex items-center pr-3"
            style={{ height: ROW_HEIGHT }}
          >
            <button
              className="font-medium text-indigo-700 text-sm text-right hover:underline"
              onClick={() => onSelectPlayer(player.userId)}
            >
              {player.name}
            </button>
          </div>
        ))}
      </div>
      <div className="relative shrink-0">
        <div
          className="flex text-zinc-500 text-xs"
          style={{ height: 32, width: columnCount * COL_WIDTH }}
        >
          {Array.from({ length: columnCount }, (_, column) => (
            <div
              key={column}
              className="flex justify-center items-center"
              style={{ width: COL_WIDTH }}
            >
              {column === 0 ? "Sistema" : `Ronda ${column}`}
            </div>
          ))}
        </div>
        <div
          className="relative"
          style={{
            width: columnCount * COL_WIDTH,
            height: players.length * ROW_HEIGHT,
          }}
        >
          <svg
            className="absolute inset-0"
            width={columnCount * COL_WIDTH}
            height={players.length * ROW_HEIGHT}
            aria-hidden
          >
            {edges.map((edge, index) => (
              <line
                key={index}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={`hsl(${edge.hue}, 65%, 55%)`}
                strokeWidth={edge.width}
                opacity={0.7}
              />
            ))}
          </svg>
          {grid.map((row, rowIndex) =>
            row.map((node, column) => {
              if (!node) return null;
              const hue = hueFor(node.strandIndex, strands.length);
              return (
                <button
                  key={`${rowIndex}-${column}`}
                  title={`${node.message.authorName} · ${messageLabel(node.message)}`}
                  className="absolute flex flex-col justify-center items-center shadow-sm hover:shadow border-2 rounded-lg text-xs"
                  style={{
                    left: column * COL_WIDTH + NODE_PAD,
                    top: rowIndex * ROW_HEIGHT + NODE_PAD,
                    width: COL_WIDTH - NODE_PAD * 2,
                    height: ROW_HEIGHT - NODE_PAD * 2,
                    borderColor: `hsl(${hue}, 65%, 55%)`,
                    backgroundColor: `hsl(${hue}, 70%, 93%)`,
                    color: `hsl(${hue}, 60%, 35%)`,
                  }}
                  onClick={() => onSelectMelody(node.strandIndex)}
                >
                  <Sparkline notes={node.message.notes} />
                  <span className="mt-0.5 text-[10px] text-zinc-500">
                    {node.message.isSystem
                      ? "original"
                      : `ronda ${node.message.roundNumber}`}
                  </span>
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
};

interface PlayerRoundRow {
  roundNumber: number;
  activity: GalleryMessage["activity"];
  receivedNotes: NoteEvent[];
  producedNotes: NoteEvent[];
  recordingUrl: string | null;
  evaluation: GalleryMessage["evaluation"];
  errorReport: GalleryMessage["errorReport"];
  submissionId: string;
  myReports: ImprecisionKind[];
}

const KIND_LABEL: Record<ImprecisionKind, string> = {
  evaluation: "Evaluación de similitud",
  transcription: "Transcripción automática",
};

const csvCell = (value: string): string => `"${value.replace(/"/g, '""')}"`;

const downloadReportsCsv = (reports: ImprecisionReportInfo[]): void => {
  const header = [
    "ronda",
    "jugador",
    "reportado_por",
    "tipo",
    "explicacion",
    "fecha",
  ];
  const rows = reports.map((report) => [
    String(report.roundNumber),
    report.playerName,
    report.authorName,
    KIND_LABEL[report.kind],
    report.explanation ?? "",
    report.createdAt,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "reportes-imprecisiones.csv";
  link.click();
  URL.revokeObjectURL(url);
};

export const SpectateView = ({
  roomId,
  params,
  setParams,
  onBack,
}: SpectateViewProps) => {
  const [data, setData] = useState<SpectateData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<ImprecisionReportInfo[]>([]);

  const view = params.get("view") ?? "general";
  const melodyIndex = Number(params.get("melody") ?? "0");
  const playerParam = params.get("player");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(`/api/rooms/${roomId}/spectate`, {
          credentials: "include",
        });
        const body = (await response
          .json()
          .catch(() => ({}))) as SpectateData & {
          error?: string;
        };
        if (!response.ok) {
          throw new Error(body.error ?? "No se pudo cargar la partida");
        }
        if (!cancelled) {
          setData(body);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error de conexión");
        }
      }
    };
    void load();
    const interval = setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
      stopMelodyMidi();
    };
  }, [roomId]);

  useEffect(() => {
    if (view !== "reports") return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(`/api/rooms/${roomId}/reports`, {
          credentials: "include",
        });
        const body = (await response.json().catch(() => ({}))) as {
          reports?: ImprecisionReportInfo[];
        };
        if (response.ok && body.reports && !cancelled) {
          setReports(body.reports);
        }
      } catch {
        // Sin conexión: la pestaña muestra el estado vacío y se reintentará al volver.
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [roomId, view]);

  if (error && !data) {
    return (
      <div className="space-y-4">
        <p className="text-red-600 text-sm">{error}</p>
        <button
          className="px-3 py-1 border border-zinc-300 rounded text-sm"
          onClick={onBack}
        >
          ← Volver
        </button>
      </div>
    );
  }
  if (!data) {
    return <p className="text-zinc-500 text-sm">Cargando partida…</p>;
  }

  const settings: GameSettings | null = data.room.settings;
  const tempoBpm = settings?.tempoBpm ?? 90;
  const gridBeats = GRID_BEATS[settings?.difficulty ?? "low"];
  const selectedMelody = Math.min(
    Math.max(Number.isFinite(melodyIndex) ? melodyIndex : 0, 0),
    Math.max(data.strands.length - 1, 0),
  );
  const selectedPlayer =
    data.players.find((player) => player.userId === playerParam) ??
    data.players[0];

  const playerRounds: PlayerRoundRow[] = [];
  for (const strand of data.strands) {
    for (let index = 1; index < strand.messages.length; index += 1) {
      const message = strand.messages[index];
      if (message.authorUserId !== selectedPlayer?.userId) continue;
      if (message.submissionId === null) continue;
      playerRounds.push({
        roundNumber: message.roundNumber ?? 0,
        activity: message.activity,
        receivedNotes: strand.messages[index - 1].notes,
        producedNotes: message.notes,
        recordingUrl: message.recordingUrl,
        evaluation: message.evaluation,
        errorReport: message.errorReport,
        submissionId: message.submissionId,
        myReports: message.myReports,
      });
    }
  }
  playerRounds.sort((a, b) => a.roundNumber - b.roundNumber);

  const statusLabel =
    data.room.status === "finished"
      ? "finalizada"
      : data.room.status === "in_progress"
        ? `en curso · ronda ${data.room.currentRound} de ${data.room.roundCount}`
        : "esperando";

  const tab = (id: string, label: string) => (
    <button
      className={`rounded px-3 py-1 text-sm ${view === id ? "bg-indigo-600 font-medium text-white" : "border border-zinc-300 hover:bg-zinc-50"}`}
      onClick={() => setParams({ view: id })}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="font-semibold text-2xl">
            Espectación ·{" "}
            <code className="bg-zinc-100 px-2 py-1 rounded">
              {data.room.code}
            </code>
          </h2>
          <p className="text-zinc-500 text-sm">Partida {statusLabel}</p>
        </div>
        <button
          className="hover:bg-zinc-50 px-3 py-1 border border-zinc-300 rounded text-sm"
          onClick={onBack}
        >
          ← Volver
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tab("general", "Vista general")}
        {tab("melody", "Detalle por melodía")}
        {tab("player", "Detalle por jugador")}
        {tab("reports", "Reportes de imprecisión")}
      </div>

      {view === "general" ? (
        data.strands.length === 0 ? (
          <p className="text-zinc-500 text-sm">
            La partida aún no ha generado melodías.
          </p>
        ) : (
          <GeneralGraph
            players={data.players}
            strands={data.strands}
            onSelectMelody={(index) =>
              setParams({ view: "melody", melody: String(index) })
            }
            onSelectPlayer={(userId) =>
              setParams({ view: "player", player: userId })
            }
          />
        )
      ) : null}

      {view === "melody" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {data.strands.map((_, index) => (
              <button
                key={index}
                className={`rounded px-3 py-1 text-sm ${index === selectedMelody ? "bg-indigo-600 font-medium text-white" : "border border-zinc-300 hover:bg-zinc-50"}`}
                onClick={() => setParams({ melody: String(index) })}
              >
                Melodía {index + 1}
              </button>
            ))}
          </div>
          {data.strands[selectedMelody]?.messages.map((message, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="pt-2 w-28 text-right shrink-0">
                <p
                  className={`text-sm ${message.isSystem ? "font-semibold text-indigo-600" : "font-medium text-zinc-800"}`}
                >
                  {message.authorName}
                </p>
                <p className="text-zinc-500 text-xs">{messageLabel(message)}</p>
                {message.evaluation ? (
                  <p className="text-zinc-500 text-xs">
                    General {percent(message.evaluation.overall)}
                  </p>
                ) : null}
              </div>
              <div className="flex-1 bg-white p-3 border border-zinc-200 rounded-lg">
                <MelodyPanel
                  notes={message.notes}
                  gridBeats={gridBeats}
                  recordingUrl={message.recordingUrl}
                  onPlay={() => playMelodyMidi(message.notes, tempoBpm)}
                  onStop={stopMelodyMidi}
                />
                {message.submissionId ? (
                  <div className="flex flex-wrap gap-4 mt-3">
                    <ReportImprecision
                      roomId={roomId}
                      submissionId={message.submissionId}
                      kind="evaluation"
                      alreadyReported={message.myReports.includes("evaluation")}
                    />
                    {message.recordingUrl ? (
                      <ReportImprecision
                        roomId={roomId}
                        submissionId={message.submissionId}
                        kind="transcription"
                        alreadyReported={message.myReports.includes(
                          "transcription",
                        )}
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {view === "player" && selectedPlayer ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {data.players.map((player) => (
              <button
                key={player.userId}
                className={`rounded px-3 py-1 text-sm ${player.userId === selectedPlayer.userId ? "bg-indigo-600 font-medium text-white" : "border border-zinc-300 hover:bg-zinc-50"}`}
                onClick={() => setParams({ player: player.userId })}
              >
                {player.name}
              </button>
            ))}
          </div>
          {playerRounds.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              {selectedPlayer.name} aún no ha completado rondas.
            </p>
          ) : (
            playerRounds.map((row) => (
              <div
                key={row.roundNumber}
                className="bg-white p-4 border border-zinc-200 rounded-lg"
              >
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <p className="font-medium text-sm">
                    Ronda {row.roundNumber} ·{" "}
                    {row.activity ? ACTIVITY_LABEL[row.activity] : ""}
                  </p>
                  {row.evaluation ? (
                    <p className="text-zinc-500 text-xs">
                      Alturas {percent(row.evaluation.pitch.f1)} · Ritmo{" "}
                      {percent(row.evaluation.rhythm.f1)} · General{" "}
                      {percent(row.evaluation.overall)}
                    </p>
                  ) : null}
                </div>
                <div className="gap-4 grid md:grid-cols-2 mt-3">
                  <div className="space-y-1">
                    <p className="text-zinc-500 text-xs">Recibió</p>
                    <MelodyPanel
                      notes={row.receivedNotes}
                      gridBeats={gridBeats}
                      onPlay={() => playMelodyMidi(row.receivedNotes, tempoBpm)}
                      onStop={stopMelodyMidi}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-zinc-500 text-xs">Produjo</p>
                    <MelodyPanel
                      notes={row.producedNotes}
                      gridBeats={gridBeats}
                      recordingUrl={row.recordingUrl}
                      onPlay={() => playMelodyMidi(row.producedNotes, tempoBpm)}
                      onStop={stopMelodyMidi}
                    />
                  </div>
                </div>
                <ErrorBreakdown report={row.errorReport} />
                <div className="flex flex-wrap gap-4 mt-3">
                  <ReportImprecision
                    roomId={roomId}
                    submissionId={row.submissionId}
                    kind="evaluation"
                    alreadyReported={row.myReports.includes("evaluation")}
                  />
                  {row.recordingUrl ? (
                    <ReportImprecision
                      roomId={roomId}
                      submissionId={row.submissionId}
                      kind="transcription"
                      alreadyReported={row.myReports.includes("transcription")}
                    />
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {view === "reports" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-600">
              {reports.length === 0
                ? "Ninguna imprecisión reportada en esta partida."
                : `${reports.length} ${reports.length === 1 ? "reporte" : "reportes"} de imprecisión.`}
            </p>
            {reports.length > 0 ? (
              <button
                className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50"
                onClick={() => downloadReportsCsv(reports)}
              >
                Descargar CSV
              </button>
            ) : null}
          </div>
          {reports.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-left text-xs text-zinc-500">
                    <th className="px-3 py-2">Ronda</th>
                    <th className="px-3 py-2">Jugador</th>
                    <th className="px-3 py-2">Reportado por</th>
                    <th className="px-3 py-2">Tipo</th>
                    <th className="px-3 py-2">Explicación</th>
                    <th className="px-3 py-2">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-zinc-100 last:border-0"
                    >
                      <td className="px-3 py-2">{report.roundNumber}</td>
                      <td className="px-3 py-2">{report.playerName}</td>
                      <td className="px-3 py-2">{report.authorName}</td>
                      <td className="px-3 py-2">{KIND_LABEL[report.kind]}</td>
                      <td className="px-3 py-2 text-zinc-600">
                        {report.explanation ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-zinc-500">
                        {new Date(report.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
