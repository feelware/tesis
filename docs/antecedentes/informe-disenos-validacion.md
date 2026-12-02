# Informe comparativo: diseños de estudios de validación con estudiantes (antecedentes)

Documento de trabajo para la tesis del videojuego web multijugador de entrenamiento auditivo (dictado melódico y repentización con evaluación automática).

Fuente: lectura íntegra de los cinco archivos de `docs/antecedentes/`. Las cifras se transcriben tal cual aparecen; las discrepancias internas de cada documento se señalan explícitamente. Cuando un dato no aparece en el archivo se indica **"no consta en el archivo"**. No se han consultado fuentes externas.

---

## 1. Troubadour — Pesek et al. (2020), Conservatorio de Ljubljana

**Archivo:** `09093057-1.md`

### 1.1 Referencia completa
Matevž Pesek, Žiga Vucko, Peter Šavli, Alenka Kavčič y Matija Marolt (2020). *Troubadour: A Gamified E-learning Platform for Ear Training*. IEEE Access (DOI 10.1109/ACCESS.2020.2994389). University of Ljubljana, Faculty of Computer and Information Science + Conservatory of Music and Ballet Ljubljana, Eslovenia. (El artículo menciona los cursos 2019/20 y 2020/2021; el encabezado "VOLUME 4, 2016" es una plantilla de la revista, no la fecha del estudio.)

### 1.2 Diseño
Prueba A/B (grupo test vs. grupo control) embebida en el curso regular de teoría musical, con **solo postest** (el examen final del curso): no hubo pretest de dictado. El estudio añade cuestionarios de experiencia de usuario y análisis de registros del servidor (engagement). Cita textual del diseño:

> "We conducted an A/B testing with the control and test student groups and compared results of a conventional exam."

No se menciona asignación aleatoria: los estudiantes se dividieron en dos grupos dentro de cada clase.

### 1.3 Población y muestra
Estudiantes de 1.º y 2.º año del Conservatory of Music and Ballet Ljubljana. Reparto:

> "There were 6 first-year students in the test group and 5 in the control group. For the second-year class, there were 13 students in the test group and 9 in the control group. In summary, there were 19 students in the combined test group and 14 students in the combined control group."

- N total = **33** (19 test / 14 control). 1.º año: 6/5. 2.º año: 13/9.
- Los participantes representan "about 50 percent of the conservatory students in the first and second year class of 2019/20 and 2020/2021".
- Edad individual: no consta en el archivo (solo se recogió en cuestionario).

### 1.4 Duración de la intervención
**Un mes** de uso activo, con dos usos en clase y el resto libre en casa:

> "Students actively used the platform for one month during lessons and at home, followed by an exam that assessed their performance on interval recognition."
> "The students in the test groups used the platform twice during the class and were allowed to use the platform at home without any time restrictions or obligations."

Frecuencia total de sesiones: no consta (solo "twice during the class" + uso doméstico voluntario).

### 1.5 Instrumentos de pretest y postest
- **No hubo pretest de habilidad** (solo el cuestionario de perfil: edad, dispositivos, apps musicales).
- **Postest = examen final del curso de reconocimiento de intervalos**, convencional:

> "The exam was performed in a conventional way, with the teacher playing the melodic sequences on a piano, while the students wrote their responses on paper."

- Lo que midió: dictado/reconocimiento de secuencias melódicas (intervalos). Repentización: no se evaluó.
- Formato: secuencias melódicas tocadas en piano, respuesta escrita en papel.
- Puntuación: se reportan porcentajes (69.8 %, 60.6 %, 73.4 %, 72.2 %). **Puntuación máxima, número de ítems y rúbrica: no constan en el archivo.**
- Calificadores: los propios docentes del conservatorio ("their final exam… which was prepared by the teachers"); número de calificadores y acuerdo inter-jueces: no consta.
- Instrumentos complementarios: cuestionario 2 (Likert 1–5, 24 ítems + 2 abiertos) para el grupo test; cuestionario 3 (3 ítems) para el control; datos de servidor (puntos, niveles, insignias, tiempo por ejercicio).

### 1.6 Grupo control
Aprendizaje tradicional de dictado: escuchar secuencias pregrabadas y resolverlas en papel ("playing the prerecorded exercises and solving them on paper"). Sin acceso a la plataforma.

### 1.7 Análisis estadístico
- **Mann-Whitney U** entre grupos, por curso:

> "For first year students, the probability of distribution difference was at 0.17 (p = 0.1, U = 8), while the probability of distribution difference in the second-year groups remained high at 0.90, thus insignificant (U = 52, p = 0.34)."

- **Test de aleatorización** en dos muestras independientes con 5 000 réplicas → 0.15 (1.º año) y 0.76 (2.º año).
- **No se reportan tamaños de efecto ni intervalos de confianza**; ninguna diferencia alcanza significación con α = 0.05.

### 1.8 Resultados principales (cifras exactas)
- 1.º año: test **69.8 %** vs. control **60.6 %** (diferencia de **9.2 puntos porcentuales**):

> "First year students that used the platform (the test group) achieved an average score of 69.8%, which was 9.2% percent better than students that did not use the platform (the control group), which averaged at 60.6%."

- 2.º año: test **73.4 %** vs. control **72.2 %** ("this difference was significantly smaller (about 1%)").
- Engagement: el tiempo medio por ejercicio descendió y los puntos por partida subieron con el uso; una parte sustancial de estudiantes alcanzó niveles 5–7, es decir:

> "A substantial portion of the students achieved levels 5–7, thus have responded to between 500 and 3000 melodic sequences."

- Ningún estudiante obtuvo la insignia "Game played 7 days in a row".

