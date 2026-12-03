// Diapositivas de la presentación preliminar de tesis (16:9).
// Reutiliza el código de figuras de docs/tesis/tesis.typ (DSRM, pipeline de
// transcripción y cadena de datos). Compilar desde la raíz del repo con:
//   typst compile --root docs docs/presentacion/slides.typ

#import "@preview/fletcher:0.5.7" as fletcher: diagram, node, edge

#set page(
  paper: "presentation-16-9",
  margin: (x: 1.8cm, y: 1.3cm),
  footer: context [#align(center, text(size: 11pt, fill: rgb("#666666"))[#counter(page).display()])],
)
#set text(size: 18pt)
#show heading.where(level: 1): it => block(below: 0.65em, text(size: 26pt, weight: "bold", it.body))
#set list(indent: 0.5em, marker: ([•], [◦], [◦]))

#let caja-c4(x, y, body, fill: rgb("#eef2ff")) = node((x, y), body, shape: fletcher.shapes.rect, fill: fill)
#let diam-c4(x, y, body, fill: rgb("#fff7ed")) = node((x, y), body, shape: fletcher.shapes.diamond, fill: fill)
#let caja-clase(x, y, nombre, campos) = caja-c4(x, y, grid(
  columns: 1,
  align: center,
  inset: (x: 4pt, y: 3pt),
  [#text(weight: "bold")[#nombre]],
  grid.hline(stroke: 0.4pt),
  align(left)[#stack(..campos.map(c => [#c]), spacing: 0.3em)],
))

// ---------- 1. Portada ----------
#align(center + horizon)[
  #text(size: 30pt, weight: "bold")[Videojuego en línea multijugador para el entrenamiento auditivo]
  #v(0.6em)
  #text(size: 20pt)[Generación melódica procedural, análisis de similitud melódica y transcripción automática de audio a MIDI]
  #v(1.6em)
  #text(size: 17pt)[Presentación preliminar de tesis #linebreak() Jesús Stevan Díaz Ingol #linebreak() Diciembre de 2026]
]
#pagebreak()

// ---------- 2. Problema ----------
= El problema

- El entrenamiento auditivo (dictado melódico y repentinización) exige práctica constante y resulta particularmente exigente: hay que percibir y retener a la vez alturas, ritmo y relaciones tonales.
- La evaluación tradicional es lenta: el estudiante transcribe en papel y espera días por la calificación, cuando ya es tarde para corregir errores.
- Las plataformas existentes trabajan habilidades aisladas, con gamificación superficial y sin mecánicas colaborativas reales.
- Pregunta: ¿cómo construir una solución con ejercicios generados automáticamente, evaluación inmediata y una mecánica multijugador genuina?
#pagebreak()

// ---------- 3. Objetivos ----------
= Objetivos

- *General:* desarrollar un videojuego en línea basado en generación melódica procedural, análisis de similitud melódica y transcripción automática de audio a MIDI, con intercambio encadenado de producciones musicales entre jugadores.
- OE1. Diseñar el algoritmo generador de estructuras melódicas simbólicas.
- OE2. Diseñar el algoritmo de análisis de similitud melódica.
- OE3. Diseñar el algoritmo de transcripción automática de audio a MIDI.
- OE4. Desarrollar el videojuego que integra las mecánicas de dictado y repentinización.
#pagebreak()

// ---------- 4. Metodología ----------
= Metodología: DSRM (Peffers et al., 2008)

