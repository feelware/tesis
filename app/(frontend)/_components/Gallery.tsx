"use client";

import { useEffect, useState } from "react";
import type {
  GalleryData,
  GameSettings,
  LeaderboardEntry,
  MyRoundRow,
} from "@/lib/game/types";
import { deriveGameHints } from "@/lib/game/insights";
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

interface GalleryProps {
  roomId: string;
  settings: GameSettings | null;
  leaderboard: LeaderboardEntry[];
  onNewGame: () => void;
}

export const Gallery = ({
  roomId,
  settings,
  leaderboard,
  onNewGame,
}: GalleryProps) => {
  const [data, setData] = useState<GalleryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(`/api/rooms/${roomId}/gallery`, {
          credentials: "include",
        });
        const body = (await response
          .json()
          .catch(() => ({}))) as GalleryData & {
          error?: string;
        };
        if (!response.ok) {
          throw new Error(body.error ?? "No se pudo cargar la galería");
        }
        if (!cancelled) {
          setData(body);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error de conexión");
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
      stopMelodyMidi();
    };
  }, [roomId, refreshKey]);

  useEffect(() => {
    stopMelodyMidi();
  }, [slide]);

  if (error) {
    return <p className="text-red-600 text-sm">{error}</p>;
  }
  if (!data) {
    return <p className="text-zinc-500 text-sm">Cargando galería…</p>;
  }

  const tempoBpm = settings?.tempoBpm ?? 90;
  const gridBeats = GRID_BEATS[settings?.difficulty ?? "low"];
  const refresh = () => setRefreshKey((key) => key + 1);
  const finalIndex = data.strands.length;
  const slideCount = finalIndex + 1;
  const isFinal = slide === finalIndex;
  const gameHints = deriveGameHints(
    data.myRounds.map((row) => ({
      pitch: row.evaluation?.pitch.f1 ?? 0,
      rhythm: row.evaluation?.rhythm.f1 ?? 0,
      report: row.errorReport,
    })),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="font-semibold text-2xl">
          {isFinal
            ? "Resultados de la partida"
            : `Melodía ${slide + 1} de ${finalIndex}`}
        </h2>
        <div className="flex items-center gap-2">
          <button
            className="hover:bg-zinc-50 disabled:opacity-40 px-3 py-1 border border-zinc-300 rounded text-sm"
            disabled={slide === 0}
            onClick={() => setSlide((value) => Math.max(0, value - 1))}
          >
            ← Anterior
          </button>
          <button
            className="hover:bg-zinc-50 disabled:opacity-40 px-3 py-1 border border-zinc-300 rounded text-sm"
            disabled={isFinal}
            onClick={() => setSlide((value) => Math.min(finalIndex, value + 1))}
          >
            Siguiente →
          </button>
          {!isFinal ? (
            <button
              className="bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded font-medium text-white text-sm"
              onClick={() => setSlide(finalIndex)}
            >
              Ver resultados
            </button>
          ) : null}
          <span className="text-zinc-500 text-sm">
            {isFinal ? "Resultados" : `${slide + 1} / ${slideCount}`}
          </span>
        </div>
      </div>

      {!isFinal ? (
        <div className="space-y-4">
          {data.strands[slide].messages.map((message, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="pt-2 w-28 text-right shrink-0">
                <p
                  className={`text-sm ${message.isSystem ? "font-semibold text-indigo-600" : "font-medium text-zinc-800"}`}
                >
                  {message.authorName}
                </p>
                <p className="text-zinc-500 text-xs">{messageLabel(message)}</p>
              </div>
              <div className="flex-1 bg-white p-3 border border-zinc-200 rounded-lg">
                <MelodyPanel
                  notes={message.notes}
                  gridBeats={gridBeats}
                  recordingUrl={message.recordingUrl}
                  onPlay={() => playMelodyMidi(message.notes, tempoBpm)}
                  onStop={stopMelodyMidi}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Clasificación</h3>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-zinc-300 border-b">
                  <th className="p-2">#</th>
                  <th className="p-2">Jugador</th>
                  <th className="p-2">Alturas</th>
                  <th className="p-2">Ritmo</th>
                  <th className="p-2">General</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr key={entry.userId} className="border-zinc-200 border-b">
                    <td className="p-2">{index + 1}</td>
                    <td className="p-2">
                      {entry.name}
                      {entry.rounds.length === 0 ? " (ausente)" : ""}
                    </td>
                    {entry.rounds.length === 0 ? (
                      <>
                        <td className="p-2 text-zinc-400">·</td>
                        <td className="p-2 text-zinc-400">·</td>
                        <td className="p-2 text-zinc-400">·</td>
                      </>
                    ) : (
                      <>
                        <td className="p-2">{percent(entry.pitch)}</td>
                        <td className="p-2">{percent(entry.rhythm)}</td>
                        <td className="p-2">{percent(entry.overall)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Tus participaciones</h3>
            {data.myRounds.map((row: MyRoundRow) => (
              <div
                key={row.roundNumber}
                className="bg-white p-4 border border-zinc-200 rounded-lg"
              >
                <p className="font-medium text-sm">
                  Ronda {row.roundNumber} · {ACTIVITY_LABEL[row.activity]}
                </p>
                <div className="gap-4 grid md:grid-cols-2 mt-3">
                  <div className="space-y-1">
                    <p className="text-zinc-500 text-xs">Recibiste</p>
                    <MelodyPanel
                      notes={row.receivedNotes}
                      gridBeats={gridBeats}
                      onPlay={() => playMelodyMidi(row.receivedNotes, tempoBpm)}
                      onStop={stopMelodyMidi}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-zinc-500 text-xs">Tu respuesta</p>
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
                    onReported={refresh}
                  />
                  {row.recordingUrl ? (
                    <ReportImprecision
                      roomId={roomId}
                      submissionId={row.submissionId}
                      kind="transcription"
                      alreadyReported={row.myReports.includes("transcription")}
                      onReported={refresh}
                    />
                  ) : null}
                </div>
              </div>
            ))}
            {gameHints.length > 0 ? (
              <div className="bg-indigo-50 p-4 border border-indigo-200 rounded-lg">
                <p className="font-medium text-indigo-900 text-sm">
                  Qué trabajar para tu próxima partida
                </p>
                <ul className="space-y-1 mt-2 pl-5 text-indigo-900 text-sm list-disc">
                  {gameHints.map((hint) => (
                    <li key={hint}>{hint}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <button
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded font-medium text-white"
            onClick={onNewGame}
          >
            Nueva partida
          </button>
        </div>
      )}
    </div>
  );
};