### 1.9 Detalles de procedimiento trasladables
- Un ejercicio = **5 secuencias melódicas**; **2 minutos** por secuencia; **2–5 intentos** según dificultad; reproducción repetible dentro del tiempo.
- Dificultad por curso (Tabla 4): conservatorio 1.º año = rango de 5 semitonos, 4–6 notas por secuencia; 2.º año = 12 semitonos, 4–6 notas.
- Gamificación: insignias por exactitud (50–100 % de aciertos), continuidad (3, 5, 7 días, 2 semanas, 1 mes) y velocidad (25→5 min); ranking; modo multijugador (no evaluado en este estudio: "this functionality is available in the platform, but was not evaluated in this study").
- Advertencia relevante para el diseño: "many students did not approve of the public ranking of their performance" (les gustaba compararse, pero no la publicidad de sus puntuaciones).
- Uso doméstico libre, sin obligación ni cuota de ejercicios; registro automático de actividad.
- Consentimiento informado: **no consta en el archivo**.

---

## 2. MuseScore — Chen & Li (2025), Chuzhou University

**Archivo:** `A_Quasi-Experimental_Study_on_the_Application_of_M.md`

### 2.1 Referencia completa
Baoli Chen y Changhan Li (2025). *A Quasi-Experimental Study on the Application of MuseScore Software to Improve Sight-Singing and Ear-Training Abilities in Music Education at Chuzhou University*. International Journal of Sociologies and Anthropologies Science Reviews, 5(5), 609–626. DOI 10.60027/ijsasr.2025.6482. Chuzhou University School of Music (Anhui, China) y Assumption University (Tailandia). Recibido 29/01/2025, aceptado 10/05/2025.

### 2.2 Diseño
**Cuasi-experimental cuantitativo, pretest–posttest con grupo control, sin asignación aleatoria** (dos clases naturales):

> "This study was a quasi-experimental study of quantitative research with a pretest-posttest design without random assignment."

### 2.3 Población y muestra
- Población: **120** estudiantes de primer año de pregrado en musicología (4 clases naturales × 30), Chuzhou University, 18–20 años.
- Muestra: **60** (30 grupo experimental / 30 grupo control), seleccionadas dos clases naturales por muestreo intencional, equiparando ratio de género y medias de pretest similares.
- Género: control 12 H / 18 M; experimental 10 H / 20 M (total 22 H = 36.7 %, 38 M = 63.3 %).
- Cálculo de tamaño muestral con G*Power (a priori, dos colas, α = 0.05, potencia 0.95):

> "The results showed that the study needs a minimum of group 1 or 30 and group 2 of 30, for which total of 60 samples."

(Nota: el "Effect size" del cálculo aparece sin valor numérico en el archivo; el texto está truncado/garbled: "Tail(s) 2, Effect size, 0.95 error probability, 0.05, 0.95 power".)

### 2.4 Duración de la intervención
**8 semanas** (4 de marzo – 10 de mayo de 2024), con postest en la semana 9:

> "Two classes were arranged per week for a total of 90 minutes."

Dos clases semanales que suman 90 min/semana (clase 1: lectura a primera vista/repentización; clase 2: entrenamiento auditivo). El software se usó ~30 min en la primera clase y ~35 min en la segunda. Uso fuera de clase: **no consta en el archivo**.

### 2.5 Instrumentos de pretest y postest
Misma estructura de prueba antes y después (pretest con "the same test paper"; el postest aumentó dificultad):

- **Repentización (sight-singing)**: 2 melodías, **30 puntos cada una**, calificadas por exactitud rítmica y exactitud tonal (cada dimensión con escala 0–30: Excelente 26–30; Notable 21–25; Aprobado 16–20; Necesita mejorar 11–15; Insatisfactorio 0–10).
- **Dictado melódico**: 2 melodías escritas, **20 puntos cada una** (0–40; Excelente 32–40; Notable 25–31; Aprobado 18–24; Necesita mejorar 11–17; Insatisfactorio 0–10):

> "Sight-singing was divided into two melodies. Each melodic was worth 30 points, which were awarded according to the accuracy of sight-singing rhythm and pitch. For scoring, melodic dictation includes two melodies, each worth 20 points."

- Dificultad: pretest dentro del ámbito melódico sin sostenidos ni bemoles; postest más difícil (intervalos de cuartas, quintas y sextas; ritmos con tresillos y silencios de semicorchea).
- Calificación humana:

> "The sight-singing score is scored by two teachers, and the average score is the candidate's score. The ear-training score is scored according to the course scoring guide."

Los dos calificadores deben tener ≥5 años de experiencia docente en la materia y son los mismos en pretest y postest. La rúbrica proviene del temario del curso (diseñado con 5 expertos, en uso desde hacía 10 años).

### 2.6 Grupo control
Enseñanza tradicional con **piano y pizarra**, con los mismos materiales, contenidos, ritmo de avance y tiempo de clase que el grupo experimental ("The sight-singing and ear-training teaching materials, teaching content, teaching progress, and teaching time of the control group and the experimental group were the same").

### 2.7 Análisis estadístico
- **t de Student para muestras independientes** (Jamovi 2.3.28), con verificación previa de normalidad (Shapiro-Wilk + gráficos Q-Q) y homogeneidad de varianzas (Levene); **Cohen's d** e IC del 95 %.
- Dictado melódico postest: **t(58) = -3.04, p < 0.01, IC 95 % [-3.43, -0.70], d = -0.78** ("with a higher effect").
- Ritmo postest: t(58) = -2.62, p = 0.01, IC [-2.59, -0.35], d = -0.68.
- Tono postest: la tabla da t(58) = -2.52, p = 0.01, IC [-3.59, -0.41], d = -0.65 (la narrativa del artículo escribe t = -2.62: **discrepancia interna**).
- Pretestes: sin diferencias significativas (ritmo t = -0.39, p = 0.70, d = -0.10; tono t = -1.51, p = 0.14, d = -0.39; dictado t = -0.62, p = 0.56, d = -0.16).

