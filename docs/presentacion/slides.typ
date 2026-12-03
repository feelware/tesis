// Diapositivas de la presentación de tesis (IV - VI) (16:9).
// Una diapositiva por subtítulo del guion, con figuras, tablas y fórmulas
// reutilizadas de docs/tesis/tesis.typ. Compilar desde la raíz del repo:
//   typst compile --root docs docs/presentacion/slides.typ

#import "@preview/fletcher:0.5.7" as fletcher: diagram, node, edge

#set page(
  paper: "presentation-16-9",
  margin: (x: 1.6cm, y: 1.1cm),
  footer: context [#align(center, text(size: 11pt, fill: rgb("#666666"))[#counter(page).display()])],
)
#set text(size: 17pt)
#show heading.where(level: 1): it => block(below: 0.5em, text(size: 24pt, weight: "bold", it.body))
#show heading.where(level: 2): it => block(above: 0.4em, below: 0.4em, text(size: 15pt, weight: "bold", fill: rgb("#374151"), it.body))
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
#let mini-table(columns, header, rows) = block(width: 100%)[
  #set text(size: 13pt)
  #table(
    columns: columns,
    inset: 6pt,
    align: left,
    ..header.map(h => [*#h*]),
    ..rows.flatten(),
  )
]

// ---------- Portada ----------
#align(center + horizon)[
  #text(size: 28pt, weight: "bold")[Desarrollo de la propuesta, resultados y conclusiones]
  #v(0.5em)
  #text(size: 18pt)[Videojuego en línea multijugador para el entrenamiento auditivo #linebreak() Generación melódica procedural, análisis de similitud melódica y transcripción automática de audio a MIDI]
  #v(1.4em)
  #text(size: 16pt)[Presentación de tesis (IV - VI) #linebreak() Jesús Stevan Díaz Ingol #linebreak() Diciembre de 2026]
]
#pagebreak()

// ---------- 4.1 ----------
= 4.1. Enfoque de desarrollo y alcance

- Videojuego en línea multijugador de entrenamiento auditivo con dictado melódico y repentinización.
- Metodología de ciencias del diseño (Peffers et al.), organizada por incrementos verificados.
- Iteración entre evaluación y diseño, por ejemplo la sustitución del transcriptor.

