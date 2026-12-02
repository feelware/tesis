#!/usr/bin/env node
// Validación con voz cantada real (tesis, secciones 3.5 y 4.10.5).
//
// Orquesta una sesión de juego automatizada en la que lo único manual es la
// voz del usuario: dos sesiones de navegador con cuentas de jugador —una de
// ellas accedida mediante un túnel público, en las mismas condiciones de red
// que un usuario remoto— y una sesión docente de observación. Las tomas de
// repentización se graban con el micrófono real desde la propia aplicación; las
// respuestas de dictado se generan automáticamente como variaciones
// controladas de la melodía recibida.
//
// Uso:
//   1. Levantar la aplicación con su base de datos (npm run dev).
//   2. npm run mic:validation
//   3. Seguir las indicaciones: pulsar ENTER antes de cada toma y cantar.
//
// Variables opcionales:
//   LOCAL_URL   URL local de la aplicación (por defecto http://localhost:3000)
//   TUNNEL_URL  URL pública https de la aplicación. Si se omite, se abre un
//               túnel automáticamente con cloudflared.
//   ADMIN_EMAIL / ADMIN_PASSWORD  credenciales del administrador, para abrir la
//               sesión docente (por defecto admin@example.com / admin123).
//   MIC_VALIDATION_OUT  carpeta de salida (por defecto /tmp/mic-validation).
//   GAMES  número de partidas (por defecto 6, todas con la mínima cantidad de
//          rondas: una de repentinización con toma real y una de dictado).
//   DIFFICULTY  dificultad de las partidas (low, medium o high; por defecto low).
//   AUTO=1  modo de ensayo sin intervención vocal (para probar el flujo).

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const LOCAL_URL = (process.env.LOCAL_URL ?? "http://localhost:3000").replace(/\/$/, "");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const PASSWORD = "voz-real-2026";
// El protocolo se concentra en dificultad baja (melodías cantables) y repite
// partidas de dos rondas para acumular interpretaciones: ver tesis §3.5.
const GAMES = Number.parseInt(process.env.GAMES ?? "6", 10);
const DIFFICULTY = process.env.DIFFICULTY ?? "low";
const DIFFICULTY_LABEL = { low: "baja", medium: "media", high: "alta" };
const PLAYERS = [
  { key: "a", email: "voz-a@tesis.local", name: "Jugador A" },
  { key: "b", email: "voz-b@tesis.local", name: "Jugador B" },
];
const OUT_DIR = resolve(process.env.MIC_VALIDATION_OUT ?? "/tmp", "mic-validation");
const SR = 22050;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (message) => console.log(`\n${message}`);

// ---------------------------------------------------------------- HTTP -----

class Api {
  constructor(baseUrl) {
    this.base = baseUrl.replace(/\/$/, "");
    this.token = "";
  }

  async request(path, { method = "GET", body } = {}) {
    const headers = {};
    if (this.token) headers.authorization = `JWT ${this.token}`;
    let payload;
    if (body !== undefined) {
      headers["content-type"] = "application/json";
      payload = JSON.stringify(body);
    }
    const res = await fetch(this.base + path, { method, headers, body: payload });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const match = /payload-token=([^;]+)/.exec(setCookie);
      if (match) this.token = match[1];
    }
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, json };
  }

  async ensureAccount(email, password, name) {
    await this.request("/api/users", { method: "POST", body: { email, password, name } });
    const login = await this.request("/api/users/login", { method: "POST", body: { email, password } });
    if (!login.ok) {
      throw new Error(`No se pudo iniciar sesión como ${email}: ${JSON.stringify(login.json)}`);
    }
    return login.json.user;
  }

  roomState(roomId) {
    return this.request(`/api/rooms/${roomId}`);
  }

  submit(roomId, response) {
    return this.request(`/api/rooms/${roomId}/submit`, {
      method: "POST",
      body: { response, recordingId: null },
    });
  }
}