### 2.8 Resultados principales (cifras exactas, medias ± DE)
| Variable | Pretest CG | Pretest EG | Postest CG | Postest EG |
|---|---|---|---|---|
| Exactitud rítmica | 23.4 ± 1.99 | 23.6 ± 2.01 | 24.1 ± 2.58 | 25.6 ± 1.65 |
| Exactitud tonal | 22.3 ± 2.83 | 23.3 ± 2.07 | 22.8 ± 3.72 | 24.8 ± 2.24 |
| Dictado melódico | 31.7 ± 2.18 | 32.1 ± 2.36 | 32.3 ± 2.94 | **34.4 ± 2.30** |

- "The experimental group had a 1.7 point higher improvement in average score compared to the control group" (dictado melódico).
- En la discusión se cita el postest de lectura (sight-singing total): EG **50.4** vs. CG **46.9** (+3.5) y el de dictado EG 34.1 vs. CG 32.7 (+1.8). **Discrepancia interna**: la Tabla 8 da dictado postest 34.4 (EG) vs. 32.3 (CG).
- Análisis cualitativo de exámenes: el grupo experimental destacó en "triplet and forty-six rhythm patterns, and large intervals of fourths, fifths, and sixths".

### 2.9 Detalles de procedimiento trasladables
- Dos sesiones semanales de 90 min; software ~30 min (repentización) + ~35 min (auditivo) por semana.
- En dictado melódico, la melodía se **reproducía 5 veces a velocidad lenta con metrónomo**; después dos ejercicios sin metrónomo.
- El software permitía tocar las melodías de lectura a **tres velocidades** distintas (recurso didáctico clave según los autores).
- Pretest antes de la semana 1, intervención semanas 1–8, postest en la semana 9.
- Consentimiento informado: **no consta en el archivo**.
- Limitación reconocida por los autores: el efecto del dominio del software por parte del docente; y la duración corta (8 semanas).

---

## 3. EarMaster — An Lingjie (2025), universidad de Fujian

**Archivo:** `Effectiveness_Study_of_Applying_Earmaster_for_Ear_.md`

### 3.1 Referencia completa
An Lingjie (2025). *Effectiveness Study of Applying Earmaster for Ear Training in Chinese University Students*. International Journal of Sociologies and Anthropologies Science Reviews, 5(2), 29–38. DOI 10.60027/ijsasr.2025.5514. Assumption University of Thailand; estudio realizado en una universidad de la provincia de Fujian (China).

### 3.2 Diseño
**Cuasi-experimental pretest–posttest con grupo control**, sin aleatorización (grupos formados por capacidad de clase), con verificación de equivalencia basal mediante t en el pretest. Cronología declarada:

> "The study lasted for a total of 10 weeks, including 1 week of pre-testing, 8 weeks of experimental intervention, and 1 week of post-testing."

### 3.3 Población y muestra
- **67 estudiantes de primer año de música** (cohorte 2023) de una universidad de Fujian, muestreo censal:

> "The study selected 67 first-year music students from a university in Fujian."

- Grupos por clase: Music Class 1 (34) y Music Class 2; las figuras de resultados indican **Control N = 34** y **Experimental N = 33** (el resumen del artículo, truncado en el archivo, comienza "Music Class 1 (34 students) and Music Cl…").
- Sexo: 55 mujeres (82 %), 12 hombres (18 %), con distribución similar entre grupos.
- Edades y formación musical previa individual: **no constan en el archivo** (los autores reconocen que el muestreo censal "did not account for individual differences among students, such as age, gender, or musical background").

### 3.4 Duración de la intervención
**8 semanas de intervención** (dentro de 10 semanas totales), **2 sesiones/semana × 90 minutos**, con tareas específicas después de cada clase y entrenamiento fuera de clase:

> "the experiment lasted for 10 weeks, with two sessions per week, each lasting 90 minutes. After each class, specific assignments were given, and students completed the training outside of class."

### 3.5 Instrumentos de pretest y postest
Tres variables medidas con pruebas de la propia asignatura/software:
1. Reconocimiento de altura (*pitch recognition*).
2. Percepción de ritmo y pulso (*rhythm and beat perception*).
3. Discriminación de timbre (*timbre discrimination*).

**Formato de las pruebas, puntuación máxima, rúbrica y calificadores: no constan en el archivo.** Solo se reportan las mejoras medias ("Mean Difference"), lo que impide conocer la escala. El pretest sirvió como control de línea base:

> "The analysis showed no significant differences between these variables in the two groups" (pitch p = 0.213; rhythm p = 0.509; timbre p = 0.633).

### 3.6 Grupo control
Métodos tradicionales de entrenamiento auditivo (práctica dirigida por el docente/piano). Detalle adicional de materiales y carga: **no consta en el archivo**.

### 3.7 Análisis estadístico
- **t de muestras pareadas** (comparación intra-grupo pre/post) e **t de muestras independientes** (comparación postest entre grupos), con Jamovi. Sin tamaños de efecto ni intervalos de confianza reportados.

### 3.8 Resultados principales (cifras exactas)
- Altura: EG **+8.47** (DE 5.12) vs. CG **+5.32** (DE 4.21); diferencia de medias 3.15, **p = 0.028** (H01 rechazada).
- Ritmo y pulso: EG **+7.95** (DE 4.79) vs. CG **+4.76** (DE 3.58); diferencia 3.19, **p = 0.022** (H02 rechazada).
- Timbre: EG **+6.72** (DE 4.83) vs. CG **+4.89** (DE 3.67); diferencia 3.3; el texto dice **p = 0.098** ("the p-value of 0.098 suggests that the difference was not statistically significant, leading to the retention of the null hypothesis (H03)"), pero la Figura 10 del mismo archivo señala "Sig. 0.025". **Contradicción interna no resoluble con el archivo.**
- La conclusión vuelve a contradecir al apartado de resultados: "The experimental group's pitch perception scores increased by **6.1** points, rhythm perception scores increased by **8.7** points" (frente a 8.47 y 7.95 del apartado Results). **Discrepancia interna.**

