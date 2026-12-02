// Banco sintético de transcripción (25 casos: 5 melodías × 5 perfiles de ruido).
// Reproduce voces sintéticas con vibrato, ruido de micrófono y transitorios de
// respiración, y mide precisión y exhaustividad del tracker DSP bajo tres
// condiciones de control y un barrido de parámetros. Reproducible con
// `npm run tune:transcription`.

import { describe, expect, it } from "vitest";
import { trackMonophonic } from "./dsp-tracker";
import { DSP_PARAMS, type DspParams } from "./params";
import { normalizeTranscription, trimLeadingSilence } from "./normalize";
import type { NoteTime } from "./protocol";

const SR = 22050;
const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

type SynthNote = { midi: number; start: number; dur: number };
type NoiseProfile = {
  gain: number;
  noise: { white?: number; brown?: number; hum?: number; breath?: number };
};

const makeRng = (seedInit: number): (() => number) => {
  let seed = seedInit;
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
};

const gauss = (rng: () => number): number => {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
};

const renderVoice = (
  notes: SynthNote[],
  gain: number,
  rng: () => number,
): Float32Array => {
  const total = notes[notes.length - 1].start + notes[notes.length - 1].dur + 0.45;
  const audio = new Float32Array(Math.ceil(total * SR));
  const harmonics: Array<[number, number]> = [
    [1, 0.55],
    [2, 0.28],
    [3, 0.15],
    [4, 0.09],
    [5, 0.05],
  ];
  for (const note of notes) {
    const s = Math.floor(note.start * SR);
    const e = Math.min(audio.length, Math.floor((note.start + note.dur) * SR));
    const hz0 = midiToHz(note.midi);
    let phase = 0;
    const onsetDrift = (rng() - 0.5) * 30;
    for (let i = s; i < e; i += 1) {
      const t = (i - s) / SR;
      const attack = Math.min(1, t / 0.05);
      const release = Math.min(1, (e - i) / SR / 0.08);
      const vib = 18 * Math.sin(2 * Math.PI * 5.1 * t) * Math.min(1, t / 0.2);
      const jitter = 4 * gauss(rng);
      const hz = hz0 * 2 ** ((onsetDrift * Math.exp(-t / 0.08) + vib + jitter) / 1200);
      phase += (2 * Math.PI * hz) / SR;
      let v = 0;
      for (const [mult, g] of harmonics) v += g * Math.sin(mult * phase);
      audio[i] += gain * attack * release * v;
    }
  }
  return audio;
};

const addMicNoise = (
  audio: Float32Array,
  profile: NoiseProfile,
  rng: () => number,
): Float32Array => {
  const out = new Float32Array(audio.length);
  let brown = 0;
  for (let i = 0; i < audio.length; i += 1) {
    const t = i / SR;
    brown = (brown + 0.02 * gauss(rng)) / 1.02;
    let v = audio[i];
    if (profile.noise.white) v += profile.noise.white * gauss(rng);
    if (profile.noise.brown) v += profile.noise.brown * brown * 10;
    if (profile.noise.hum) {
      v += profile.noise.hum * Math.sin(2 * Math.PI * 50 * t);
      v += profile.noise.hum * 0.6 * Math.sin(2 * Math.PI * 100 * t);
      v += profile.noise.hum * 0.3 * Math.sin(2 * Math.PI * 150 * t);
    }
    out[i] = Math.max(-1, Math.min(1, v));
  }
  if (profile.noise.breath) {
    const bursts = 6;
    for (let k = 0; k < bursts; k += 1) {
      const start = Math.floor(
        (0.02 + (k * (audio.length / SR - 0.04)) / bursts) * SR,
      );
      const len = Math.floor(0.07 * SR);
      for (let i = 0; i < len && start + i < out.length; i += 1) {
        out[start + i] +=
          profile.noise.breath * Math.exp(-i / SR / 0.018) * gauss(rng);
      }
    }
  }
  return out;
};

const BEAT = 60 / 90;
const build = (specs: Array<{ midi: number; beats: number }>): SynthNote[] =>
  specs.map((n, i, arr) => ({
    midi: n.midi,
    start: 0.25 + arr.slice(0, i).reduce((s, x) => s + x.beats * BEAT, 0),
    dur: n.beats * BEAT * 0.92,
  }));

