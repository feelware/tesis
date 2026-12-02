import { describe, expect, it } from "vitest";
import { DSP_PARAMS } from "./params";

const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

describe("parámetros de inferencia del transcriptor", () => {
  it("mantiene el rango de frecuencias en orden creciente", () => {
    expect(DSP_PARAMS.minFreq).toBeLessThan(DSP_PARAMS.maxFreq);
  });

  it("conserva el registro grave cantado", () => {
    expect(DSP_PARAMS.minFreq).toBeLessThanOrEqual(midiToHz(45));
  });

  it("conserva el registro agudo cantado una octava arriba", () => {
    expect(DSP_PARAMS.maxFreq).toBeGreaterThanOrEqual(midiToHz(84));
  });

  it("descarta notas más cortas que un transitorio de consonante", () => {
    expect(DSP_PARAMS.minNoteLenMs).toBeGreaterThanOrEqual(30);
    expect(DSP_PARAMS.maxGapMs).toBeLessThan(DSP_PARAMS.minNoteLenMs);
  });
});