// ---------------------------------------------------------- audio (WAV) ----

const midiToHz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const melodyDurationSeconds = (melody) => {
  const last = melody.notes.reduce(
    (max, note) => Math.max(max, note.onsetBeats + note.durationBeats),
    0,
  );
  return 0.6 + (last * 60) / melody.tempoBpm + 0.6;
};

const renderMelodyWav = (melody, outPath) => {
  const seconds = melodyDurationSeconds(melody);
  const total = Math.ceil(seconds * SR);
  const audio = new Float32Array(total);
  const harmonics = [
    [1, 0.5],
    [2, 0.22],
    [3, 0.1],
  ];
  for (const note of melody.notes) {
    const start = 0.6 + (note.onsetBeats * 60) / melody.tempoBpm;
    const dur = (note.durationBeats * 60) / melody.tempoBpm;
    const hz = midiToHz(note.midiPitch);
    const s = Math.floor(start * SR);
    const e = Math.min(total, Math.floor((start + dur * 0.92) * SR));
    for (let i = s; i < e; i += 1) {
      const t = (i - s) / SR;
      const attack = Math.min(1, t / 0.03);
      const release = Math.min(1, (e - i) / SR / 0.06);
      let v = 0;
      for (const [mult, gain] of harmonics) {
        v += gain * Math.sin(2 * Math.PI * hz * mult * t);
      }
      audio[i] += attack * release * v * 0.55;
    }
  }
  const pcm = Buffer.alloc(44 + total * 2);
  pcm.write("RIFF", 0);
  pcm.writeUInt32LE(36 + total * 2, 4);
  pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write("data", 36);
  pcm.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i += 1) {
    const v = Math.max(-1, Math.min(1, audio[i]));
    pcm.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(outPath, pcm);
  return { path: outPath, seconds };
};

const AUDIO_PLAYERS = [
  { cmd: "paplay", args: (p) => [p] },
  { cmd: "aplay", args: (p) => ["-q", p] },
  { cmd: "ffplay", args: (p) => ["-nodisp", "-autoexit", "-loglevel", "quiet", p] },
  { cmd: "play", args: (p) => ["-q", p] },
];

const detectAudioPlayer = () =>
  AUDIO_PLAYERS.find(
    (player) =>
      spawnSync(player.cmd, ["--version"], { stdio: "ignore", timeout: 3000 }).error ===
      undefined,
  ) ?? null;

const startLoop = (audioPlayer, wavPath) => {
  let stopped = false;
  let child = null;
  const run = () => {
    if (stopped) return;
    child = spawn(audioPlayer.cmd, audioPlayer.args(wavPath), { stdio: "ignore" });
    child.on("exit", () => {
      if (!stopped) setTimeout(run, 400);
    });
  };
  run();
  return {
    stop() {
      stopped = true;
      if (child) child.kill();
    },
  };
};

const playOnce = (audioPlayer, wavPath) =>
  new Promise((done) => {
    const child = spawn(audioPlayer.cmd, audioPlayer.args(wavPath), { stdio: "ignore" });
    child.on("exit", () => done());
  });

// ------------------------------------------------------------- variación ---

const makeRng = (seedInit) => {
  let seed = seedInit;
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
};

// Variaciones controladas sobre la melodía recibida, para que las respuestas
// automáticas de dictado tengan el aspecto de una transcripción humana.
const varyResponse = (notes, gridBeats, seed) => {
  const rng = makeRng(seed);
  const out = [];
  for (const note of notes) {
    const roll = rng();
    if (roll < 0.05) continue; // nota omitida
    const shifted = roll > 0.93 ? (rng() < 0.5 ? -1 : 1) * (rng() < 0.6 ? 1 : 2) : 0;
    const onsetJitter = rng() < 0.08 ? (rng() < 0.5 ? -gridBeats : gridBeats) : 0;
    out.push({
      midiPitch: note.midiPitch + shifted,
      onsetBeats: Math.max(0, note.onsetBeats + onsetJitter),
      durationBeats: note.durationBeats,
    });
    if (rng() < 0.06) {
      out.push({
        midiPitch: note.midiPitch + (rng() < 0.5 ? 1 : -1),
        onsetBeats: note.onsetBeats + gridBeats,
        durationBeats: Math.min(note.durationBeats, gridBeats),
      });
    }
  }
  return out.sort((x, y) => x.onsetBeats - y.onsetBeats);
};

