"use client";

import { useRef, useState } from "react";
import {
  placeNoteAt,
  toggleNoteAt,
  type Melody,
  type NoteEvent,
} from "@/lib/music";
import { playNotes, type PlaybackHandle } from "@/lib/audio/playback";
import { PianoRoll } from "./PianoRoll";

interface DictationExerciseProps {
  melody: Melody;
  gridBeats: number;
  minPitch: number;
  maxPitch: number;
  totalBeats: number;
  onComplete: (response: NoteEvent[]) => void;
}

export const DictationExercise = ({
  melody,
  gridBeats,
  minPitch,
  maxPitch,
  totalBeats,
  onComplete,
}: DictationExerciseProps) => {
  const [notes, setNotes] = useState<NoteEvent[]>([]);
  const playbackRef = useRef<PlaybackHandle | null>(null);

  const toggleNote = (midiPitch: number, onsetBeats: number) => {
    setNotes((current) => toggleNoteAt(current, midiPitch, onsetBeats, 1));
  };

  const placeNote = (
    midiPitch: number,
    onsetBeats: number,
    durationBeats: number,
  ) => {
    setNotes((current) =>
      placeNoteAt(current, midiPitch, onsetBeats, durationBeats),
    );
  };

  const submit = () => {
    onComplete(notes);
  };

  return (
    <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
      <p className="text-zinc-700">
        Escucha la melodía y transcríbela: haz clic sobre el piano roll para
        colocar cada nota en su altura y ataque, y arrastra hacia la derecha
        para extender su duración.
      </p>
      <div className="flex gap-3">
        <button
          className="rounded bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
          onClick={() => {
            playbackRef.current?.stop();
            playbackRef.current = playNotes(melody.notes, melody.tempoBpm);
          }}
        >
          Escuchar melodía
        </button>
        <button
          className="rounded border border-zinc-300 px-4 py-2 disabled:opacity-40"
          onClick={() => playbackRef.current?.stop()}
        >
          Detener
        </button>
        <button
          className="rounded border border-zinc-300 px-4 py-2 disabled:opacity-40"
          disabled={notes.length === 0}
          onClick={() => setNotes([])}
        >
          Borrar todo
        </button>
      </div>
      <PianoRoll
        notes={notes}
        minPitch={minPitch}
        maxPitch={maxPitch}
        totalBeats={totalBeats}
        gridBeats={gridBeats}
        editable
        onToggleNote={toggleNote}
        onPlaceNote={placeNote}
      />
      <button
        className="rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        disabled={notes.length === 0}
        onClick={submit}
      >
        Enviar respuesta ({notes.length} notas)
      </button>
    </div>
  );
};
