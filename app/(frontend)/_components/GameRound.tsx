"use client";

import { useMemo, useState } from "react";
import { type Difficulty, type Melody, type NoteEvent } from "@/lib/music";
import type { GameSettings, RoundState } from "@/lib/game/types";
import { DictationExercise } from "./DictationExercise";
import { SightSingingExercise } from "./SightSingingExercise";

interface GameRoundProps {
  roomId: string;
  round: RoundState;
  settings: GameSettings | null;
  roundCount: number;
  isHost: boolean;
  onSubmitted: () => void;
}

const GRID_BEATS: Record<Difficulty, number> = {
  low: 1,
  medium: 0.5,
  high: 1 / 6,
};

const ACTIVITY_LABEL = {
  dictation: "Dictado",
  sight_singing: "Repentización",
} as const;

export const GameRound = ({
  roomId,
  round,
  settings,
  roundCount,
  isHost,
  onSubmitted,
}: GameRoundProps) => {
  const [phase, setPhase] = useState<"playing" | "submitting" | "submitted">(
    "playing",
  );
  const [sendError, setSendError] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  const melody: Melody | null = round.submission?.receivedMelody ?? null;

  const rollRange = useMemo(() => {
    if (!melody) return { minPitch: 55, maxPitch: 72, totalBeats: 8 };
    const pitches = melody.notes.map((note) => note.midiPitch);
    const lastNote = melody.notes[melody.notes.length - 1];
    return {
      minPitch: Math.max(36, Math.min(...pitches) - 2),
      maxPitch: Math.min(84, Math.max(...pitches) + 2),
      totalBeats: Math.ceil(lastNote.onsetBeats + lastNote.durationBeats) + 2,
    };
  }, [melody]);

  const gridBeats = GRID_BEATS[settings?.difficulty ?? "low"];

  const submit = async (
    response: NoteEvent[],
    recording: Blob | null = null,
  ) => {
    if (phase !== "playing") return;
    setPhase("submitting");
    setSendError(null);
    try {
      let recordingId: number | null = null;
      if (recording) {
        // La grabación se sube por separado; si falla, se envía igualmente la
        // transcripción y la galería muestra el MIDI.
        try {
          const form = new FormData();
          const extension = recording.type.includes("mp4") ? "mp4" : "webm";
          form.append("file", recording, `recording.${extension}`);
          form.append("alt", "Interpretación vocal");
          const upload = await fetch("/api/media", {
            method: "POST",
            credentials: "include",
            body: form,
          });
          if (upload.ok) {
            const body = (await upload.json()) as { doc?: { id?: number } };
            if (typeof body.doc?.id === "number") {
              recordingId = body.doc.id;
            }
          }
        } catch {
          recordingId = null;
        }
      }
      const result = await fetch(`/api/rooms/${roomId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ response, recordingId }),
      });
      const body = (await result.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!result.ok) {
        throw new Error(body.error ?? "No se pudo enviar la respuesta");
      }
      setPhase("submitted");
      onSubmitted();
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Error al enviar la respuesta",
      );
      setPhase("playing");
    }
  };

  const closeRound = async () => {
    if (closing) return;
    setClosing(true);
    setSendError(null);
    try {
      const result = await fetch(`/api/rooms/${roomId}/close-round`, {
        method: "POST",
        credentials: "include",
      });
      const body = (await result.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!result.ok) {
        throw new Error(body.error ?? "No se pudo cerrar la ronda");
      }
      onSubmitted();
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Error al cerrar la ronda",
      );
    } finally {
      setClosing(false);
    }
  };

  const header = (
    <header>
      <h2 className="font-semibold text-xl">
        Ronda {round.number}
        {roundCount > 0 ? ` de ${roundCount}` : ""} ·{" "}
        {ACTIVITY_LABEL[round.activity]}
      </h2>
    </header>
  );

  if (!melody || !round.submission) {
    return (
      <div className="space-y-4">
        {header}
        <p className="text-zinc-500 text-sm">Cargando el ejercicio…</p>
      </div>
    );
  }

  if (phase !== "playing" || round.submission.status === "done") {
    return (
      <div className="space-y-4">
        {header}
        {sendError ? (
          <p className="bg-red-50 p-3 border border-red-200 rounded text-red-600 text-sm">
            {sendError}
          </p>
        ) : null}
        <div className="bg-white p-6 border border-zinc-200 rounded-lg">
          <p className="text-zinc-700">
            {phase === "submitting"
              ? "Enviando tu respuesta…"
              : "Respuesta enviada. Esperando a que los demás jugadores terminen la ronda…"}
          </p>
          <ul className="space-y-2 mt-4">
            {round.players.map((player) => (
              <li
                key={player.userId}
                className="flex items-center gap-2 text-sm"
              >
                <span
                  className={`h-2 w-2 rounded-full ${player.done ? "bg-emerald-500" : "bg-zinc-300"}`}
                />
                <span>{player.name}</span>
              </li>
            ))}
          </ul>
          {isHost ? (
            <div className="space-y-2 mt-4">
              <button
                className="bg-amber-50 hover:bg-amber-100 disabled:opacity-50 px-3 py-1 border border-amber-300 rounded text-sm"
                disabled={closing}
                onClick={() => {
                  if (
                    window.confirm(
                      "¿Cerrar la ronda ahora? Los jugadores que no hayan enviado quedarán en ausencia.",
                    )
                  ) {
                    void closeRound();
                  }
                }}
              >
                Cerrar ronda ahora
              </button>
              <p className="text-zinc-500 text-xs">
                Los que no envíen quedarán en ausencia y su melodía pasará sin
                cambios al siguiente jugador.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {header}
      {sendError ? (
        <p className="bg-red-50 p-3 border border-red-200 rounded text-red-600 text-sm">
          {sendError}
        </p>
      ) : null}
      {round.activity === "dictation" ? (
        <DictationExercise
          melody={melody}
          gridBeats={gridBeats}
          minPitch={rollRange.minPitch}
          maxPitch={rollRange.maxPitch}
          totalBeats={rollRange.totalBeats}
          onComplete={(response) => void submit(response)}
        />
      ) : (
        <SightSingingExercise
          melody={melody}
          gridBeats={gridBeats}
          minPitch={rollRange.minPitch}
          maxPitch={rollRange.maxPitch}
          totalBeats={rollRange.totalBeats}
          onComplete={(response, recording) => void submit(response, recording)}
        />
      )}
    </div>
  );
};