const melodies: Record<string, SynthNote[]> = {
  easy: build([
    { midi: 60, beats: 1 },
    { midi: 62, beats: 1 },
    { midi: 64, beats: 1 },
    { midi: 67, beats: 2 },
    { midi: 64, beats: 1 },
  ]),
  medium: build([
    { midi: 60, beats: 0.5 },
    { midi: 62, beats: 0.5 },
    { midi: 64, beats: 1 },
    { midi: 65, beats: 0.5 },
    { midi: 67, beats: 0.5 },
    { midi: 64, beats: 1 },
    { midi: 62, beats: 1 },
  ]),
  high: build([
    { midi: 72, beats: 0.5 },
    { midi: 74, beats: 0.5 },
    { midi: 76, beats: 1 },
    { midi: 75, beats: 0.5 },
    { midi: 77, beats: 0.5 },
    { midi: 79, beats: 1 },
    { midi: 76, beats: 1 },
  ]),
  longNotes: build([
    { midi: 57, beats: 2 },
    { midi: 60, beats: 2 },
    { midi: 62, beats: 2 },
  ]),
  octaveUp: build([
    { midi: 84, beats: 1 },
    { midi: 86, beats: 1 },
    { midi: 88, beats: 1 },
    { midi: 86, beats: 1 },
    { midi: 84, beats: 1 },
  ]),
};

const noiseProfiles: Record<string, NoiseProfile> = {
  clean: { gain: 0.3, noise: {} },
  "laptop-mic": { gain: 0.22, noise: { white: 0.012, brown: 0.012, hum: 0.004, breath: 0.12 } },
  "noisy-room": { gain: 0.2, noise: { white: 0.025, brown: 0.03, hum: 0.01, breath: 0.25 } },
  "very-noisy": { gain: 0.18, noise: { white: 0.05, brown: 0.05, hum: 0.02, breath: 0.4 } },
  "quiet-singer": { gain: 0.07, noise: { white: 0.02, brown: 0.02, hum: 0.008, breath: 0.1 } },
};

type TruthNote = { midiPitch: number; onsetSeconds: number };
type Case = { name: string; profile: string; truth: TruthNote[]; audio: Float32Array };

const TOLERANCE = { pitchSemitones: 0.5, onsetSeconds: 0.15 };

const matchNotes = (
  expected: TruthNote[],
  actual: Array<{ midiPitch: number; onsetSeconds: number }>,
): { matched: number; spurious: number } => {
  const used = new Set<number>();
  let matched = 0;
  for (const note of actual) {
    const idx = expected.findIndex(
      (t, i) =>
        !used.has(i) &&
        Math.abs(note.midiPitch - t.midiPitch) <= TOLERANCE.pitchSemitones &&
        Math.abs(note.onsetSeconds - t.onsetSeconds) <= TOLERANCE.onsetSeconds,
    );
    if (idx >= 0) {
      used.add(idx);
      matched += 1;
    }
  }
  return { matched, spurious: actual.length - matched };
};

const AMPLITUDE_RATIO = 0.2;

const evaluate = (
  cases: Case[],
  params: DspParams,
  amplitudeFilter: boolean,
): {
  expected: number;
  detected: number;
  matched: number;
  spurious: number;
  recall: number;
  precision: number;
} => {
  let expected = 0;
  let detected = 0;
  let matched = 0;
  for (const entry of cases) {
    const notes: NoteTime[] = trackMonophonic(entry.audio, SR, params);
    const filtered = amplitudeFilter
      ? notes.filter(
          (n) =>
            n.amplitude >=
            AMPLITUDE_RATIO * Math.max(...notes.map((m) => m.amplitude), 1e-9),
        )
      : notes;
    const normalized = normalizeTranscription(filtered);
    const result = matchNotes(entry.truth, normalized);
    expected += entry.truth.length;
    detected += normalized.length;
    matched += result.matched;
  }
  return {
    expected,
    detected,
    matched,
    spurious: detected - matched,
    recall: expected ? matched / expected : 1,
    precision: detected ? matched / detected : 1,
  };
};