// ---------------------------------------------------------------- túnel ----

const probeTunnel = async (url) => {
  let lastError = "";
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const get = await fetch(`${url}/api/users/me`, {
        headers: { accept: "application/json" },
      });
      const post = await fetch(`${url}/api/rooms`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      const okGet = get.status > 0 && get.status < 500;
      const okPost = post.status > 0 && post.status < 500 && post.status !== 408;
      if (okGet && okPost) return true;
      lastError = `GET ${get.status} / POST ${post.status}`;
    } catch (error) {
      lastError = error.cause?.code ?? error.message;
    }
    await sleep(3000);
  }
  console.log(`    última causa de rechazo del túnel: ${lastError}`);
  return false;
};

const ensureCloudflared = async () => {
  const cached = resolve(process.env.HOME ?? "/tmp", ".cache/mic-validation/cloudflared");
  const candidates = [process.env.CLOUDFLARED_BIN, "cloudflared", cached].filter(Boolean);
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ["--version"], { stdio: "ignore", timeout: 5000 });
    if (probe.error === undefined) return candidate;
  }
  console.log("Descargando cloudflared…");
  mkdirSync(resolve(cached, ".."), { recursive: true });
  const download = spawnSync(
    "curl",
    [
      "-fsSL",
      "-o",
      cached,
      "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64",
    ],
    { stdio: "ignore", timeout: 180000 },
  );
  if (download.error === undefined && download.status === 0) {
    spawnSync("chmod", ["+x", cached], { stdio: "ignore" });
    return cached;
  }
  return null;
};

const startTunnel = async () => {
  if (process.env.TUNNEL_URL) {
    const url = process.env.TUNNEL_URL.replace(/\/$/, "");
    return (await probeTunnel(url)) ? { url, stop: () => {} } : null;
  }
  const port = new URL(LOCAL_URL).port || "3000";
  for (let round = 0; round < 3; round += 1) {
    if (round > 0) {
      console.log(`  · reintentando el túnel (intento ${round + 1}/3)…`);
      await sleep(45000);
    }
    const attempts = [];
    const cloudflaredBin = await ensureCloudflared();
    if (cloudflaredBin) {
      attempts.push(() => {
        const child = spawn(cloudflaredBin, ["tunnel", "--url", `http://localhost:${port}`], {
          stdio: ["ignore", "ignore", "pipe"],
        });
        return { child, pattern: /https:\/\/[a-z0-9-]+\.trycloudflare\.com/ };
      });
    }
    for (const attempt of attempts) {
      const { child, pattern } = attempt();
      let debug = "";
      const url = await new Promise((resolveUrl) => {
        let buffer = "";
        const onData = (chunk) => {
          buffer += chunk.toString();
          debug = buffer.slice(-600);
          const match = pattern.exec(buffer);
          if (match) resolveUrl(match[0]);
        };
        child.on("error", () => resolveUrl(null));
        child.stdout?.on("data", onData);
        child.stderr?.on("data", onData);
        child.on("exit", () => resolveUrl(null));
        setTimeout(() => resolveUrl(null), 45000);
      });
      console.log(`  · candidato de túnel: ${url ?? "(sin URL)"}`);
      if (!url && debug.trim()) console.log(`    salida del túnel: ${debug.trim().split("\n").slice(-3).join(" | ")}`);
      if (url) {
        const ok = await probeTunnel(url);
        console.log(`  · validación GET+POST del túnel: ${ok ? "correcta" : "fallida"}`);
        if (ok) {
          return {
            url: url.replace(/\/$/, ""),
            stop: () => child.kill(),
          };
        }
      }
      child.kill();
    }
  }
  return null;
};

