import type { NoteEvent } from "./types";

// Las rejillas usan fracciones de pulso (1/6 en dificultad alta), así que las
// comparaciones de ataque/duración se hacen con tolerancia.
const EPSILON = 1e-6;

export const noteCoversBeat = (note: NoteEvent, beat: number): boolean =>
  note.onsetBeats <= beat + EPSILON &&
  beat < note.onsetBeats + note.durationBeats - EPSILON;

const overlapsRange = (
  note: NoteEvent,
  onsetBeats: number,
  durationBeats: number,
): boolean =>
  note.onsetBeats < onsetBeats + durationBeats - EPSILON &&
  onsetBeats < note.onsetBeats + note.durationBeats - EPSILON;

const sortByOnset = (notes: NoteEvent[]): NoteEvent[] =>
  [...notes].sort((a, b) => a.onsetBeats - b.onsetBeats);

export const toggleNoteAt = (
  notes: NoteEvent[],
  midiPitch: number,
  onsetBeats: number,
  durationBeats: number,
): NoteEvent[] => {
  const covering = notes.find((note) => noteCoversBeat(note, onsetBeats));
  if (covering && covering.midiPitch === midiPitch) {
    return notes.filter((note) => note !== covering);
  }
  return placeNoteAt(notes, midiPitch, onsetBeats, durationBeats);
};

export const placeNoteAt = (
  notes: NoteEvent[],
  midiPitch: number,
  onsetBeats: number,
  durationBeats: number,
): NoteEvent[] =>
  sortByOnset([
    ...notes.filter((note) => !overlapsRange(note, onsetBeats, durationBeats)),
    { midiPitch, onsetBeats, durationBeats },
  ]);
