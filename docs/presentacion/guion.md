# Guión de la presentación preliminar de tesis

Vamos a recorrer rápidamente el desarrollo del artefacto y la evaluación técnica de sus componentes, siguiendo la estructura de los capítulos IV, V y VI de la tesis.

## Capítulo IV. Desarrollo de la propuesta

### 4.1 Enfoque de desarrollo y alcance

El capítulo IV describe el artefacto construido, un videojuego en línea multijugador de entrenamiento auditivo con ejercicios de dictado melódico y de repentinización. El desarrollo siguió la metodología de ciencias del diseño de Peffers et al. y se organizó por incrementos verificados, con iteración entre evaluación y diseño.

### 4.2 Arquitectura del sistema

La aplicación se construyó con Next.js y Payload CMS sobre PostgreSQL. El audio se captura, se decodifica y se transcribe dentro del navegador, en un Web Worker, de modo que la inferencia no carga al servidor ni envía el audio a servicios de terceros. La grabación se sube después al servidor para poder reproducirse en la galería y en la espectación, con acceso restringido a usuarios autenticados. El servidor concentra la autoridad del estado de la partida, las reglas de juego y la evaluación de las respuestas, y los módulos musicales están separados de la interfaz, lo que permitió probarlos sin navegador ni base de datos.

### 4.3 Modelo de dominio musical

El dominio se representa con estructuras propias independientes del formato MIDI. Las notas almacenan altura, ataque y duración en pulsos musicales y la melodía añade tempo, compás, tonalidad, modulaciones y semilla, con validación de invariantes y reconstrucción de cualquier melodía desde su semilla.

### 4.4 Generador procedural de melodías

El generador es determinista por semilla y opera con restricciones musicales explícitas, ya que los ejercicios pedagógicos exigen control de la longitud, el intervalo máximo, el ambitus, la tonalidad y el ritmo. La dificultad se organiza en tres ejes, longitud, magnitud de intervalo y frecuencia de patrones, completados con una tesitura cantable de una a dos octavas. La selección de alturas pondera el grado conjunto, evita repeticiones y cierra cada frase en un tono estable, y el resultado se valida y se regenera cuando no cumple las restricciones.

### 4.5 Evaluador de similitud melódica

El evaluador compara la melodía de referencia con la respuesta del jugador en dos dimensiones independientes, la precisión de alturas y la de ritmo, mediante un emparejamiento bipartito máximo con tolerancias de medio semitono y de 50 o 150 milisegundos según el tipo de entrada. Cada dimensión se puntúa con la medida F1 y el resultado localiza el error, es decir, qué notas faltaron, cuáles sobraron y cuánto se desvió cada correspondencia.

### 4.6 Transcripción automática de audio a MIDI

La transcripción se resuelve con un tracker propio de procesamiento de señales, que estima la altura con el algoritmo YIN y detecta los ataques por flujo espectral dentro de un Web Worker. Se eligió frente a modelos de aprendizaje automático por su coste, su privacidad y su latencia, y porque varios modelos de canto delegan la altura en estimadores clásicos.

### 4.7 Mecánicas de juego y flujo de partida

La mecánica central consiste en un intercambio encadenado de producciones musicales. En la ronda 1 cada jugador recibe una melodía generada por el sistema y a partir de la ronda 2 cada jugador recibe lo que produjo el jugador anterior en la rotación, de modo que nadie recibe su propia producción. El juego alterna dictado y repentinización, evalúa cada respuesta en el servidor y cierra con una galería final, y las reglas de ausencias y retiradas mantienen la cadena sin romperse.

### 4.8 Persistencia y modelo de datos

Los datos se organizan en colecciones de Payload. Cada envío conserva el material recibido, su autor, el envío del que deriva y la evaluación embebida, lo que permite reconstruir el viaje completo de cada melodía sin datos derivados.

### 4.9 Interfaz y retroalimentación

El piano roll es la representación musical tanto para el dictado como para la lectura en repentinización, lo que aísla las dimensiones evaluadas y reduce la influencia de la lectoescritura. La galería final muestra el recorrido de cada melodía con su grabación, su transcripción reproducible como MIDI, el desglose de errores y las pistas de mejora. El módulo docente añade salones de clase, métricas por estudiante, espectación de partidas y un panel de reportes de imprecisión exportable.

### 4.10 Integración, pruebas y validación técnica

La verificación del capítulo IV se apoya en 134 pruebas unitarias, dos pruebas de humo de la API con 60 comprobaciones, una compilación limpia y recorridos en navegador. Los resultados numéricos se detallan en el capítulo V.

## Capítulo V. Resultados y discusión

### 5.1.1 Generador procedural de melodías

La evaluación cubrió 600 melodías, 200 por nivel de dificultad. El conjunto completo cumple sus restricciones estructurales, las melodías son reproducibles desde su semilla y el tiempo medio de generación queda por debajo de 1 ms, sin que se registrara ningún fallo de generación. La reforma derivada del estado del arte mejoró la variedad, ya que la repetición de notas pasó del rango del 35 al 41 por ciento a un rango entre 0 y 19.6 por ciento, los contornos duplicaron con creces sus cambios de dirección y la tesitura quedó acotada a una franja cantable. La variedad sigue siendo la limitación principal, porque el ambitus real queda por debajo del permitido y dos semillas distintas pueden producir melodías de dificultad efectiva distinta.