#align(center)[
#set text(size: 11pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (3cm, 1.8cm),
  caja-c4(0, 0, [1. Identificación del #linebreak() problema y #linebreak() motivación]),
  caja-c4(1, 0, [2. Definición de #linebreak() objetivos para #linebreak() la solución]),
  caja-c4(2, 0, [3. Diseño y #linebreak() desarrollo]),
  caja-c4(2, 1, [4. Demostración]),
  caja-c4(1, 1, [5. Evaluación]),
  caja-c4(0, 1, [6. Comunicación]),
  edge((0,0), (1,0), "->"),
  edge((1,0), (2,0), "->"),
  edge((2,0), (2,1), "->"),
  edge((2,1), (1,1), "->"),
  edge((1,1), (0,1), "->"),
  edge((1,1), (2,0), "->", stroke: (dash: "dashed"), bend: -28deg, label: [iteración], label-pos: 0.45),
)
]
- Seis actividades, no una secuencia rígida: la iteración fue real (sustitución del transcriptor, acotación del rango de frecuencias, separación de tolerancias).
#pagebreak()

// ---------- 5. Estado del arte ----------
= Estado del arte (PRISMA 2020)

- Cuatro clusters: juegos y educación musical, generación de melodías, similitud y evaluación, transcripción automática.
- Cuatro fuentes académicas, ocho cadenas de búsqueda, ventana 2022–2027.
- Flujo: 5232 registros → 4759 únicos → 656 → 448 → *76 estudios incluidos* tras cuatro etapas de cribado (con lectura de textos completos).
- El hueco identificado: nadie integra evaluación nota a nota, retroalimentación formativa y mecánicas multijugador de intercambio de contenido para el entrenamiento auditivo.
#pagebreak()

// ---------- 6. Arquitectura ----------
= Arquitectura del sistema

- Next.js + Payload CMS sobre PostgreSQL; Docker Compose para el entorno local.
- El audio nunca sale del navegador: MediaRecorder → Web Audio → Web Worker (transcripción local).
- El servidor es la autoridad: estado de partida, reglas de juego y evaluación de cada respuesta contra el material realmente recibido.
- Módulos musicales separados de la interfaz: probados sin navegador ni base de datos (134 pruebas unitarias).
#pagebreak()

// ---------- 7. Generador ----------
= Generador procedural de melodías

- Determinista por semilla, con restricciones musicales explícitas: longitud, intervalo máximo, ambitus cantable, tonalidad, modulación y figuras rítmicas.
- Ejes de dificultad (Poćwiardowski et al., 2025): longitud, magnitud de intervalo y frecuencia de patrones; tesitura cantable de MusicAIR (Liao et al., 2025).
- Evaluación: 600 melodías (200 por nivel): 100 % de cumplimiento de restricciones, reproducibilidad exacta, menos de 1 ms de generación.
- La reforma derivada del estado del arte mejoró la variedad: repetición de notas del 35–41 % al 0–19.6 % y más cambios de dirección.
#pagebreak()

// ---------- 8. Evaluador ----------
= Evaluador de similitud melódica

- Emparejamiento bipartito máximo, uno a uno, por dimensión: alturas y ataques se evalúan por separado.
- $F_1$ por dimensión, con tolerancias configurables: ±0.5 semitono; 50 ms (dictado) y 150 ms (canto); equivalencia de octava en repentinización de dificultad baja.
- Localización del error: notas omitidas y adicionales con su posición, y desviación media y máxima de cada correspondencia.
- Verificado con 21 casos controlados: cada error degrada solo su dimensión.
#pagebreak()

// ---------- 9. Transcripción ----------
= Transcripción automática de audio a MIDI

#align(center)[
#set text(size: 10.5pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (1.2cm, 0.9cm),
  caja-c4(0, 0, [Micrófono]),
  caja-c4(2.0, 0, [MediaRecorder #linebreak() máx. 30 s]),
  caja-c4(4.0, 0, [Decodificación]),
  caja-c4(6.0, 0, [Remuestreo #linebreak() 22 050 Hz mono]),
  caja-c4(6.0, 1.4, [Recorte de #linebreak() silencio]),
  caja-c4(4.0, 1.4, [Web Worker #linebreak() tracker DSP]),
  caja-c4(2.0, 1.4, [YIN + onsets]),
  caja-c4(0, 1.4, [Normalización]),
  caja-c4(0, 2.8, [Notas transcritas]),
  caja-c4(2.0, 2.8, [Evaluador]),
  edge((0,0), (2.0,0), "->"),
  edge((2.0,0), (4.0,0), "->"),
  edge((4.0,0), (6.0,0), "->"),
  edge((6.0,0), (6.0,1.4), "->"),
  edge((6.0,1.4), (4.0,1.4), "->"),
  edge((4.0,1.4), (2.0,1.4), "->"),
  edge((2.0,1.4), (0,1.4), "->"),
  edge((0,1.4), (0,2.8), "->"),
  edge((0,2.8), (2.0,2.8), "->"),
)
]
- Tracker DSP propio (YIN + flujo espectral): rápido, auditable, sin modelo preentrenado; unos 2 s de audio en menos de 0.2 s.
- Banco sintético (25 casos): transcripción exacta con ruido moderado; fallo seguro (omisión, sin notas falsas) en condiciones extremas.
- Voz cantada real (12 interpretaciones): $F_1$ alturas 0.81, ritmo 0.63; 85 de 96 notas emparejadas.
#pagebreak()

// ---------- 10. Mecánica encadenada ----------
= Mecánica de intercambio encadenado

#align(center)[
#set text(size: 10pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (1.55cm, 1.0cm),
  caja-clase(0, 0, [Users], ("id", "email", "role")),
  caja-clase(3.2, 0, [GameRooms], ("id", "code", "host", "settings", "participants[]")),
  caja-clase(3.2, 3.8, [Submissions], ("room", "roundNumber", "player", "receivedMelody", "response", "evaluation", "sourceSubmission")),
  caja-clase(6.4, 3.8, [ImprecisionReports], ("room", "submission", "kind", "author", "explanation")),
  edge((0,0), (3.2,0), "->", label: [juega]),
  edge((3.2,0), (3.2,3.8), "->", label: [envíos #linebreak() por ronda]),
  edge((3.2,3.8), (6.4,3.8), "->", label: [imprecisión]),
)
]
- La ronda 1 reparte una melodía generada por jugador; desde la ronda 2, cada jugador recibe lo que produjo el anterior en la rotación.
- Nadie recibe su propia producción; cada envío conserva material recibido, autor, envío de origen y evaluación: la cadena se reconstruye completa.
#pagebreak()

// ---------- 11. Interfaz ----------
= Interfaz y retroalimentación

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  image("../tesis/capturas/06-repentinizacion.png", width: 100%),
  image("../tesis/capturas/08-galeria-resultados.png", width: 100%),
)
- Piano roll para dictado y lectura: aísla altura y ataque. Galería final con el viaje de cada melodía, grabaciones, desglose de errores y pistas de mejora.
#pagebreak()

// ---------- 12. Módulo docente ----------
= Módulo docente y reportes

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  image("../tesis/capturas/13-salon-estudiantes.png", width: 100%),
  image("../tesis/capturas/19-espectacion-reportes.png", width: 100%),
)
- Salones con invitaciones, métricas por estudiante, series temporales de progreso y espectación de partidas con detalle de errores.
- Panel de reportes de imprecisión (con exportación a CSV) para auditar evaluador y transcriptor durante el uso.
#pagebreak()

// ---------- 13. Resultados ----------
= Síntesis de resultados

#table(
  columns: (auto, 1fr, 1fr),
  inset: 8pt,
  align: left,
  [*Objetivo*], [*Evaluación*], [*Resultado*],
  [Generador], [600 melodías], [100 % de restricciones; reproducible; menos de 1 ms],
  [Evaluador], [21 casos controlados], [$F_1$ por dimensión; error localizado; tolerancias por perfil],
  [Transcripción], [25 casos sintéticos + 12 reales], [Exacto con ruido moderado; $F_1$ alturas 0.81 con voz real],
  [Videojuego], [134 unitarias + humos (60) + navegador], [Intercambio encadenado verificado de extremo a extremo],
)
- Estos resultados hablan del funcionamiento del artefacto: la efectividad pedagógica no se infiere de las pruebas técnicas.
#pagebreak()

// ---------- 14. Limitaciones y trabajo futuro ----------
= Limitaciones y trabajo futuro

- Sin validación pedagógica con estudiantes: se consideró la Especialidad de Música de la PUCP, pero el acceso al edificio y la demora en la comunicación aconsejaron dejarla fuera del alcance.
- Prototipo sin despliegue público; validación de voz con intérpretes no expertos; piano roll en lugar de pentagrama.
- *Trabajo futuro:* estudio cuasi-experimental con pretest, postest y grupo control (8 semanas, ≥30 por grupo, instrumentos de Chen y Li, 2025; Pesek et al., 2020a; Lingjie, 2025), con correlación entre puntuaciones automáticas y calificaciones humanas para validar el evaluador.
- Recomendaciones técnicas: más voces reales, medición de latencia del transporte, pentagrama y móvil.
#pagebreak()

// ---------- 15. Cierre ----------
#align(center + horizon)[
  #text(size: 30pt, weight: "bold")[Gracias]
  #v(0.8em)
  #text(size: 20pt)[Preguntas y observaciones]
]