### 3.9 Detalles de procedimiento trasladables
- Formación de grupos por clases existentes (contaminación entre grupos posible; reconocido por los autores: "differences in teachers or peer interactions that could affect student performance").
- Uso del software fuera de clase con tareas obligatorias después de cada sesión.
- Verificación de equivalencia basal con t en el pretest antes de interpretar el postest.
- Consentimiento informado, número de ejercicios por sesión y control de uso doméstico: **no constan en el archivo**.

---

## 4. Auralbook — Chen, C. W. J. (2014), Hong Kong Institute of Education

**Archivo:** `IJMEarticle.md`

### 4.1 Referencia completa
Chi Wai Jason Chen (2014). *Mobile learning: Using application Auralbook to learn aural skills*. International Journal of Music Education (SAGE / ISME), publicado online 12 de mayo de 2014. DOI 10.1177/0255761414533308. Hong Kong Institute of Education, China.

### 4.2 Diseño
**Mixto (cuantitativo–cualitativo), observacional, sin grupo control y sin pretest–postest formal**: (1) encuesta online a usuarios (N = 73, 18 países), (2) análisis de archivos de la base de datos de la aplicación (comparación de medias iniciales vs. finales en 6 meses de uso voluntario), y (3) entrevistas individuales a 2 profesores de piano (triangulación). Es un estudio de progreso longitudinal de usuarios reales, no un experimento con asignación de grupos.

### 4.3 Población y muestra
- Usuarios mundiales de la app Auralbook (>100 000 usuarios en el mundo), organizados por niveles ABRSM: principiante (Grados 1–3), intermedio (Grados 4–5), avanzado (Grados 6–8).
- Encuesta: **N = 73** ("The sample size (N = 73) was 73 users from different countries around the world"; Hong Kong 24 %, Reino Unido 22 %, Singapur 9 %, EE. UU. 8 %, Malasia 8 %).
- Análisis de archivos: **N = 196** usuarios frecuentes válidos; por área: clapping **47**, singing **40**, feature **109** (de 2 536, 1 714 y 5 972 registros brutos, respectivamente).
- Entrevistas: 2 profesores de piano (profesora A: >10 años de docencia; profesor B: 5 años, diploma LTCL).
- Edad, nivel educativo formal y N por grupo de control: **no constan** (no hay grupos).

### 4.4 Duración de la intervención
Ventana de análisis de **6 meses** de uso voluntario de la aplicación ("the progress of learning in six months from September, 2012 to March, 2013"). Las entrevistas se realizaron tras **1 mes** de uso en clases individuales de piano. Sesiones o frecuencia de práctica: no se fijaron; la selección exigió usuarios con **más de 20 registros** y un período de uso **≥ 14 días**, sin huecos > 3 meses y con ≤ 30 % de registros inválidos.

### 4.5 Instrumentos de pretest y postest
No hay pretest/postest; se comparó la **media inicial vs. final** de las puntuaciones que la propia aplicación asigna en tres áreas:
- **Clapping** (palmear el ritmo, formato llamada-respuesta; la app registra el palméo y señala problemas de timing marcando la inexactitud en la notación).
- **Singing** (cantar una melodía simple, llamada-respuesta; la app registra y marca errores de altura).
- **Feature** (reconocimiento estilístico: identificar pitch, rhythm, harmony, form, texture según el estándar ABRSM; en grados 6–8: acordes, cadencias y modulaciones).

Calificación: **automática por la aplicación**. **Escala de puntuación máxima y rúbrica: no constan en el archivo** (las medias oscilan entre 23 y 40). El autor advierte un límite del evaluador automático:

> "the design of the application may need further improvement in circling the inaccuracy of the pitches because human singing cannot be as exactly accurate as the kHz in a mechanical way. Therefore, the design of the application might affect the result of the mean score differences."

Complementariamente: cuestionario online de 8 ítems en Likert 1–5 (motivación, mejora, comparación con libro tradicional, nube, valoración por área y global).

### 4.6 Grupo control
**No hay grupo control**; cada usuario es su propio control (media inicial vs. media final).

### 4.7 Análisis estadístico
Sin pruebas inferenciales (sin t, sin p, sin tamaños de efecto): diferencias de medias y porcentajes de cambio. Resultados del cuestionario: medias 4.36 (motiva), 4.39 (mejora habilidades), 4.04 (mejor que el libro tradicional), 3.88 (nube), 4.24 (singing y clapping), 4.11 (feature), 4.38 (valoración global de 5).

### 4.8 Resultados principales (cifras exactas, Tabla 6)
| Área / nivel | Media inicial | Media final | Diferencia | % cambio |
|---|---|---|---|---|
| Clapping G1–3 | 24.91 | 30.94 | **+6.03** | 24.22 % |
| Clapping G4–5 | 34.83 | 39.37 | +4.54 | 13.02 % |
| Clapping G6–8 | 32.77 | 36.89 | +4.12 | 12.57 % |
| Singing G1–3 | 33.55 | 34.61 | +1.05 | 3.14 % |
| Singing G4–5 | 33.14 | 37.43 | **+4.29** | 12.93 % |
| Singing G6–8 | 23.15 | 25.85 | +2.70 | 11.67 % |
| Feature G1–3 | 33.13 | 40.34 | **+7.21** | 21.77 % |
| Feature G4–5 | 26.15 | 32.23 | +6.08 | 23.25 % |
| Feature G6–8 | 26.22 | 29.66 | +3.45 | 13.15 % |

Encuesta: "89.19% of users agreeing/strongly agreeing that Auralbook can motivate them to learn aural skills while 94.59% of users agreeing/strongly agreeing that Auralbook could enhance their aural skills."