// -------------------------------------------------------------- navegador --

const launchPlayer = async (url, origin) => {
  const fakeMic = process.env.FAKE_MIC === "1";
  const browser = await chromium.launch({
    headless: false,
    args: [
      "--window-size=1150,860",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      ...(fakeMic
        ? ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"]
        : []),
    ],
  });
  const context = await browser.newContext({ viewport: { width: 1100, height: 820 } });
  await context.setExtraHTTPHeaders({ "bypass-tunnel-reminder": "1" });
  await context.grantPermissions(["microphone"], { origin });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const continueLink = page.getByText(/click to continue|continue/i).first();
  if (await continueLink.isVisible().catch(() => false)) {
    await continueLink.click();
    await page.waitForLoadState("domcontentloaded").catch(() => {});
  }
  return { browser, context, page };
};

const setSessionCookie = async (context, api) => {
  if (!api.token) return;
  const url = new URL(api.base);
  await context.addCookies([
    {
      name: "payload-token",
      value: api.token,
      domain: url.hostname,
      path: "/",
      httpOnly: true,
      secure: url.protocol === "https:",
    },
  ]);
};

// Establece la sesión de cada ventana. Primero inyecta la cookie del token
// obtenido por API (una sola cookie; dos cookies `payload-token` rompen la
// autenticación de Payload). Si el lobby no aparece, limpia las cookies e
// inicia sesión con el formulario de la aplicación.
const ensureLoggedIn = async ({ context, page }, email, password) => {
  const lobbyButton = page.getByRole("button", { name: "Crear sala" });
  const waitLobby = () =>
    lobbyButton
      .waitFor({ timeout: 45000 })
      .then(() => true)
      .catch(() => false);
  if (await waitLobby()) return;
  await context.clearCookies();
  const loginButton = page.getByRole("button", { name: "Iniciar sesión", exact: true });
  await page.reload({ waitUntil: "domcontentloaded" });
  await loginButton.waitFor({ timeout: 45000 });
  await page.getByLabel(/Correo/).fill(email);
  await page.getByLabel(/Contraseña/).fill(password);
  await loginButton.click();
  if (await waitLobby()) return;
  const detail = await page
    .evaluate(() => document.body?.innerText?.slice(0, 300) ?? "")
    .catch(() => "(página no disponible)");
  throw new Error(`No se pudo abrir la sesión de ${email}: ${JSON.stringify(detail)}`);
};

// ----------------------------------------------------------------- tomas ---

const waitDone = async (verifyDone, page, timeoutMs) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await page.getByText(/Respuesta enviada/).isVisible().catch(() => false)) return true;
    try {
      if (await verifyDone()) return true;
    } catch {
      // sin conexión momentánea; se reintenta
    }
    await sleep(1000);
  }
  return false;
};