#align(center)[
#set text(size: 10pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (2.6cm, 1.4cm),
  caja-c4(0, 0, [1. Identificación #linebreak() del problema]),
  caja-c4(1, 0, [2. Objetivos #linebreak() de la solución]),
  caja-c4(2, 0, [3. Diseño y #linebreak() desarrollo]),
  caja-c4(2, 1, [4. Demostración]),
  caja-c4(1, 1, [5. Evaluación]),
  caja-c4(0, 1, [6. Comunicación]),
  edge((0,0), (1,0), "->"),
  edge((1,0), (2,0), "->"),
  edge((2,0), (2,1), "->"),
  edge((2,1), (1,1), "->"),
  edge((1,1), (0,1), "->"),
  edge((1,1), (2,0), "->", stroke: (dash: "dashed"), bend: -10deg, label: [iteración], label-pos: 0.45),
)
]
#pagebreak()

// ---------- 4.2 ----------
= 4.2. Arquitectura del sistema

#grid(
  columns: (1fr, 1.25fr),
  gutter: 12pt,
  [
    - Next.js + Payload CMS sobre PostgreSQL.
    - Audio capturado, decodificado y transcrito dentro del navegador, en un Web Worker.
    - La inferencia no carga al servidor ni envía audio a terceros.
    - La grabación se sube a `Media` para reproducirse en galería y espectación.
    - El servidor es la autoridad del estado de la partida y de la evaluación.
  ],
  align(center)[
  #set text(size: 9.5pt)
  #diagram(
    node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
    spacing: (1.4cm, 0.75cm),
    caja-c4(0, 0, [Interfaz web #linebreak() Next.js]),
    caja-c4(0, 1.0, [Piano roll]),
    caja-c4(0, 2.0, [Reproducción #linebreak() y grabación]),
    caja-c4(0, 3.0, [Web Worker #linebreak() transcripción]),
    caja-c4(2.8, 1.0, [Dominio musical #linebreak() Tonal], fill: rgb("#f0fdf4")),
    caja-c4(2.8, 2.6, [Transcripción #linebreak() tracker DSP], fill: rgb("#f0fdf4")),
    caja-c4(5.6, 0, [API de Payload]),
    caja-c4(5.6, 1.2, [PostgreSQL]),
    caja-c4(5.6, 2.4, [Almacenamiento #linebreak() de audio]),
    edge((0,0), (2.8,1.0), "->", label: [invoca]),
    edge((0,1.0), (2.8,1.0), "->"),
    edge((0,2.0), (2.8,1.0), "->"),
    edge((0,0), (5.6,0), "->", label: [consulta]),
    edge((0,3.0), (2.8,2.6), "->", label: [transcribe]),
    edge((2.8,2.6), (2.8,1.0), "->", label: [notas]),
    edge((5.6,0), (5.6,1.2), "->"),
    edge((5.6,0), (5.6,2.4), "->"),
  )
  ],
)
#pagebreak()

// ---------- 4.3 ----------
= 4.3. Modelo de dominio musical

- Estructuras propias independientes del formato MIDI.
- La nota almacena altura, ataque y duración en pulsos musicales.
- La melodía añade tempo, compás, tonalidad, modulaciones y semilla.
- Validación de invariantes y reconstrucción de la melodía desde su semilla.

#align(center)[
#set text(size: 10pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (1.4cm, 0.9cm),
  caja-clase(0, 1.8, [Melody], ("id", "tempoBpm", "timeSignature", "key", "scale", "modulations", "difficulty", "generatorVersion", "seed")),
  caja-clase(2.8, 0.4, [NoteEvent], ("midiPitch", "onsetBeats", "durationBeats")),
  caja-clase(2.8, 3.4, [Modulation], ("atNoteIndex", "key", "scale")),
  caja-clase(5.6, 0.4, [EvaluatedNote], ("midiPitch", "onsetSeconds", "durationSeconds")),
  caja-clase(5.6, 3.4, [EvaluationResult], ("pitch", "rhythm", "overall")),
  edge((0,1.8), (2.8,0.4), "->", label: [1..\*]),
  edge((0,1.8), (2.8,3.4), "->", label: [0..\*]),
  edge((2.8,0.4), (5.6,0.4), "->", label: [convierte]),
  edge((2.8,0.4), (5.6,3.4), "->", label: [evalúa], bend: 20deg),
)
]
#pagebreak()

// ---------- 4.4 ----------
= 4.4. Generador procedural de melodías

#grid(
  columns: (1.2fr, 1fr),
  gutter: 12pt,
  align(center)[
  #set text(size: 9pt)
  #diagram(
    node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
    spacing: (1.05cm, 0.75cm),
    caja-c4(0, 0, [Semilla y #linebreak() dificultad]),
    caja-c4(0, 1.1, [Hash y PRNG]),
    caja-c4(0, 2.2, [Tonalidad #linebreak() y escala]),
    caja-c4(0, 3.3, [Plan de #linebreak() modulación]),
    caja-c4(0, 4.4, [Segmentos #linebreak() por escala]),
    caja-c4(3.2, 4.4, [Selección #linebreak() de alturas]),
    caja-c4(3.2, 3.3, [Generación #linebreak() rítmica]),
    caja-c4(3.2, 2.2, [Construcción #linebreak() de notas]),
    diam-c4(3.2, 1.1, [Validación]),
    caja-c4(3.2, 0, [Melodía], fill: rgb("#f0fdf4")),
    edge((0,0), (0,1.1), "->"),
    edge((0,1.1), (0,2.2), "->"),
    edge((0,2.2), (0,3.3), "->"),
    edge((0,3.3), (0,4.4), "->"),
    edge((0,4.4), (3.2,4.4), "->"),
    edge((3.2,4.4), (3.2,3.3), "->"),
    edge((3.2,3.3), (3.2,2.2), "->"),
    edge((3.2,2.2), (3.2,1.1), "->"),
    edge((3.2,1.1), (3.2,0), "->", label: [válida]),
    edge((3.2,1.1), (0,1.1), "->", stroke: (dash: "dashed"), label: [no válida]),
  )
  ],
  [
    - Determinista por semilla, con restricciones musicales explícitas.
    - Dificultad en tres ejes, longitud, magnitud de intervalo y frecuencia de patrones.
    - Tesitura cantable de una a dos octavas.
    - Selección ponderada al grado conjunto, sin repeticiones y con cierre de frase en tono estable.
    - Generar y validar, con regeneración ante el incumplimiento.
  ],
)
#pagebreak()

// ---------- 4.5 ----------
= 4.5. Evaluador de similitud melódica

#grid(
  columns: (1fr, 1.15fr),
  gutter: 12pt,
  [
    - Dos dimensiones independientes, alturas y ritmo.
    - Emparejamiento bipartito máximo con tolerancias de medio semitono y de 50 o 150 ms.
    - Equivalencia de octava en repentinización de dificultad baja.
    - Localización del error por dimensión.
    #v(0.6em)
    $P = n_"aciertos" / n_"estimadas"$
    $R = n_"aciertos" / n_"referencia"$
    #v(0.4em)
    $F_1 = (2 P R) / (P + R)$
    #v(0.4em)
    $S_"global" = (F_1^"alturas" + F_1^"ritmo") / 2$
  ],
  align(center)[
  #set text(size: 9pt)
  #diagram(
    node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
    spacing: (1.35cm, 0.8cm),
    caja-c4(0, 0, [Notas de #linebreak() referencia]),
    caja-c4(2.8, 0, [Notas #linebreak() estimadas]),
    caja-c4(1.4, 1.3, [Matriz de #linebreak() compatibilidad]),
    caja-c4(0, 2.6, [Matching de #linebreak() alturas], fill: rgb("#f0fdf4")),
    caja-c4(2.8, 2.6, [Matching de #linebreak() ritmo], fill: rgb("#f0fdf4")),
    caja-c4(0, 3.9, [$F_1$ alturas]),
    caja-c4(2.8, 3.9, [$F_1$ ritmo]),
    caja-c4(1.4, 5.2, [Puntuación #linebreak() global], fill: rgb("#eef2ff")),
    edge((0,0), (1.4,1.3), "->"),
    edge((2.8,0), (1.4,1.3), "->"),
    edge((1.4,1.3), (0,2.6), "->"),
    edge((1.4,1.3), (2.8,2.6), "->"),
    edge((0,2.6), (0,3.9), "->"),
    edge((2.8,2.6), (2.8,3.9), "->"),
    edge((0,3.9), (1.4,5.2), "->"),
    edge((2.8,3.9), (1.4,5.2), "->"),
  )
  ],
)
#pagebreak()

// ---------- 4.6 ----------
= 4.6. Transcripción automática de audio a MIDI

#grid(
  columns: (1.15fr, 1fr),
  gutter: 12pt,
  align(center)[
  #set text(size: 9pt)
  #diagram(
    node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
    spacing: (1.15cm, 0.8cm),
    caja-c4(0, 0, [Micrófono]),
    caja-c4(1.9, 0, [MediaRecorder #linebreak() máx. 30 s]),
    caja-c4(3.8, 0, [Decodificación]),
    caja-c4(5.7, 0, [Remuestreo #linebreak() 22 050 Hz]),
    caja-c4(5.7, 1.3, [Recorte de #linebreak() silencio]),
    caja-c4(3.8, 1.3, [Web Worker #linebreak() tracker DSP]),
    caja-c4(1.9, 1.3, [YIN + onsets]),
    caja-c4(0, 1.3, [Normalización]),
    caja-c4(0, 2.6, [Notas transcritas]),
    caja-c4(1.9, 2.6, [Evaluador]),
    edge((0,0), (1.9,0), "->"),
    edge((1.9,0), (3.8,0), "->"),
    edge((3.8,0), (5.7,0), "->"),
    edge((5.7,0), (5.7,1.3), "->"),
    edge((5.7,1.3), (3.8,1.3), "->"),
    edge((3.8,1.3), (1.9,1.3), "->"),
    edge((1.9,1.3), (0,1.3), "->"),
    edge((0,1.3), (0,2.6), "->"),
    edge((0,2.6), (1.9,2.6), "->"),
  )
  ],
  [
    - Tracker propio de procesamiento de señales, sin aprendizaje automático.
    - Altura con el algoritmo YIN y ataques por flujo espectral.
    - Elección por coste computacional, privacidad y latencia.
    - Varios modelos de canto delegan igualmente la altura en estimadores clásicos.
  ],
)
#pagebreak()

// ---------- 4.7 ----------
= 4.7. Mecánicas de juego y flujo de partida

- Intercambio encadenado de producciones musicales entre jugadores.
- Ronda 1 con melodías generadas por el sistema y, desde la ronda 2, cada jugador recibe lo producido por el anterior en la rotación.
- Nadie recibe su propia producción. El objeto transferido es la producción simbólica final de cada ronda.
- Alterna dictado y repentinización, evalúa en el servidor y cierra con galería final.

#align(center)[
#set text(size: 11pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (1.6cm, 1.1cm),
  caja-c4(0, 1, [Sistema], fill: rgb("#f0fdf4")),
  caja-c4(1.8, 0, [Jugador A]),
  caja-c4(1.8, 2, [Jugador B]),
  caja-c4(3.8, 0, [Jugador A]),
  caja-c4(3.8, 2, [Jugador B]),
  edge((0,1), (1.8,0), "->", label: [ronda 1]),
  edge((0,1), (1.8,2), "->"),
  edge((1.8,0), (3.8,2), "->", label: [ronda 2]),
  edge((1.8,2), (3.8,0), "->"),
)
]
#pagebreak()

// ---------- 4.8 ----------
= 4.8. Persistencia y modelo de datos

- Colecciones de Payload con el estado de la partida y sus envíos.
- Cada envío conserva el material recibido, su autor, el envío del que deriva y la evaluación embebida, de modo que el viaje de cada melodía se reconstruye sin datos derivados.

#align(center)[
#set text(size: 8.5pt)
#diagram(
  node-stroke: 0.7pt, edge-stroke: 0.7pt, node-corner-radius: 3pt, mark-scale: 70%,
  spacing: (1.15cm, 0.7cm),
  caja-clase(0, 0, [Users], ("id", "email", "role")),
  caja-clase(2.3, 0, [GameRooms], ("id", "code", "host", "participants[]")),
  caja-clase(2.3, 2.6, [Submissions], ("room", "player", "receivedMelody", "response", "evaluation", "sourceSubmission")),
  caja-clase(4.7, 1.2, [Media], ("id", "url")),
  caja-clase(4.7, 3.6, [ImprecisionReports], ("room", "submission", "kind", "author")),
  edge((0,0), (2.3,0), "->", label: [juega]),
  edge((2.3,0), (2.3,2.6), "->", label: [envíos #linebreak() por ronda]),
  edge((2.3,2.6), (4.7,1.2), "->", label: [grabación]),
  edge((2.3,2.6), (4.7,3.6), "->", label: [imprecisión]),
)
]
#pagebreak()

// ---------- 4.9 ----------
= 4.9. Interfaz y retroalimentación

#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 8pt,
  align(center + horizon)[#image("../tesis/capturas/06-repentinizacion.png", height: 5.8cm)],
  align(center + horizon)[#image("../tesis/capturas/07-galeria-melodia.png", height: 5.8cm)],
  align(center + horizon)[#image("../tesis/capturas/08-galeria-resultados.png", height: 5.8cm)],
)
#v(0.4em)
- Piano roll para dictado y para lectura en repentinización, que aísla altura y ataque.
- Galería final con el recorrido de cada melodía, su grabación, su transcripción como MIDI, el desglose de errores y las pistas de mejora.
- Módulo docente con salones, métricas por estudiante, espectación y reportes de imprecisión exportables.
#pagebreak()

// ---------- 4.10 ----------
= 4.10. Integración, pruebas y validación técnica

#mini-table(
  (4.6cm, 7cm, 4.4cm),
  ("Verificación", "Alcance", "Resultado"),
  (
    ([Unitarias], [Dominio musical, reglas de juego, interfaz y transcripción], [134 pruebas]),
    ([Humo de la API], [Juego y módulo docente], [35 comprobaciones]),
    ([Humo de la API], [Recuperación y abandono], [25 comprobaciones]),
    ([Compilación], [Next.js, Payload y TypeScript], [Sin errores]),
    ([Navegador], [Flujo multijugador completo], [Verificado]),
  ),
)
#v(0.5em)
- Los resultados numéricos de la transcripción y del generador se detallan en el capítulo V.
#pagebreak()

// ---------- 5.1.1 ----------
= 5.1.1. Generador procedural de melodías

#grid(
  columns: (1fr, 1fr),
  gutter: 12pt,
  [
    #mini-table(
      (5.2cm, 4.2cm),
      ("Métrica", "Resultado"),
      (
        ([Melodías evaluadas], [600 (200 por nivel)]),
        ([Cumplimiento], [100 % de restricciones]),
        ([Reproducibilidad], [Exacta por semilla]),
        ([Tiempo medio], [Menos de 1 ms]),
        ([Intervalos de 0 st], [35 a 41 % → 0 a 19.6 %]),
        ([Unicidad], [97 a 100 % según nivel]),
      ),
    )
  ],
  [
    - La reforma derivada del estado del arte mejoró la variedad melódica.
    - Los contornos duplicaron con creces sus cambios de dirección.
    - La tesitura quedó acotada a una franja cantable.
    - Limitación principal, el ambitus real queda por debajo del permitido y la dificultad efectiva varía entre semillas.
  ],
)
#pagebreak()

// ---------- 5.1.2 ----------
= 5.1.2. Evaluador de similitud melódica

#grid(
  columns: (1.1fr, 1fr),
  gutter: 12pt,
  [
    #mini-table(
      (5.6cm, 3.8cm),
      ("Caso controlado", "Resultado"),
      (
        ([Secuencias idénticas], [$F_1$ 1.00 en ambas]),
        ([Nota omitida (1 de 4)], [$F_1$ 0.86]),
        ([Altura incorrecta (1 de 3)], [Alturas 0.67, ritmo 1.00]),
        ([Ataque fuera de tolerancia], [Alturas 1.00, ritmo 0.50]),
        ([Octava en dificultad baja], [Alturas 1.00]),
        ([Error no octavado], [Alturas 0.00]),
      ),
    )
  ],
  [
    - 21 casos controlados confirman el comportamiento previsto.
    - Cada error degrada solo su dimensión.
    - Las notas duplicadas se emparejan una sola vez y el orden no altera el resultado.
    - Los casos vacíos se resuelven sin valores indefinidos.
    - Las tolerancias son configurables por perfil de evaluación.
  ],
)
#pagebreak()

// ---------- 5.1.3 ----------
= 5.1.3. Transcripción automática de audio a MIDI

== Banco sintético de 25 casos

#grid(
  columns: (1fr, 1fr),
  gutter: 12pt,
  [
    #mini-table(
      (4.8cm, 2.6cm, 2.4cm),
      ("Perfil de ruido", "Recall", "Precisión"),
      (
        ([Limpio], [1.00], [1.00]),
        ([Micrófono de portátil], [1.00], [1.00]),
        ([Sala ruidosa], [1.00], [1.00]),
        ([Ruido muy fuerte], [sin detecciones], [0.00 notas falsas]),
        ([Canto muy débil], [sin detecciones], [0.00 notas falsas]),
      ),
    )
  ],
  [
    - Las notas falsas provienen del ruido tonal, no del ruido blanco.
    - Rango de búsqueda de 75 a 1500 Hz y umbral de voz de YIN en 0.25.
    - Exactitud con ruido moderado y fallo seguro en los extremos.
    - Procesa unos 2 s de audio en menos de 0.2 s.
  ],
)

== Voz cantada real (12 interpretaciones)

#mini-table(
  (4.4cm, 3.2cm, 3.2cm, 4.2cm),
  ("Dimensión", "Precisión", "Exhaustividad", "F1"),
  (
    ([Alturas], [0.76], [0.89], [0.81]),
    ([Ritmo], [0.58], [0.69], [0.63]),
    ([Global], [n. a.], [n. a.], [0.72]),
  ),
)
#pagebreak()

// ---------- 5.1.4 ----------
= 5.1.4. Videojuego en línea multijugador

#grid(
  columns: (1fr, 1.1fr),
  gutter: 12pt,
  [
    - La mecánica encadenada funciona de extremo a extremo.
    - Invariantes verificadas, rotación entre jugadores, evaluación en el servidor, bloqueo del doble envío y cierre con clasificación.
    - Galería, historial, módulo docente y reglas de recuperación y abandono verificados.
    - 134 pruebas unitarias y 60 comprobaciones de humo sin fallos.
  ],
  align(center)[
    #image("../tesis/capturas/15-espectacion-vista-general.png", height: 6.2cm)
  ],
)
#pagebreak()

// ---------- 5.2 ----------
= 5.2. Discusión y limitaciones

- Los resultados describen el funcionamiento del artefacto y no permiten inferir efectividad pedagógica.
- La limitación principal es la ausencia de validación con estudiantes. Se consideró la Especialidad de Música de la PUCP y las limitaciones de acceso y de comunicación aconsejaron dejarla fuera del alcance.
- El prototipo no está desplegado como servicio público.
- La validación de voz usó interpretaciones de intérpretes no expertos, con imprecisiones pese a la asistencia de la melodía de referencia.
- El piano roll sustituye al pentagrama y reduce la validez ecológica de la lectura a primera vista.
#pagebreak()

// ---------- 6.1 ----------
= 6.1. Conclusiones

#mini-table(
  (3.8cm, 11.6cm),
  ("Objetivo", "Resultado"),
  (
    ([Generador], [Ejercicios reproducibles con restricciones musicales explícitas, 100 % de cumplimiento sobre 600 melodías]),
    ([Evaluador], [Alturas y ritmo medidos por separado, con localización del error y 21 casos controlados]),
    ([Transcripción], [Voz convertida en notas dentro del navegador, con F1 de alturas de 0.81 sobre voz cantada real]),
    ([Videojuego], [Intercambio encadenado verificado de extremo a extremo, con trazabilidad completa]),
  ),
)
#v(0.5em)
- El alcance de las conclusiones es técnico, ya que la contribución al desarrollo de habilidades auditivas requiere la validación con estudiantes.
#pagebreak()

// ---------- 6.2 ----------
= 6.2. Recomendaciones

== Validación pedagógica con estudiantes

#mini-table(
  (3.6cm, 11.8cm),
  ("Elemento", "Diseño propuesto"),
  (
    ([Diseño], [Cuasi-experimental con pretest y postest y grupo control]),
    ([Duración], [8 semanas de intervención, 2 sesiones semanales]),
    ([Muestra], [Mínimo 30 estudiantes por grupo, con equivalencia entre grupos]),
    ([Instrumentos], [Dictado escrito, repentinización por dos docentes, dictado con piano y papel y cuestionarios de aceptación]),
    ([Análisis], [Pruebas t con tamaños de efecto y correlación entre puntuaciones automáticas y calificaciones humanas]),
  ),
)
#v(0.4em)
- Recomendaciones técnicas, ampliar el corpus de voces reales, medir la latencia del transporte en tiempo real y extender el sistema al pentagrama y a dispositivos móviles.