### 4.9 Detalles de procedimiento trasladables
- Ética: "consent forms were signed by the human subjects when qualitative data were collected" (solo para las entrevistas; para el análisis de datos se declara "no ethical issues were required").
- Reglas explícitas de exclusión de registros inválidos (grabado por otra persona, varias personas a la vez, interrupciones ambientales, etc.) — modelo útil para limpiar logs del juego.
- Aprendizaje combinado (*blended learning*) en clases individuales de piano; la app usada como práctica entre clases.
- Riesgo señalado por los docentes: sobreuso de dispositivos y monitorización por padres ("The monitoring process becomes an issue for parents and teachers").
- La app da feedback inmediato (marca errores en la notación) — el equivalente al feedback por dimensión (altura vs. ataque) del evaluador de la tesis.

---

## 5. Aplicación web PUCE Ibarra — Fernández Guerrero (2025)

**Archivo:** `Trabajo de Titulación - Tecnología _ Fernández Guerrero Adrián Daniel.md`

### 5.1 Referencia completa
Fernández Guerrero, Adrián Daniel (2025). *Desarrollo de una aplicación web para el entrenamiento auditivo y enseñanza musical para miembros del Club de Música de la PUCE Ibarra*. Trabajo de Integración Curricular previo al título de Tecnólogo Superior en Desarrollo de Software, PUCE TEC – Pontificia Universidad Católica del Ecuador, Ibarra. Tutor: Mgs. Juan Carlos Armas Cárdenas. Septiembre de 2025.

### 5.2 Diseño
**Mixto (cuantitativo–cualitativo), exploratorio–descriptivo, corte transversal, no experimental**:

> "**Exploratorio – Descriptivo con corte transversal (no experimental)**."

Es un estudio de **relevamiento de necesidades y aceptación** de un prototipo, no una validación de eficacia con pretest/postest. La "Ruta Metodológica" (Tabla 2) *plantea* para la pregunta "¿Cómo influye una aplicación web interactiva en el desarrollo de habilidades auditivas y lectura musical?" un método **"Cuasi-experimental"** con técnica "Prueba piloto y evaluación pre y post uso" e indicador "Mejora en puntajes de pruebas auditivas y de lectura musical", pero **el documento no reporta resultados pre/post ni grupo control**: los resultados presentados son solo encuestas y entrevistas, más una mención de una fase piloto.

### 5.3 Población y muestra
- Población: "aproximadamente **20** estudiantes que integran activamente el Club de Música de la PUCE Ibarra".
- Muestra: "**15** estudiantes, obtenida mediante un muestreo no probabilístico por conveniencia", con representación de niveles básico, intermedio y avanzado; más 1 docente (Ing. Alex Santacruz, director del Club).
- Sin embargo, el capítulo de resultados dice: "A partir de la encuesta aplicada a **36** participantes interesados en la herramienta digital", y las conclusiones mencionan "La fase piloto con **8–10** estudiantes". **Discrepancia interna** entre población (20), muestra (15), N de encuesta (36) y piloto (8–10).
- Nivel académico: estudiantes universitarios no formales (club extracurricular); edades no constan.

### 5.4 Duración de la intervención
**No consta una intervención con duración definida** (diseño transversal, "un único momento temporal"). La fase piloto se menciona sin duración ni frecuencia.

### 5.5 Instrumentos de pretest y postest
**No se aplicaron pretest ni postest de habilidades musicales** (dictado, repentización u otros): no hay puntuaciones musicales en el documento. Instrumentos realmente aplicados:
- **Encuesta** de 12 ítems Likert 1–5 (Google Forms) sobre claridad, utilidad pedagógica, motivación por gamificación, lectura de notas/ritmos, organización de contenidos, tamaño de piloto y métricas.
- **Entrevista semiestructurada** de 8 preguntas a 1 estudiante (ES-1) y **entrevista** de 6 preguntas al docente (AS-1).
- Calificación de pruebas musicales: **no aplica** (no se realizaron).

### 5.6 Grupo control
**No hay grupo control.**

### 5.7 Análisis estadístico
Solo descriptivo: "frecuencias, porcentajes, medidas de tendencia central y dispersión". **Sin pruebas inferenciales, sin valores p, sin tamaños de efecto.**

### 5.8 Resultados principales (cifras exactas)
- 83,3 % considera clara la explicación de la idea (63,9 % "Totalmente de acuerdo" + 19,4 % "De acuerdo").
- 77,8 % valora la división de contenidos (notas, ritmo, intervalos, juegos).
- 80,6 % califica como atractivos y útiles los "juegos musicales".
- 83,3 % opina que serviría para mejorar la lectura de notas y ritmos; 83,4 % pide lecciones específicas de ritmo.
- 80,5 % aprueba "medir el tiempo dedicado y la cantidad de ejercicios acertados" como métrica.
- Solo **55,6 %** considera suficiente un piloto de 5–10 personas (33,3 % neutral) — los autores recomiendan ampliarlo.
- Discrepancias internas entre el texto de síntesis y las tablas: el texto afirma "88,9 % coincide en la utilidad de revisar ejemplos" (la Tabla 4 suma 66,7 % de acuerdo) y "97,2 % aprueba la combinación de teoría con ejercicios" (la Tabla 5 suma 77,8 %). Se reportan los porcentajes de las tablas como fuente primaria.
- Entrevistas: la estudiante pide "5–7 min de teoría y 20–25 min de ejercicios; notificaciones diarias y rachas tipo Duolingo", ritmos locales (bomba, sanjuanito) y acceso gratuito multiplataforma; el coordinador pide niveles (principiante/medio/avanzado) alineados con el programa de diplomado y ejercicios adaptativos gamificados.