const performTake = async ({ rl, page, audioPlayer, wav, label, auto, verifyDone }) => {
  for (let failures = 0; ; failures += 1) {
    const startButton = page.getByRole("button", { name: "Iniciar grabación" });
    try {
      await startButton.waitFor({ timeout: 60000 });
    } catch {
      const detail = await page
        .evaluate(() => document.body?.innerText?.slice(0, 400) ?? "")
        .catch(() => "(página no disponible)");
      console.log(`  ✖ no aparece el ejercicio en: ${label}. Estado: ${JSON.stringify(detail)}`);
      return false;
    }
    const loop = startLoop(audioPlayer, wav.path);
    if (auto) {
      console.log(`\n▶ ${label} (modo ensayo automático)`);
      await sleep(2000);
    } else {
      await rl.question(
        `\n▶ ${label}\n  La melodía se reproduce en bucle. Ponte los audífonos.\n  Pulsa ENTER cuando vayas a cantar (se grabará la toma completa). `,
      );
    }
    loop.stop();
    await startButton.click();
    const cue = playOnce(audioPlayer, wav.path);
    await sleep(wav.seconds * 1000 + 1200);
    await page.getByRole("button", { name: "Detener grabación" }).click();
    await cue;
    await page.getByRole("button", { name: "Enviar respuesta" }).click();
    if (await waitDone(verifyDone, page, 180000)) {
      console.log("  ✔ toma registrada");
      return true;
    }
    const empty = await page
      .getByText(/No se detectaron notas/)
      .isVisible()
      .catch(() => false);
    await page
      .screenshot({ path: resolve(OUT_DIR, `fallo-toma-${Date.now()}.png`), fullPage: true })
      .catch(() => {});
    const detail = await page
      .evaluate(() => document.body?.innerText?.slice(0, 300) ?? "")
      .catch(() => "(página no disponible)");
    console.log(
      empty
        ? "\n  ✖ no se detectaron notas en la grabación; repetiremos la toma."
        : `\n  ✖ la toma no se envió; repetiremos la toma. Estado de la página: ${JSON.stringify(detail)}`,
    );
    if (auto && failures >= 1) return false;
    const retry = page.getByRole("button", { name: "Repetir grabación" });
    if (await retry.isVisible().catch(() => false)) {
      await retry.click();
      continue;
    }
    return false;
  }
};

const submitDictation = async ({ api, roomId, melody, gridBeats, seed, label }) => {
  const response = varyResponse(melody.notes, gridBeats, seed);
  const result = await api.submit(roomId, response);
  if (!result.ok) {
    throw new Error(`No se pudo enviar el dictado de ${label}: ${JSON.stringify(result.json)}`);
  }
  console.log(`  ✔ dictado automático enviado (${response.length} notas) — ${label}`);
};

// ------------------------------------------------------------------ main ---

