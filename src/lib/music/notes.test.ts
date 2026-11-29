import { describe, expect, it } from "vitest";
import type { NoteEvent } from "./types";
import { noteCoversBeat, placeNoteAt, toggleNoteAt } from "./notes";

const note = (
  midiPitch: number,
  onsetBeats: number,
  durationBeats: number,
): NoteEvent => ({ midiPitch, onsetBeats, durationBeats });

describe("noteCoversBeat", () => {
  it("cubre el ataque y las celdas intermedias pero no el final", () => {
    const long = note(60, 0, 2);
    expect(noteCoversBeat(long, 0)).toBe(true);
    expect(noteCoversBeat(long, 1)).toBe(true);
    expect(noteCoversBeat(long, 2)).toBe(false);
    expect(noteCoversBeat(long, -1)).toBe(false);
  });

  it("tolera la representación decimal de la rejilla de corcheas", () => {
    const eighth = note(62, 0.5, 0.5);
    expect(noteCoversBeat(eighth, 0.5)).toBe(true);
    expect(noteCoversBeat(eighth, 1)).toBe(false);
  });
});

describe("toggleNoteAt", () => {
  it("coloca una nota nueva con la duración indicada", () => {
    expect(toggleNoteAt([], 60, 0, 1)).toEqual([note(60, 0, 1)]);
  });

  it("mantiene las notas ordenadas por ataque", () => {
    const placed = toggleNoteAt([note(62, 2, 1)], 60, 0, 1);
    expect(placed.map((item) => item.onsetBeats)).toEqual([0, 2]);
  });

  it("elimina la nota al repetir el clic sobre la misma celda", () => {
    const first = toggleNoteAt([], 60, 0, 1);
    expect(toggleNoteAt(first, 60, 0, 1)).toEqual([]);
  });

  it("elimina una nota larga al pulsar cualquier celda que cubra", () => {
    const long = toggleNoteAt([], 60, 0, 3);
    expect(toggleNoteAt(long, 60, 2, 1)).toEqual([]);
  });

  it("reemplaza la nota de otra altura que cubre esa celda", () => {
    const result = toggleNoteAt([note(62, 0, 2)], 60, 1, 1);
    expect(result).toEqual([note(60, 1, 1)]);
  });

  it("no deja dos notas en el mismo ataque", () => {
    const result = toggleNoteAt([note(62, 0, 1)], 60, 0, 1);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(note(60, 0, 1));
  });

  it("conserva las notas que no se solapan", () => {
    const result = toggleNoteAt(
      [note(62, 2, 1), note(64, 4, 1)],
      60,
      0,
      1,
    );
    expect(result).toEqual([note(60, 0, 1), note(62, 2, 1), note(64, 4, 1)]);
  });
});

describe("placeNoteAt", () => {
  it("extiende la nota por toda la duración arrastrada", () => {
    expect(placeNoteAt([], 60, 0, 4)).toEqual([note(60, 0, 4)]);
  });

  it("usa fracciones de pulso como las de la rejilla de semicorcheas", () => {
    expect(placeNoteAt([], 60, 0, 2 / 6)).toEqual([note(60, 0, 2 / 6)]);
  });

  it("reemplaza las notas que quedan dentro del rango arrastrado", () => {
    const result = placeNoteAt(
      [note(60, 0, 1), note(62, 1, 1), note(64, 2, 1)],
      60,
      0,
      2,
    );
    expect(result).toEqual([note(60, 0, 2), note(64, 2, 1)]);
  });

  it("elimina una nota que empieza antes y termina dentro del rango", () => {
    const result = placeNoteAt([note(62, 0, 2)], 60, 1, 2);
    expect(result).toEqual([note(60, 1, 2)]);
  });

  it("respeta una nota posterior que empieza justo al terminar el rango", () => {
    const result = placeNoteAt([note(62, 2, 1)], 60, 0, 2);
    expect(result).toEqual([note(60, 0, 2), note(62, 2, 1)]);
  });

  it("no modifica el arreglo original", () => {
    const original = [note(62, 2, 1)];
    placeNoteAt(original, 60, 0, 4);
    expect(original).toEqual([note(62, 2, 1)]);
  });
});