### 5.9 Detalles de procedimiento trasladables
- **Consentimiento informado**: "Documentos de consentimiento informado: Formularios físicos o digitales firmados por los participantes previo al inicio de las entrevistas o encuestas" (único antecedente que lo documenta).
- Normativas de encuesta y entrevista (textos de presentación estandarizados).
- Estructura de sesión corta sugerida por los usuarios: 5–7 min de teoría + 20–25 min de ejercicios.
- Métricas de uso aceptadas por los participantes: tiempo de práctica y ejercicios acertados (80,5 %).
- Gamificación con rachas y notificaciones diarias (estilo Duolingo), contenidos culturalmente locales.
- La propia tesis identifica el vacío que ocupa esta propuesta: "Casi nulos estudios controlados en contextos universitarios no formales latinoamericanos" y "Muestras pequeñas (n < 50) o limitadas a contextos controlados de laboratorio".

---

## Tabla comparativa resumen

| Dimensión | 1. Troubadour (2020) | 2. Chen & Li (2025) | 3. An (2025) | 4. Chen/Auralbook (2014) | 5. Fernández (2025) |
|---|---|---|---|---|---|
| Diseño | A/B, solo postest | Cuasi-exp. pretest–posttest + control | Cuasi-exp. pretest–posttest + control | Mixto observacional, sin control | Mixto exploratorio, transversal |
| N total | 33 (19/14) | 60 (30/30) de 120 | 67 (34/33) | 73 encuesta + 196 registros + 2 docentes | 15 (o 36 encuestados) + 1 docente |
| Nivel | 1.º y 2.º año conservatorio | 1.º año pregrado música | 1.º año pregrado música | Alumnos ABRSM G1–8 | Club universitario no formal |
| Duración | 1 mes (2 usos en clase + casa) | 8 semanas, 90 min/sem, postest semana 9 | 10 semanas (1+8+1), 2×90 min/sem | 6 meses de uso voluntario | Sin intervención definida |
| Pruebas | Examen de intervalos (piano + papel) | Lectura a primera vista (2×30) + dictado melódico (2×40) | Altura, ritmo/pulso, timbre (formato no consta) | Puntuaciones de la app (clapping/singing/feature) | Ninguna prueba musical |
| Calificación | Docentes (rúbrica no consta) | 2 docentes ≥5 años, rúbrica 0–30/0–40 | No consta | Automática (app) | No aplica |
| Control | Dictado tradicional en papel | Piano + pizarra (misma carga) | Método tradicional | No hay | No hay |
| Estadística | Mann-Whitney U + aleatorización (5 000) | t independiente + Cohen's d (d = -0.78 dictado) | t pareada + t independiente | Descriptivos | Descriptivos |
| Resultado clave | +9.2 pp en 1.º año (69.8 vs 60.6); n. s. | Dictado post 34.4 vs 32.3, p < 0.01, d = 0.78 | Altura +8.47 vs +5.32, p = 0.028 | Clapping G1–3 +6.03; feature G1–3 +7.21 | 80,6 % aceptación de gamificación |
| Consentimiento | No consta | No consta | No consta | Sí (entrevistas) | Sí (formularios firmados) |

---

# Recomendación de diseño del estudio de validación del videojuego

Propuesta concreta para el videojuego web multijugador de **dictado melódico** y **repentización** con evaluación automática (generador procedural, evaluador de similitud por F1 de altura/ataque y transcripción de voz en el navegador). Cada elemento indica su procedencia; los apartados marcados **[APORTE ORIGINAL]** no están en la literatura revisada.

## A. Diseño y cronograma
- **Diseño cuasi-experimental pretest–posttest con grupo control, sin asignación aleatoria (clases naturales)** — Chen & Li (2025): *"a pretest-posttest design without random assignment"*; An (2025) repite el diseño y añade control de línea base.
- **8 semanas de intervención, con postest en la semana 9** — Chen & Li (2025): *"eight weeks of sight-singing and ear-training instruction as well as a pre-test and a post-test"*.
- **2 sesiones por semana, 90 minutos en total semanal** — Chen & Li (2025): *"Two classes were arranged per week for a total of 90 minutes"*; An (2025): *"two sessions per week, each lasting 90 minutes"*.
- **Uso del juego fuera de clase libre, sin restricciones ni obligación, pero registrado** — Troubadour (2020): *"allowed to use the platform at home without any time restrictions or obligations"*; complementado con **tareas breves tras cada sesión** — An (2025): *"After each class, specific assignments were given, and students completed the training outside of class"*.
- **Estructura interna de sesión corta (opcional para prácticas autónomas): 5–7 min de teoría + 20–25 min de ejercicios** — Fernández (2025), entrevista ES-1.
- **Prueba piloto previa del protocolo con 5–10 participantes antes del estudio definitivo** — Fernández (2025) (aunque su encuesta muestra reservas: solo 55,6 % confía en pilotos de 5–10 personas, por lo que el piloto debe ser solo de procedimiento, no de resultados).

## B. Población y muestra
- **Estudiantes de primer año de formación musical (o de nivel inicial/intermedio en contextos no formales)** — Chen & Li (2025) y An (2025) usan "first-year music students"; la justificación de elegir principiantes está en Troubadour (2020), donde el efecto se concentró en 1.º año: *"the platform proves useful to speed up the learning process among the first-year students"* (69.8 % vs 60.6 %; en 2.º año solo ~1 %).
- **Mínimo 30 estudiantes por grupo (60 en total), estimados con análisis a priori en G\*Power** — Chen & Li (2025): *"the study needs a minimum of group 1 or 30 and group 2 of 30, for which total of 60 samples"* (dos colas, α = 0.05, potencia 0.95).
- **Equivalencia de grupos por género y por medias de pretest** — Chen & Li (2025) seleccionó clases naturales *"with a similar ratio of male and female students and to meet similar average scores in the pre-test"*.
- **Si la muestra real es pequeña (club/conservatorio), prever análisis no paramétricos** — Troubadour (2020) trabajó con N = 19/14 y usó Mann-Whitney U + test de aleatorización.
- **[APORTE ORIGINAL]** Calcular el tamaño muestral con el **tamaño de efecto observado en la variable más cercana (dictado melódico, d = 0.78; Chen & Li 2025)** y reportarlo explícitamente (en Chen & Li el efecto del cálculo G\*Power no aparece numérico en el archivo). Ningún antecedente dimensiona la muestra a partir del efecto del dictado.

