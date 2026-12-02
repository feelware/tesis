// Parámetros de inferencia del transcriptor DSP (estimación de altura YIN,
// detección de ataques por flujo espectral y segmentación de notas).
// Centralizados en un único módulo para que el ajuste sea reproducible y para
// que las pruebas verifiquen sus rangos (tesis §4.6.3, Tabla 14).

export interface DspParams {
  frameSize: number; // muestras por frame para YIN (>= 2 periodos de minFreq)
  hopSize: number; // salto entre frames
  yinThreshold: number; // umbral absoluto de YIN (voiced si d'(tau) < umbral)
  minFreq: number; // Hz · límite inferior de búsqueda (registro cantado)
  maxFreq: number; // Hz · límite superior de búsqueda
  onsetSensitivity: number; // nº de desviaciones estándar sobre la media del flujo espectral
  minOnsetGapMs: number; // separación mínima entre onsets
  minNoteLenMs: number; // duración mínima de una nota
  maxGapMs: number; // hueco máximo de frames sin voz admitido dentro de una nota
}

export const DSP_PARAMS: DspParams = {
  frameSize: 2048,
  hopSize: 512,
  yinThreshold: 0.25,
  minFreq: 75,
  maxFreq: 1500,
  onsetSensitivity: 1.2,
  minOnsetGapMs: 80,
  minNoteLenMs: 50,
  maxGapMs: 40,
};