### 5.1.2 Evaluador de similitud melódica

Los 21 casos controlados confirman el comportamiento previsto. Cada tipo de error degrada solo su dimensión, las notas duplicadas se emparejan una sola vez, el resultado no depende del orden de las notas y los casos vacíos se resuelven sin valores indefinidos. La equivalencia de octava acepta la melodía cantada una octava más arriba o más abajo solo en repentinización de dificultad baja y sigue castigando los errores de altura que no son de octava. Las tolerancias son además configurables por perfil, de modo que el mismo caso controlado puntúa de forma distinta según se use una tolerancia estricta o amplia.

### 5.1.3 Transcripción automática de audio a MIDI

La transcripción se evaluó en dos frentes. El banco sintético de 25 casos muestra que las notas falsas provienen del ruido tonal por debajo del registro cantado y no del ruido blanco, y que acotar el rango de búsqueda a entre 75 y 1500 hercios junto con el umbral de voz de YIN elimina esas notas sin perder notas reales. Con esa configuración la transcripción es exacta en perfiles de ruido moderado, falla de forma segura en los extremos, ya que no emite notas en lugar de emitir notas erróneas, y procesa unos 2 segundos de audio en menos de 0.2 segundos. La validación con voz cantada real reunió 12 interpretaciones grabadas con micrófono y alcanzó un F1 de alturas de 0.81 y de ritmo de 0.63, con 85 de las 96 notas de referencia emparejadas. Las notas adicionales fueron la principal fuente de pérdida de precisión. La interpretación se realizó de forma sistemática una octava por debajo del registro escrito y esa diferencia la absorbió la equivalencia de octava, de modo que la elección de registro no penalizó la altura correcta.

### 5.1.4 Videojuego en línea multijugador

La mecánica de intercambio encadenado funciona de extremo a extremo y sus invariantes se verificaron en las pruebas de humo, que cubren la rotación entre jugadores, la evaluación en el servidor, el bloqueo del doble envío y el cierre con clasificación. La galería, el historial, el módulo docente y las reglas de recuperación y abandono quedaron verificados junto con la compilación y los recorridos en navegador. El conjunto de la verificación suma 134 pruebas unitarias y 60 comprobaciones de humo sin fallos.

### 5.2 Discusión y limitaciones

Estos resultados describen el funcionamiento del artefacto y no permiten inferir efectividad pedagógica. La limitación principal es la ausencia de validación con estudiantes. Se consideró trabajar con la Especialidad de Música de la PUCP durante un periodo académico, pero las limitaciones de acceso al edificio y la demora en la comunicación por correo aconsejaron dejar esa validación fuera del alcance. Otras limitaciones son que el prototipo no está desplegado como servicio público, que la validación de voz usó interpretaciones de intérpretes no expertos con imprecisiones pese a la asistencia de la melodía de referencia, y que el piano roll sustituye al pentagrama, lo que reduce la validez ecológica de la lectura a primera vista. Estas limitaciones definen el trabajo futuro que se plantea en el capítulo VI.

## Capítulo VI. Conclusiones y recomendaciones

### 6.1 Conclusiones

La investigación desarrolló el videojuego propuesto junto con sus tres algoritmos musicales y los objetivos específicos quedan logrados en el plano del diseño y de la implementación verificada. El generador produce ejercicios reproducibles con restricciones musicales explícitas, el evaluador mide por separado alturas y ritmo y localiza el error, el transcriptor convierte la voz en notas musicales dentro del navegador con exactitud medida sobre banco sintético y voz cantada real, y el videojuego integra los tres componentes con la mecánica de intercambio encadenado y con trazabilidad completa. El alcance de estas conclusiones es técnico, ya que la contribución al desarrollo de habilidades auditivas requiere la validación con estudiantes.

### 6.2 Recomendaciones

Las recomendaciones principales tinene que ver con la validación pedagógica con estudiantes. El diseño propuesto parte de los antecedentes de la literatura y contempla un estudio cuasi-experimental con pretest y postest, grupo control, ocho semanas de intervención con dos sesiones semanales, un mínimo de 30 estudiantes por grupo y equivalencia entre grupos. Los instrumentos se toman de los estudios de Chen y Li, de Pesek et al. y de Lingjie e incluyen dictado escrito, repentinización calificada por dos docentes, dictado convencional con piano y papel como criterio externo y cuestionarios de aceptación. La medición automática que ya produce la plataforma, con F1 por dimensión y tiempo por ronda, permitiría además correlacionar las puntuaciones del sistema con las calificaciones humanas para validar al evaluador. En el plano técnico quedan abiertas la ampliación del corpus de voces reales, la medición de la latencia del transporte en tiempo real y la extensión del sistema al pentagrama y a dispositivos móviles.