## C. Instrumentos de pretest y postest
Los mismos instrumentos en ambas mediciones, alineados con las dos actividades del juego (rondas alternadas de dictado y repentización):

1. **Dictado melódico escrito: 2 melodías × 20 puntos = 40 puntos** (bandas: 32–40 Excelente, 25–31 Notable, 18–24 Aprobado, 11–17 Necesita mejorar, 0–10 Insatisfactorio) — Chen & Li (2025): *"For scoring, melodic dictation includes two melodies, each worth 20 points"*.
2. **Repentización (lectura a primera vista cantada): 2 melodías × 30 puntos**, desglosadas en **exactitud de altura** y **exactitud rítmica** (escala 0–30 con las mismas bandas) — Chen & Li (2025): *"Each melodic was worth 30 points, which were awarded according to the accuracy of sight-singing rhythm and pitch"*.
3. **Dictado de intervalos en formato convencional (piano + papel) como criterio externo** — Troubadour (2020): *"the teacher playing the melodic sequences on a piano, while the students wrote their responses on paper"*. Sirve para comprobar que la mejora en el juego se traslada al formato tradicional de examen (validez ecológica).
4. **Calificación humana por 2 docentes con ≥ 5 años de experiencia, promediada, y los mismos calificadores en pretest y postest** — Chen & Li (2025): *"The sight-singing score is scored by two teachers, and the average score is the candidate's score… the same two teachers will be used to score the pre-test and post-test"*.
5. **Escalado de dificultad entre pretest y postest** (postest con intervalos de 4.ª, 5.ª y 6.ª y ritmos con tresillos y semicorcheas; pretest sin alteraciones) — Chen & Li (2025).
6. **Registro automático del juego**: F1 de altura y F1 de ataque por ronda, tiempo por ronda, número de ejercicios completados, nivel alcanzado — Troubadour (2020) registró tiempo y puntos por ejercicio (*"the average time needed to complete an exercise gradually decreased, and the average points collected per game increased"*) y Fernández (2025) valida estas métricas con los usuarios (80,5 % aprueba medir *"tiempo dedicado y cantidad de ejercicios acertados"*).
7. **Cuestionario de aceptación y motivación tipo Likert 1–5** — Troubadour (2020) (cuestionario de 24 ítems sobre usabilidad, gamificación, frustración y continuidad de uso), Auralbook (Chen 2014; 8 ítems, medias 4.36–4.38) y Fernández (2025; 12 ítems). Añadir una pregunta abierta tipo Troubadour (*"How often did you use the application at home (h/week)?"*).
8. **Entrevistas semiestructuradas a docentes** (guía de 4–6 preguntas sobre motivación, mejora de habilidades y aprendizaje combinado) — Chen (2014) y Fernández (2025).
9. **[APORTE ORIGINAL — validación del evaluador automático]** Correlacionar las puntuaciones automáticas del juego (F1 altura/F1 ataque) con las calificaciones humanas de los docentes (ítem 4). Ningún antecedente lo hace: Auralbook auto-califica pero su autor advierte que *"the design of the application might affect the result of the mean score differences"*, y Chen & Li califican solo con humanos. Este análisis de **validez de criterio** del evaluador por similitud es la contribución metodológica central de la tesis.

## D. Grupo control
- **Enseñanza tradicional con piano y pizarra, con los mismos materiales, contenidos, ritmo de avance y carga horaria** — Chen & Li (2025): *"The sight-singing and ear-training teaching materials, teaching content, teaching progress, and teaching time of the control group and the experimental group were the same"*; An (2025) usa igualmente métodos tradicionales.
- **Además, dictado convencional con secuencias pregrabadas resueltas en papel** — Troubadour (2020): *"playing the prerecorded exercises and solving them on paper"*.
- El grupo control no usa el juego durante el estudio; acceso diferido al finalizar (compensación ética). **[APORTE ORIGINAL]**: ningún antecedente reporta compensación del grupo control.

## E. Análisis estadístico
- **Descriptivos** (media, mediana, DE, EE) por grupo y medición — Chen & Li (2025).
- **Verificación de supuestos**: normalidad con Shapiro-Wilk + Q-Q, homogeneidad con Levene — Chen & Li (2025).
- **t de Student para muestras independientes** sobre el postest (y sobre las puntuaciones de cambio), con **Cohen's d e IC del 95 %** — Chen & Li (2025): dictado postest *"t (58) = -3.04, p< 0.01, 95% confidence interval [-3.43, -0.70], Cohen's d = -0.78"*.
- **t pareada intra-grupo** (pre vs. post en cada grupo) — An (2025).
- **Pretest de equivalencia** entre grupos (t independiente sobre el pretest; An obtuvo p = 0.213 / 0.509 / 0.633 antes de interpretar los resultados).
- **Si N < 30 por grupo**: Mann-Whitney U + **test de aleatorización con 5 000 réplicas** — Troubadour (2020).
- **Criterios de referencia para la discusión**: diferencia esperable ~3 puntos en dictado sobre 40 (34.4 vs 32.3; Chen & Li 2025) y ~3.5 puntos en lectura sobre 60 (50.4 vs 46.9; Chen & Li 2025), o ~9 pp en exámenes convencionales (Troubadour 2020: 69.8 % vs 60.6 %).
- **[APORTE ORIGINAL]** ANCOVA con el pretest como covariable (más potencia que la diferencia de ganancias con N ≈ 30/30), **corrección por comparaciones múltiples** (se miden 3 variables: dictado, altura de repentización, ritmo de repentización) y **análisis de potencia a posteriori**. Ningún antecedente aplica ANCOVA ni corrige por multiplicidad.