const conditions: Array<{ name: string; params: DspParams; amplitudeFilter: boolean }> = [
  {
    name: "Rango amplio (25–4000 Hz)",
    params: { ...DSP_PARAMS, minFreq: 25, maxFreq: 4000 },
    amplitudeFilter: false,
  },
  {
    name: "Rango amplio + filtro por amplitud",
    params: { ...DSP_PARAMS, minFreq: 25, maxFreq: 4000 },
    amplitudeFilter: true,
  },
  {
    name: "Rango acotado 75–1500 Hz (adoptado)",
    params: { ...DSP_PARAMS },
    amplitudeFilter: false,
  },
];

const sweep: Array<{ label: string; params: DspParams }> = [
  { label: "yin 0.10", params: { ...DSP_PARAMS, yinThreshold: 0.1 } },
  { label: "yin 0.15", params: { ...DSP_PARAMS, yinThreshold: 0.15 } },
  { label: "yin 0.25 (adoptado)", params: { ...DSP_PARAMS } },
  { label: "onsets 2.0σ", params: { ...DSP_PARAMS, onsetSensitivity: 2 } },
  { label: "onsets 3.0σ", params: { ...DSP_PARAMS, onsetSensitivity: 3 } },
  { label: "nota mín. 100 ms", params: { ...DSP_PARAMS, minNoteLenMs: 100 } },
];

describe("banco sintético de transcripción (25 casos)", () => {
  it(
    "reporta precisión y exhaustividad por condición de control",
    () => {
      const rng = makeRng(99887766);
      const cases: Case[] = [];
      for (const [melodyName, truth] of Object.entries(melodies)) {
        for (const [profileName, profile] of Object.entries(noiseProfiles)) {
          const rawAudio = addMicNoise(renderVoice(truth, profile.gain, rng), profile, rng);
          const trimmed = trimLeadingSilence(rawAudio, SR);
          const offsetSeconds = (rawAudio.length - trimmed.length) / SR;
          cases.push({
            name: `${melodyName}/${profileName}`,
            profile: profileName,
            truth: truth.map((n) => ({
              midiPitch: n.midi,
              onsetSeconds: n.start - offsetSeconds,
            })),
            audio: trimmed,
          });
        }
      }

      const rows: string[] = [];
      rows.push(`Banca sintético de transcripción — ${cases.length} casos`);
      rows.push("");
      rows.push("=== Condiciones de control ===");
      rows.push("condición | detectadas | emparejadas | espurias | recall | precisión");
      for (const condition of conditions) {
        const started = performance.now();
        const r = evaluate(cases, condition.params, condition.amplitudeFilter);
        const elapsed = performance.now() - started;
        rows.push(
          `${condition.name} | ${r.detected} | ${r.matched} | ${r.spurious} | ` +
            `${r.recall.toFixed(3)} | ${r.precision.toFixed(3)} ` +
            `(${(elapsed / cases.length).toFixed(0)} ms/caso)`,
        );
      }

      rows.push("");
      rows.push("=== Barrido de parámetros (rango acotado 75–1500 Hz) ===");
      rows.push("config | detectadas | emparejadas | espurias | recall | precisión");
      for (const entry of sweep) {
        const r = evaluate(cases, entry.params, false);
        rows.push(
          `${entry.label} | ${r.detected} | ${r.matched} | ${r.spurious} | ` +
            `${r.recall.toFixed(3)} | ${r.precision.toFixed(3)}`,
        );
      }

      rows.push("");
      rows.push("=== Detalle por caso (parámetros adoptados) ===");
      rows.push("caso | verdad | detectadas | emparejadas | espurias");
      for (const entry of cases) {
        const notes = normalizeTranscription(trackMonophonic(entry.audio, SR, DSP_PARAMS));
        const result = matchNotes(entry.truth, notes);
        rows.push(
          `${entry.name} | ${entry.truth.length} | ${notes.length} | ` +
            `${result.matched} | ${result.spurious}`,
        );
      }
      console.log(rows.join("\n"));

      const cleanCases = cases.filter(
        (c) => c.profile === "clean" || c.profile === "laptop-mic",
      );
      const cleanResult = evaluate(cleanCases, DSP_PARAMS, false);
      expect(cleanResult.recall).toBeGreaterThanOrEqual(0.95);
      expect(cleanResult.precision).toBeGreaterThanOrEqual(0.95);
    },
    600000,
  );
});