const main = async () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const auto = process.env.AUTO === "1";
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const audioPlayer = detectAudioPlayer();
  if (!audioPlayer) {
    throw new Error("No se encontró un reproductor de audio (paplay, aplay, ffplay o play).");
  }

  const health = await fetch(LOCAL_URL).catch(() => null);
  if (!health || !health.ok) {
    throw new Error(`La aplicación no responde en ${LOCAL_URL}. Levántala antes de continuar.`);
  }

  console.log("=== Validación con voz cantada real ===");
  console.log(`Aplicación local: ${LOCAL_URL}`);
  console.log(`Reproductor de audio: ${audioPlayer.cmd}`);
  console.log(`Resultados en: ${OUT_DIR}`);

  const tunnel = await startTunnel();
  const remoteUrl = tunnel ? tunnel.url : LOCAL_URL;
  console.log(
    tunnel
      ? `Túnel público para la sesión del Jugador A: ${remoteUrl}`
      : "AVISO: no se pudo abrir un túnel; ambas sesiones usarán la URL local.",
  );

  const apiA = new Api(LOCAL_URL);
  const apiB = new Api(LOCAL_URL);
  const apiAdmin = new Api(LOCAL_URL);
  await apiA.ensureAccount(PLAYERS[0].email, PASSWORD, PLAYERS[0].name);
  await apiB.ensureAccount(PLAYERS[1].email, PASSWORD, PLAYERS[1].name);
  let adminLogin = await apiAdmin.request("/api/users/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  if (!adminLogin.ok) {
    console.log("Creando la cuenta de administración…");
    spawnSync("npm", ["run", "create:admin"], { stdio: "ignore" });
    adminLogin = await apiAdmin.request("/api/users/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
  }
  const haveTeacher = adminLogin.ok;
  if (!haveTeacher) {
    console.log("AVISO: no hay sesión docente disponible; se omite la vista de espectación.");
  }

  const apiRemoteA = new Api(remoteUrl);
  await apiRemoteA.ensureAccount(PLAYERS[0].email, PASSWORD, PLAYERS[0].name);

  const playerA = await launchPlayer(`${remoteUrl}/`, remoteUrl);
  await setSessionCookie(playerA.context, apiRemoteA);
  await playerA.page.reload({ waitUntil: "domcontentloaded" });
  await ensureLoggedIn(playerA, PLAYERS[0].email, PASSWORD);

  const playerB = await launchPlayer(`${LOCAL_URL}/`, LOCAL_URL);
  await setSessionCookie(playerB.context, apiB);
  await playerB.page.reload({ waitUntil: "domcontentloaded" });
  await ensureLoggedIn(playerB, PLAYERS[1].email, PASSWORD);

  const teacher = haveTeacher ? await launchPlayer(`${LOCAL_URL}/`, LOCAL_URL) : null;
  if (teacher) {
    await setSessionCookie(teacher.context, apiAdmin);
    await teacher.page.reload({ waitUntil: "domcontentloaded" });
    await ensureLoggedIn(teacher, ADMIN_EMAIL, ADMIN_PASSWORD);
  }

  const results = [];
  let takeSeed = 9100;

  try {
    for (let game = 1; game <= GAMES; game += 1) {
      const difficulty = DIFFICULTY;
      log(`━━━ Juego ${game}/${GAMES} · dificultad ${DIFFICULTY_LABEL[difficulty]} ━━━`);

      await playerA.page.goto(`${remoteUrl}/`, { waitUntil: "domcontentloaded" });
      await ensureLoggedIn(playerA, PLAYERS[0].email, PASSWORD);
      await playerB.page.goto(`${LOCAL_URL}/`, { waitUntil: "domcontentloaded" });
      await ensureLoggedIn(playerB, PLAYERS[1].email, PASSWORD);
      const created = await apiA.request("/api/rooms", { method: "POST" });
      if (!created.json.roomId) {
        throw new Error(`No se pudo crear la sala: ${JSON.stringify(created.json)}`);
      }
      const roomId = created.json.roomId;
      const code = created.json.code;
      console.log(`Sala creada: ${code} (${roomId})`);

      for (let round = 0; round < 3; round += 1) {
        for (const page of [playerA.page, playerB.page]) {
          await page.getByLabel("Código de la sala").fill(code);
          await page.getByRole("button", { name: "Unirse", exact: true }).click();
        }
        let joined = 0;
        for (let i = 0; i < 25; i += 1) {
          const state = await apiA.roomState(roomId);
          joined = state.json.room?.participants?.length ?? 0;
          if (joined === 2) break;
          await sleep(400);
        }
        if (joined === 2) break;
        console.log(`  · solo hay ${joined} participantes en la sala; se reintenta la unión…`);
      }
      if (teacher) {
        await teacher.page.goto(`${LOCAL_URL}/?spectate=${roomId}`, {
          waitUntil: "domcontentloaded",
        });
      }

      await apiA.request(`/api/rooms/${roomId}/start`, {
        method: "POST",
        body: {
          settings: {
            difficulty,
            firstActivity: "sight_singing",
            roundCount: 2,
            tempoBpm: 90,
            showRecordings: true,
          },
        },
      });
      console.log("Partida iniciada (ronda 1: repentización, ronda 2: dictado).");

      const sessions = [
        { api: apiA, page: playerA.page, player: PLAYERS[0] },
        { api: apiB, page: playerB.page, player: PLAYERS[1] },
      ];
      for (const session of sessions) {
        const state = await session.api.roomState(roomId);
        const melody = state.json.round?.submission?.receivedMelody;
        if (!melody) throw new Error(`No hay melodía para ${session.player.name}.`);
        const wav = renderMelodyWav(melody, resolve(OUT_DIR, `cue-${difficulty}-${session.player.key}.wav`));
        let done = false;
        const roundNumber = state.json.round?.number ?? 0;
        const verifyDone = async () => {
          const current = await session.api.roomState(roomId);
          const round = current.json.round;
          if (!round) return true;
          return round.number > roundNumber || round.submission?.status === "done";
        };
        try {
          done = await performTake({
            rl,
            page: session.page,
            audioPlayer,
            wav,
            label: `Toma de ${session.player.name} · dificultad ${DIFFICULTY_LABEL[difficulty]}`,
            auto,
            verifyDone,
          });
        } catch (error) {
          if (!/closed|Target page/i.test(String(error?.message))) throw error;
          console.log(`\n  ✖ la ventana de ${session.player.name} se cerró durante la toma.`);
          if (!auto) {
            throw new Error(
              "La ventana del navegador se cerró durante una toma. Vuelve a ejecutar el script.",
            );
          }
        }
        if (!done) {
          // Solo en modo ensayo automático: la toma se sustituye por una respuesta
          // generada para poder validar el resto del flujo sin intervención vocal.
          takeSeed += 17;
          await session.api.submit(
            roomId,
            varyResponse(melody.notes, difficulty === "low" ? 1 : difficulty === "medium" ? 0.5 : 1 / 6, takeSeed),
          );
          console.log("  ~ ensayo automático: respuesta generada por API en lugar de la toma");
        }
      }

      for (const session of sessions) {
        const state = await session.api.roomState(roomId);
        const received = state.json.round?.submission?.receivedMelody;
        if (!received) throw new Error(`No hay melodía de dictado para ${session.player.name}.`);
        takeSeed += 17;
        await submitDictation({
          api: session.api,
          roomId,
          melody: received,
          gridBeats: difficulty === "low" ? 1 : difficulty === "medium" ? 0.5 : 1 / 6,
          seed: takeSeed,
          label: session.player.name,
        });
      }

      for (let i = 0; i < 90; i += 1) {
        const state = await apiA.roomState(roomId);
        if (state.json.room.status === "finished") break;
        await sleep(1000);
      }

      for (const session of sessions) {
        const gallery = await session.api.request(`/api/rooms/${roomId}/gallery`);
        for (const row of gallery.json.myRounds ?? []) {
          if (row.activity !== "sight_singing") continue;
          results.push({
            game,
            difficulty,
            player: session.player.name,
            roundNumber: row.roundNumber,
            referenceNotes: row.receivedNotes,
            transcribedNotes: row.producedNotes,
            evaluation: row.evaluation,
          });
        }
      }
      console.log(`Juego terminado y resultados registrados (${results.length} tomas acumuladas).`);
    }
  } finally {
    const report = {
      date: new Date().toISOString(),
      localUrl: LOCAL_URL,
      remoteUrl,
      takes: results,
    };
    const reportPath = resolve(OUT_DIR, "resultados-voz-cantada.json");
    writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log("\n=== Resumen de tomas ===");
    console.log("juego | dificultad | jugador | ref | transcritas | F1 alturas | F1 ritmo | global");
    for (const take of results) {
      const e = take.evaluation ?? { pitch: { f1: 0 }, rhythm: { f1: 0 }, overall: 0 };
      console.log(
        `${take.game} | ${take.difficulty} | ${take.player} | ${take.referenceNotes.length} | ` +
          `${take.transcribedNotes.length} | ${e.pitch.f1.toFixed(3)} | ` +
          `${e.rhythm.f1.toFixed(3)} | ${e.overall.toFixed(3)}`,
      );
    }
    console.log(`\nInforme completo: ${reportPath}`);
    if (auto) {
      console.log("Modo ensayo automático: cerrando las ventanas…");
    } else {
      await rl.question("\nPulsa ENTER para cerrar las ventanas del navegador y salir. ");
    }
    for (const session of [playerA, playerB, teacher]) {
      await session?.browser?.close().catch(() => {});
    }

    rl.close();
    tunnel?.stop();
  }
};

await main();