## F. Aspectos de procedimiento y ética
- **Consentimiento informado firmado por todos los participantes** — Fernández (2025): *"Formularios físicos o digitales firmados por los participantes previo al inicio de las entrevistas o encuestas"*; Chen (2014) para entrevistas: *"consent forms were signed by the human subjects"*. Los otros tres antecedentes **no lo documentan**: formalizarlo es un valor añadido.
- **Reglas explícitas de exclusión de registros inválidos** para los datos del juego (sesiones interrumpidas, registros por otra persona, etc.) — Chen (2014).
- **Ejercicios por sesión**: Troubadour (2020) define un ejercicio como 5 secuencias, 2 minutos por secuencia y 2–5 intentos; recomiendo 10–15 minutos de juego por sesión dentro de los 45 min de clase, más 20–25 min autónomos (Fernández 2025).
- **Gamificación**: insignias por exactitud/continuidad/velocidad y ranking — Troubadour (2020) y Fernández (2025, *"rachas tipo Duolingo"*). **Precaución**: Troubadour encontró que *"many students did not approve of the public ranking of their performance"* → el ranking debe ser opcional/privado. También: ningún estudiante de Troubadour alcanzó la insignia de 7 días seguidos → las rachas largas no deben ser el eje motivador.
- **Modo multijugador**: incluirlo como condición experimental separada (ver apartado G).

## G. Aportes originales de esta tesis (NO documentados en la literatura revisada)
1. **Validación del evaluador automático por similitud** (correlación F1 altura/ataque vs. jueces humanos, sensibilidad/especificidad por caso límite). Ningún antecedente valida su evaluador; Chen (2014) incluso reconoce la incertidumbre de su detector de alturas.
2. **Repentización cantada evaluada automáticamente por transcripción de voz en el navegador** (tracker DSP). Chen & Li (2025) evalúan sight-singing solo con docentes; Auralbook graba canto pero sin validación publicada. La tolerancia específica del juego (50 ms en dictado, 150 ms en canto, según el capítulo IV de la tesis) no tiene antecedente en los archivos.
3. **Efecto del modo multijugador/competitivo en tiempo real**: Troubadour (2020) implementó el modo multiplayer pero *"this functionality is available in the platform, but was not evaluated in this study"*.
4. **Prueba de retención diferida** (postest a las 4–8 semanas de finalizada la intervención): ningún antecedente la incluye; Chen & Li (2025) y An (2025) la recomiendan explícitamente como trabajo futuro (*"Extending the study period to cover an entire academic semester or year would allow for a more thorough investigation into the long-term effects"*).
5. **Contexto latinoamericano y en español, en educación musical no formal**: Fernández (2025) identifica el vacío (*"Casi nulos estudios controlados en contextos universitarios no formales latinoamericanos"*) pero su propio trabajo es transversal y sin grupo control; el estudio propuesto sería el primero con control en ese contexto.
6. **Contenidos localizados** (ritmos andinos/ecuatorianos: bomba, sanjuanito según Fernández 2025) como variable de diseño instruccional — no evaluados en ningún antecedente.
7. **Enfoque por dimensiones del error** (altura vs. ataque) como feedback pedagógico medible: Auralbook marca errores en la notación pero no cuantifica la dimensión; propongo medir si el feedback por dimensión mejora la corrección en la ronda siguiente (variable proceso, no medida en ningún antecedente).

## H. Riesgos y límites a declarar (según los antecedentes)
- Grupos pequeños → poca potencia (Troubadour: significación no alcanzada con N = 5–13 por celda).
- Contaminación entre grupos por clases naturales (An 2025).
- Efecto del dominio tecnológico del docente sobre los resultados (Chen & Li 2025, limitación declarada).
- Duración corta: 8 semanas pueden no captar retención (Chen & Li 2025).
- Sesgo de aceptación por novedad del juego (medir con cuestionario de motivación + uso real registrado).

---

## Notas sobre discrepancias detectadas en los archivos (no resolubles con la información disponible)
1. **An (2025)**: p del timbre = 0.098 (texto) vs. 0.025 (Figura 10); mejoras de la conclusión (6.1 y 8.7 puntos) vs. las del apartado de resultados (8.47 y 7.95).
2. **Chen & Li (2025)**: t de tono postest = -2.52 (tabla) vs. -2.62 (texto); dictado postest 34.4/32.3 (tabla) vs. 34.1/32.7 (discusión); tabla de edades con "youngest being 13 (21.7%)" (aparente errata por 18).
3. **Fernández (2025)**: N = 20 (población) vs. 15 (muestra) vs. 36 (encuesta) vs. 8–10 (piloto); porcentajes del texto de síntesis (88,9 %; 97,2 %) vs. tablas (66,7 %; 77,8 %).
4. **Troubadour (2020)**: el enunciado del Mann-Whitney del 1.º año ("the probability of distribution difference was at 0.17 (p = 0.1, U = 8)") mezcla probabilidad y p de forma ambigua; se transcribe literalmente.

## Supuestos de este informe
- Se asume que la validación futura se hará en un contexto universitario/conservatorio de nivel inicial, similar a los antecedentes 2 y 3; si el contexto fuera un club no formal (como el antecedente 5), mantener el diseño de Chen & Li con el análisis de respaldo de Troubadour para muestras pequeñas.
- No se consultaron fuentes fuera de los cinco archivos; los datos citados de Nair et al. (2024), Schüler (2021) u otros estudios mencionados *dentro* de los archivos se recogen solo como contexto secundario y con la información que dan los propios archivos.
