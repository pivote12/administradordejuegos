(() => {
  "use strict";

  const API = "https://technocore.chat";
  const NS = "cbr";
  const SAVE_KEY = "countryball-racer-v1";
  const STREAM_HASH = "86e552645660dceba8885c02c077b9dd968bfe539bb23c87d4a20f2432e746f5";
  const $ = (id) => document.getElementById(id);
  if (window.GameI18n) GameI18n.init("countryball-racer");

  const COUNTRIES = [
    ["Canadá", "h|#FF0000|#FFFFFF|#FF0000"],
    ["Estados Unidos", "u|#B22234|#FFFFFF|#3C3B6E"],
    ["México", "v|#006847|#FFFFFF|#CE1126"],
    ["Antigua y Barbuda", "h|#000000|#0072C6|#FFFFFF"],
    ["Bahamas", "h|#00ABC9|#FFC72C|#00ABC9"],
    ["Barbados", "v|#00267F|#FFC726|#00267F"],
    ["Belice", "h|#003F87|#CE1126|#003F87"],
    ["Costa Rica", "h|#002B7F|#FFFFFF|#CE1126|#FFFFFF|#002B7F"],
    ["Cuba", "h|#002A8F|#FFFFFF|#002A8F|#FFFFFF|#002A8F"],
    ["Dominica", "s|#006B3F"],
    ["El Salvador", "h|#0F47AF|#FFFFFF|#0F47AF"],
    ["Granada", "h|#CE1126|#FCD116|#007A5E"],
    ["Guatemala", "v|#4997D0|#FFFFFF|#4997D0"],
    ["Haití", "h|#00209F|#D21034"],
    ["Honduras", "h|#00BCE4|#FFFFFF|#00BCE4"],
    ["Jamaica", "d|#009B3A|#FED100|#000000"],
    ["Nicaragua", "h|#0067C6|#FFFFFF|#0067C6"],
    ["Panamá", "q|#FFFFFF|#D21034|#005293|#FFFFFF"],
    ["República Dominicana", "q|#002D62|#FFFFFF|#CE1126|#FFFFFF"],
    ["San Cristóbal y Nieves", "d|#009E49|#FCD116|#CE1126"],
    ["San Vicente y las Granadinas", "v|#0072C6|#FCD116|#009E60"],
    ["Santa Lucía", "s|#66CCFF"],
    ["Trinidad y Tobago", "d|#CE1126|#FFFFFF|#000000"],
    ["Argentina", "h|#74ACDF|#FFFFFF|#74ACDF"],
    ["Bolivia", "h|#D52B1E|#F9E300|#007934"],
    ["Brasil", "s|#009C3B"],
    ["Chile", "h|#FFFFFF|#D52B1E"],
    ["Colombia", "h|#FCD116|#003893|#CE1126"],
    ["Ecuador", "h|#FFDD00|#034EA2|#ED1C24"],
    ["Guyana", "s|#009E49"],
    ["Paraguay", "h|#D52B1E|#FFFFFF|#0038A8"],
    ["Perú", "v|#D91023|#FFFFFF|#D91023"],
    ["Surinam", "h|#377E3F|#FFFFFF|#B40A2D|#FFFFFF|#377E3F"],
    ["Uruguay", "h|#FFFFFF|#0038A8|#FFFFFF|#0038A8"],
    ["Venezuela", "h|#FFCC00|#00247D|#CF142B"],
    ["Albania", "s|#E41E20"],
    ["Alemania", "h|#000000|#DD0000|#FFCE00"],
    ["Andorra", "v|#0018A8|#FEDF00|#D0103A"],
    ["Austria", "h|#ED2939|#FFFFFF|#ED2939"],
    ["Bélgica", "v|#000000|#FDDA24|#EF3340"],
    ["Bielorrusia", "h|#C8313E|#C8313E|#4AA657"],
    ["Bosnia y Herzegovina", "s|#002395"],
    ["Bulgaria", "h|#FFFFFF|#00966E|#D62612"],
    ["Chipre", "s|#FFFFFF"],
    ["Ciudad del Vaticano", "v|#FFE000|#FFFFFF"],
    ["Croacia", "h|#FF0000|#FFFFFF|#171796"],
    ["Dinamarca", "n|#C8102E|#FFFFFF"],
    ["Eslovaquia", "h|#FFFFFF|#0B4EA2|#EE1C25"],
    ["Eslovenia", "h|#FFFFFF|#0000FF|#FF0000"],
    ["España", "h|#AA151B|#F1BF00|#F1BF00|#AA151B"],
    ["Estonia", "h|#0072CE|#000000|#FFFFFF"],
    ["Finlandia", "n|#FFFFFF|#003580"],
    ["Francia", "v|#002395|#FFFFFF|#ED2939"],
    ["Grecia", "h|#0D5EAF|#FFFFFF|#0D5EAF|#FFFFFF|#0D5EAF"],
    ["Hungría", "h|#CE2939|#FFFFFF|#477050"],
    ["Irlanda", "v|#169B62|#FFFFFF|#FF883E"],
    ["Islandia", "n|#02529C|#FFFFFF"],
    ["Italia", "v|#009246|#FFFFFF|#CE2B37"],
    ["Letonia", "h|#9E3039|#FFFFFF|#9E3039"],
    ["Liechtenstein", "h|#002B7F|#CE1126"],
    ["Lituania", "h|#FDB913|#006A44|#C1272D"],
    ["Luxemburgo", "h|#ED2939|#FFFFFF|#00A1DE"],
    ["Macedonia del Norte", "s|#D20000"],
    ["Malta", "v|#FFFFFF|#CF142B"],
    ["Moldavia", "v|#0046AE|#FFD200|#CC092F"],
    ["Mónaco", "h|#CE1126|#FFFFFF"],
    ["Montenegro", "s|#C40308"],
    ["Noruega", "n|#BA0C2F|#FFFFFF"],
    ["Países Bajos", "h|#AE1C28|#FFFFFF|#21468B"],
    ["Polonia", "h|#FFFFFF|#DC143C"],
    ["Portugal", "v|#006600|#FF0000"],
    ["Reino Unido", "u|#012169|#FFFFFF|#C8102E"],
    ["República Checa", "h|#FFFFFF|#D7141A"],
    ["Rumania", "v|#002B7F|#FCD116|#CE1126"],
    ["Rusia", "h|#FFFFFF|#0039A6|#D52B1E"],
    ["San Marino", "h|#FFFFFF|#5EB6E4"],
    ["Serbia", "h|#C6363C|#0C4076|#FFFFFF"],
    ["Suecia", "n|#006AA7|#FECC00"],
    ["Suiza", "s|#FF0000"],
    ["Ucrania", "h|#0057B7|#FFD700"],
    ["Argelia", "v|#006233|#FFFFFF"],
    ["Camerún", "v|#007A5E|#CE1126|#FCD116"],
    ["Costa de Marfil", "v|#F77F00|#FFFFFF|#009E60"],
    ["Egipto", "h|#CE1126|#FFFFFF|#000000"],
    ["Etiopía", "h|#078930|#FCDD09|#DA121A"],
    ["Ghana", "h|#CE1126|#FCD116|#006B3F"],
    ["Kenia", "h|#000000|#BB0000|#006600"],
    ["Madagascar", "v|#FFFFFF|#FC3D32|#007E3A"],
    ["Marruecos", "s|#C1272D"],
    ["Nigeria", "v|#008751|#FFFFFF|#008751"],
    ["República Democrática del Congo", "s|#007FFF"],
    ["Senegal", "v|#00853F|#FDEF42|#E31B23"],
    ["Somalia", "s|#4189DD"],
    ["Sudáfrica", "h|#E03C31|#FFFFFF|#001489|#007749|#FFB81C|#000000"],
    ["Tanzania", "d|#1EB53A|#FCD116|#00A3DD"],
    ["Túnez", "s|#E70013"],
    ["Arabia Saudita", "s|#006C35"],
    ["China", "s|#DE2910"],
    ["Corea del Norte", "h|#024FA2|#ED1C27|#ED1C27|#024FA2"],
    ["Corea del Sur", "s|#FFFFFF"],
    ["Emiratos Árabes Unidos", "h|#00732F|#FFFFFF|#000000"],
    ["Filipinas", "h|#0038A8|#CE1126"],
    ["India", "h|#FF9933|#FFFFFF|#138808"],
    ["Indonesia", "h|#FF0000|#FFFFFF"],
    ["Irán", "h|#239F40|#FFFFFF|#DA0000"],
    ["Israel", "h|#FFFFFF|#0038B8|#FFFFFF|#0038B8|#FFFFFF"],
    ["Japón", "c|#FFFFFF|#BC002D"],
    ["Kazajistán", "s|#00AFCA"],
    ["Malasia", "h|#CC0001|#FFFFFF|#CC0001|#FFFFFF|#010066"],
    ["Pakistán", "s|#01411C"],
    ["Tailandia", "h|#A51931|#F4F5F8|#2D2A4A|#F4F5F8|#A51931"],
    ["Turquía", "s|#E30A17"],
    ["Vietnam", "s|#DA251D"],
    ["Australia", "s|#00008B"],
    ["Fiyi", "s|#68BFE5"],
    ["Islas Marshall", "s|#003893"],
    ["Islas Salomón", "d|#0051BA|#FCD116|#215B33"],
    ["Kiribati", "h|#CE1126|#CE1126|#003F87"],
    ["Micronesia", "s|#75B2DD"],
    ["Nauru", "s|#002B7F"],
    ["Nueva Zelanda", "s|#00247D"],
    ["Palaos", "c|#4AADD6|#FFDE00"],
    ["Papúa Nueva Guinea", "d|#000000|#CE1126|#FCD116"],
    ["Samoa", "s|#CE1126"],
    ["Tonga", "s|#C10000"],
    ["Tuvalu", "s|#5B97D1"],
    ["Vanuatu", "h|#D21034|#000000|#009543"],
  ].map(([name, flag]) => ({ name, flag }));

  const GAME_NAMES = [
    "Carrera del valle", "Estrellas del río", "Puente estrecho", "Cueva oscura",
    "Islas saltarinas", "Camino de lava", "Bosque veloz", "Desierto dorado",
    "Nieve resbalosa", "Puerto nocturno", "Colinas verdes", "Túnel del viento",
    "Plaza central", "Murallas antiguas", "Lago espejo", "Volcán dormido",
    "Mercado loco", "Tren de nubes", "Jardín secreto", "Faroles",
    "Cascada", "Cañón rojo", "Arrecife", "Dunas",
    "Templo", "Fábrica", "Estadio", "Biblioteca",
    "Glaciar", "Oasis", "Pantano", "Cumbre",
    "Metro", "Feria", "Castillo", "Puerto espacial",
    "Laberinto", "Tormenta", "Aurora", "Cosecha",
    "Mina", "Circo", "Acuario", "Observatorio",
    "Muralla final", "Cielo roto", "Isla corona", "Maratón",
    "Copa de países", "Gran final",
  ];

  const KINDS = ["race", "collect", "path", "survive", "order", "avoid"];
  const RULES = {
    race: "Llegá primero a la meta. Si tocás un obstáculo, perdés.",
    collect: "Juntá todas las estrellas y después llegá a la meta. Si tocás un obstáculo, perdés.",
    path: "Seguí el camino hasta la meta. Si te salís, perdés.",
    survive: "Sobreviví hasta que termine el tiempo sin tocar obstáculos.",
    order: "Tocá los puntos en orden y después la meta. Si te equivocás, perdés.",
    avoid: "Llegá a la meta esquivando los peligros. Si te tocan, perdés.",
  };

  const GAMES = GAME_NAMES.map((name, i) => {
    const n = i + 1;
    return {
      n,
      name,
      kind: KINDS[i % KINDS.length],
      seed: 1000 + n * 97,
      price: n <= 4 ? 0 : (n - 4) * 18 + n * 2,
    };
  });

  const REAL_MAPS = {
    cataratas: { kind: "path", seed: 41, title: "Cataratas" },
    desierto: { kind: "survive", seed: 77, title: "Desierto" },
    estadio: { kind: "race", seed: 12, title: "Estadio" },
    volcan: { kind: "avoid", seed: 63, title: "Volcán" },
    bosque: { kind: "collect", seed: 28, title: "Bosque" },
    ciudad: { kind: "order", seed: 54, title: "Ciudad" },
  };

  let save = loadSave();
  let keys = new Set();
  let pointer = null;
  let match = null;
  let raf = 0;
  let stream = null;
  let streamPoll = 0;
  let creativePick = new Set();
  let customMap = { obstacles: [], goal: null, placingGoal: false };
  let hostNeed = 0;
  let hostChosen = [];

  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && raw.id) return raw;
    } catch (_err) {}
    return null;
  }

  function persist() {
    if (!save) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    publishAccount();
  }

  function show(id) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("active", el.id === id));
  }

  function countryByName(name) {
    const q = String(name || "").trim().toLowerCase();
    return COUNTRIES.find((c) => c.name.toLowerCase() === q) || null;
  }

  function makeId() {
    let id = "";
    for (let i = 0; i < 8; i += 1) id += String(Math.floor(Math.random() * 10));
    if (id[0] === "0") id = "1" + id.slice(1);
    return id;
  }

  function coinsForPlace(place, lost) {
    if (lost) return 4;
    if (place === 1) return 80;
    if (place === 2) return 50;
    if (place === 3) return 30;
    if (place === 4) return 15;
    return 8;
  }

  function wonAll() {
    return GAMES.every((g) => save.won && save.won[g.n]);
  }

  function owned(n) {
    return n <= 4 || (save.owned && save.owned[n]);
  }

  async function kvGet(key) {
    try {
      const res = await fetch(API + "/kv/" + NS + "/" + encodeURIComponent(key), { cache: "no-store" });
      const text = await res.text();
      if (!res.ok) return null;
      const matchJson = text.match(/\{[\s\S]*\}/);
      if (!matchJson) return null;
      return JSON.parse(matchJson[0]);
    } catch (_err) {
      return null;
    }
  }

  async function kvSet(key, value) {
    const raw = JSON.stringify(value);
    const url = API + "/kv/" + NS + "/" + encodeURIComponent(key) + "/set/" + encodeURIComponent(raw);
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("kv");
  }

  function localAccounts() {
    try {
      return JSON.parse(localStorage.getItem("countryball-racer-accounts") || "{}");
    } catch (_err) {
      return {};
    }
  }

  function saveLocalAccount(acc) {
    const all = localAccounts();
    all[acc.id] = acc;
    localStorage.setItem("countryball-racer-accounts", JSON.stringify(all));
  }

  async function publishAccount() {
    if (!save) return;
    const acc = {
      id: save.id,
      name: save.name,
      country: save.country,
      nextGame: save.nextGame || 0,
      coins: save.coins,
    };
    saveLocalAccount(acc);
    try {
      await kvSet("acc-" + save.id, acc);
    } catch (_err) {}
  }

  async function findAccount(id) {
    const local = localAccounts()[id];
    const remote = await kvGet("acc-" + id);
    return remote || local || null;
  }

  function fillCountries() {
    const sel = $("accCountry");
    sel.innerHTML = "";
    COUNTRIES.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
  }

  function drawFlag(ctx, x, y, w, h, spec) {
    const parts = String(spec || "s|#888888").split("|");
    const kind = parts[0];
    const colors = parts.slice(1);
    if (kind === "h") {
      const bh = h / colors.length;
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y + i * bh, w, bh + 0.5);
      });
    } else if (kind === "v") {
      const bw = w / colors.length;
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(x + i * bw, y, bw + 0.5, h);
      });
    } else if (kind === "n") {
      ctx.fillStyle = colors[0];
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = colors[1] || "#fff";
      ctx.fillRect(x + w * 0.28, y, w * 0.16, h);
      ctx.fillRect(x, y + h * 0.4, w, h * 0.18);
    } else if (kind === "c") {
      ctx.fillStyle = colors[0];
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = colors[1];
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "d") {
      ctx.fillStyle = colors[0];
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = colors[2] || colors[1];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.fill();
      ctx.strokeStyle = colors[1];
      ctx.lineWidth = Math.max(3, h * 0.12);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.stroke();
    } else if (kind === "u") {
      ctx.fillStyle = colors[0];
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = colors[1];
      ctx.lineWidth = h * 0.18;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y);
      ctx.lineTo(x, y + h);
      ctx.stroke();
      ctx.strokeStyle = colors[2];
      ctx.lineWidth = h * 0.08;
      ctx.stroke();
      ctx.fillStyle = colors[1];
      ctx.fillRect(x + w * 0.38, y, w * 0.24, h);
      ctx.fillRect(x, y + h * 0.38, w, h * 0.24);
      ctx.fillStyle = colors[2];
      ctx.fillRect(x + w * 0.43, y, w * 0.14, h);
      ctx.fillRect(x, y + h * 0.43, w, h * 0.14);
    } else if (kind === "q") {
      ctx.fillStyle = colors[0];
      ctx.fillRect(x, y, w / 2, h / 2);
      ctx.fillStyle = colors[1];
      ctx.fillRect(x + w / 2, y, w / 2, h / 2);
      ctx.fillStyle = colors[2];
      ctx.fillRect(x, y + h / 2, w / 2, h / 2);
      ctx.fillStyle = colors[3] || colors[0];
      ctx.fillRect(x + w / 2, y + h / 2, w / 2, h / 2);
    } else {
      ctx.fillStyle = colors[0] || "#888";
      ctx.fillRect(x, y, w, h);
    }
  }

  function drawBall(ctx, ball) {
    const country = countryByName(ball.country) || COUNTRIES[0];
    ctx.save();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.clip();
    drawFlag(ctx, ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2, country.flag);
    ctx.restore();
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.stroke();
    const eyeY = ball.y - ball.r * 0.12;
    const eyeDx = ball.r * 0.28;
    [ -eyeDx, eyeDx ].forEach((dx) => {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(ball.x + dx, eyeY, ball.r * 0.2, ball.r * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(ball.x + dx + ball.r * 0.04, eyeY + ball.r * 0.04, ball.r * 0.09, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function rng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function buildArena(kind, seed, custom) {
    const rand = rng(seed);
    const w = 900;
    const h = 520;
    const obstacles = [];
    const stars = [];
    const checks = [];
    const path = [];
    if (custom && custom.obstacles) {
      custom.obstacles.forEach((o) => obstacles.push({ ...o }));
    } else {
      const count = kind === "survive" || kind === "avoid" ? 10 : 7;
      for (let i = 0; i < count; i += 1) {
        obstacles.push({
          x: 140 + rand() * 620,
          y: 50 + rand() * 400,
          r: 16 + rand() * 18,
          vx: kind === "avoid" ? (rand() * 2 - 1) * 1.6 : 0,
          vy: kind === "avoid" ? (rand() * 2 - 1) * 1.4 : 0,
        });
      }
    }
    if (kind === "collect") {
      for (let i = 0; i < 5; i += 1) stars.push({ x: 120 + rand() * 640, y: 60 + rand() * 380, got: false });
    }
    if (kind === "order") {
      for (let i = 0; i < 4; i += 1) checks.push({ x: 160 + rand() * 560, y: 70 + rand() * 360, n: i + 1 });
    }
    if (kind === "path") {
      path.push({ x: 70, y: 260 });
      for (let i = 1; i < 6; i += 1) path.push({ x: 70 + i * 130, y: 120 + rand() * 280 });
      path.push({ x: 830, y: 260 });
    }
    const goal = custom && custom.goal ? { ...custom.goal } : { x: 840, y: 260, r: 28 };
    return { w, h, kind, obstacles, stars, checks, path, goal, time: kind === "survive" ? 18 : 40 };
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function onPath(ball, path) {
    if (!path.length) return true;
    for (let i = 0; i < path.length - 1; i += 1) {
      const a = path[i];
      const b = path[i + 1];
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const len = Math.hypot(vx, vy) || 1;
      const t = Math.max(0, Math.min(1, ((ball.x - a.x) * vx + (ball.y - a.y) * vy) / (len * len)));
      const px = a.x + vx * t;
      const py = a.y + vy * t;
      if (Math.hypot(ball.x - px, ball.y - py) < 46) return true;
    }
    return false;
  }

  function hitObstacle(ball, obstacles) {
    return obstacles.some((o) => dist(ball, o) < ball.r + o.r - 2);
  }

  function makeBalls(countries, playerIndex) {
    return countries.map((country, i) => ({
      country,
      x: 70,
      y: 90 + i * 48,
      r: 20,
      ai: i !== playerIndex,
      alive: true,
      done: false,
      lost: false,
      stars: 0,
      gotStars: {},
      nextCheck: 1,
      place: 0,
    }));
  }

  function startMatch(opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext("2d");
    const arena = buildArena(opts.kind, opts.seed, opts.custom);
    const balls = makeBalls(opts.countries, opts.playerIndex);
    match = {
      canvas,
      ctx,
      arena,
      balls,
      playerIndex: opts.playerIndex,
      control: opts.control,
      speed: opts.speed || 1,
      started: performance.now(),
      finished: false,
      order: [],
      onEnd: opts.onEnd,
      title: opts.title,
    };
    $("playTitle") && ($("playTitle").textContent = opts.title || "Juego");
    $("playRule") && ($("playRule").textContent = RULES[opts.kind] || "");
    cancelAnimationFrame(raf);
    loop();
  }

  function playerBall() {
    return match && match.balls[match.playerIndex];
  }

  function moveBall(ball, dx, dy, dt) {
    const len = Math.hypot(dx, dy) || 1;
    const sp = 170 * dt;
    ball.x += (dx / len) * sp * Math.min(1, Math.hypot(dx, dy) / 40 + 0.35);
    ball.y += (dy / len) * sp * Math.min(1, Math.hypot(dx, dy) / 40 + 0.35);
    ball.x = Math.max(ball.r, Math.min(match.arena.w - ball.r, ball.x));
    ball.y = Math.max(ball.r, Math.min(match.arena.h - ball.r, ball.y));
  }

  function aiTarget(ball) {
    const a = match.arena;
    if (a.kind === "collect") {
      const star = a.stars.find((s, i) => !ball.gotStars[i]);
      if (star && ball.stars < a.stars.length) return star;
    }
    if (a.kind === "order") {
      const chk = a.checks.find((c) => c.n === ball.nextCheck);
      if (chk) return chk;
    }
    if (a.kind === "path" && a.path.length) {
      let best = a.path[a.path.length - 1];
      let bestD = 1e9;
      a.path.forEach((p) => {
        const d = dist(ball, p);
        if (p.x > ball.x - 10 && d < bestD) {
          best = p;
          bestD = d;
        }
      });
      return best;
    }
    if (a.kind === "survive") return { x: 450 + Math.sin(performance.now() / 400 + ball.y) * 180, y: 260 };
    return a.goal;
  }

  function updateBall(ball, dt) {
    if (!ball.alive || ball.done) return;
    if (ball.ai || !match.control) {
      const t = aiTarget(ball);
      let dx = t.x - ball.x;
      let dy = t.y - ball.y;
      match.arena.obstacles.forEach((o) => {
        const d = dist(ball, o);
        if (d < 70) {
          dx += (ball.x - o.x) * 1.8;
          dy += (ball.y - o.y) * 1.8;
        }
      });
      moveBall(ball, dx, dy, dt * (0.82 + (ball.country.length % 5) * 0.03));
    } else {
      let dx = 0;
      let dy = 0;
      if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
      if (keys.has("arrowright") || keys.has("d")) dx += 1;
      if (keys.has("arrowup") || keys.has("w")) dy -= 1;
      if (keys.has("arrowdown") || keys.has("s")) dy += 1;
      if (pointer) {
        dx = pointer.x - ball.x;
        dy = pointer.y - ball.y;
      }
      if (dx || dy) moveBall(ball, dx, dy, dt);
    }

    const a = match.arena;
    if (a.kind === "collect") {
      a.stars.forEach((s, i) => {
        if (!ball.gotStars[i] && dist(ball, s) < ball.r + 10) {
          ball.gotStars[i] = true;
          ball.stars += 1;
        }
      });
    }
    if (a.kind === "order") {
      a.checks.forEach((c) => {
        if (dist(ball, c) < ball.r + 12) {
          if (c.n === ball.nextCheck) ball.nextCheck += 1;
          else if (c.n > ball.nextCheck && !ball.ai) {
            ball.lost = true;
            ball.alive = false;
          }
        }
      });
    }
    const deadly = a.kind !== "path";
    if (deadly && hitObstacle(ball, a.obstacles)) {
      ball.lost = true;
      ball.alive = false;
    }
    if (a.kind === "path" && !onPath(ball, a.path)) {
      ball.lost = true;
      ball.alive = false;
    }
    const ready =
      a.kind === "survive" ||
      (a.kind === "collect" && ball.stars >= a.stars.length) ||
      (a.kind === "order" && ball.nextCheck > a.checks.length) ||
      a.kind === "race" ||
      a.kind === "path" ||
      a.kind === "avoid";
    if (a.kind !== "survive" && ready && dist(ball, a.goal) < ball.r + a.goal.r) {
      ball.done = true;
      match.order.push(ball);
      ball.place = match.order.length;
    }
  }

  function drawMatch() {
    const { ctx, arena, balls } = match;
    ctx.clearRect(0, 0, arena.w, arena.h);
    ctx.fillStyle = "#12324f";
    ctx.fillRect(0, 0, arena.w, arena.h);
    if (arena.kind === "path") {
      ctx.strokeStyle = "#d9c27a";
      ctx.lineWidth = 78;
      ctx.lineJoin = "round";
      ctx.beginPath();
      arena.path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
    arena.obstacles.forEach((o) => {
      ctx.fillStyle = "#c44536";
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    });
    arena.stars.forEach((s) => {
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 9, 0, Math.PI * 2);
      ctx.fill();
    });
    arena.checks.forEach((c) => {
      ctx.fillStyle = "#7bdff2";
      ctx.beginPath();
      ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#082033";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(String(c.n), c.x - 4, c.y + 4);
    });
    if (arena.kind !== "survive") {
      ctx.fillStyle = "#3ecf8e";
      ctx.beginPath();
      ctx.arc(arena.goal.x, arena.goal.y, arena.goal.r, 0, Math.PI * 2);
      ctx.fill();
    }
    balls.forEach((b) => {
      if (b.alive || b.done) drawBall(ctx, b);
    });
  }

  function living() {
    return match.balls.filter((b) => b.alive && !b.done);
  }

  function finishMatch() {
    if (match.finished) return;
    match.finished = true;
    match.balls.forEach((b) => {
      if (!b.place) {
        b.place = match.order.length + 1;
        match.order.push(b);
      }
    });
    const player = match.balls[match.playerIndex];
    const result = {
      place: player ? player.place : 1,
      lost: player ? player.lost : false,
      winner: match.order[0],
      balls: match.balls,
    };
    const cb = match.onEnd;
    match = null;
    if (cb) cb(result);
  }

  let lastTs = 0;
  function loop(ts) {
    if (!match) return;
    try {
      const now = ts || performance.now();
      const dt = Math.min(0.033, ((now - (lastTs || now)) / 1000) * match.speed);
      lastTs = now;
      match.arena.obstacles.forEach((o) => {
        if (!o.vx && !o.vy) return;
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < 20 || o.x > 880) o.vx *= -1;
        if (o.y < 20 || o.y > 500) o.vy *= -1;
      });
      match.balls.forEach((b) => updateBall(b, dt));
      drawMatch();
      const elapsed = (now - match.started) / 1000;
      const player = match.balls[match.playerIndex];
      if (match.control && player && (!player.alive || player.done)) {
        $("playStatus").textContent = player.lost ? "Hiciste algo mal y perdiste." : "Llegaste. Esperando al resto…";
      }
      const allDone = match.balls.every((b) => !b.alive || b.done);
      const surviveOver = match.arena.kind === "survive" && elapsed > match.arena.time;
      const timeout = elapsed > match.arena.time + 8;
      if (allDone || surviveOver || timeout) {
        if (surviveOver) {
          match.balls.forEach((b) => {
            if (b.alive && !b.lost) {
              b.done = true;
              match.order.push(b);
              b.place = match.order.length;
            }
          });
        }
        finishMatch();
        return;
      }
    } catch (_err) {
      if (match) finishMatch();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  async function pullIncomingFriends() {
    try {
      const pack = await kvGet("friends-" + save.id);
      if (!pack || !Array.isArray(pack.ids)) return;
      save.friends = save.friends || [];
      for (const id of pack.ids) {
        if (save.friends.some((f) => f.id === id)) continue;
        const acc = await findAccount(id);
        if (acc) save.friends.push({ id: acc.id, name: acc.name, country: acc.country, nextGame: acc.nextGame || 0 });
      }
      persist();
    } catch (_err) {}
  }

  function renderHome() {
    pullIncomingFriends();
    $("homeWho").textContent = save.name + " · " + save.country;
    $("homeId").textContent = save.id;
    $("homeCoins").textContent = String(save.coins);
    $("homeWins").textContent = String(Object.keys(save.won || {}).length);
    $("btnCreative").hidden = !wonAll();
    $("btnStream").hidden = !save.streamUnlocked;
    const canvas = $("homeBall");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 72, 72);
    drawBall(ctx, { x: 36, y: 36, r: 30, country: save.country });
    show("screenHome");
  }

  function renderGames() {
    const host = $("gameList");
    host.innerHTML = "";
    GAMES.forEach((g) => {
      const card = document.createElement("div");
      card.className = "game-card";
      const have = owned(g.n);
      card.innerHTML = "<strong>" + g.n + ". " + g.name + "</strong><p class=\"hint\">" + RULES[g.kind] + "</p>";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (have ? "primary" : "");
      btn.textContent = have ? "Jugar" : "Comprar · " + g.price;
      btn.onclick = () => {
        if (!have) {
          if (save.coins < g.price) {
            $("homeStatus").textContent = "No te alcanzan las monedas.";
            return;
          }
          save.coins -= g.price;
          save.owned[g.n] = true;
          persist();
          renderGames();
          return;
        }
        playGame(g.n);
      };
      card.appendChild(btn);
      host.appendChild(card);
    });
    show("screenGames");
  }

  function pickAiCountries(except, count) {
    const pool = COUNTRIES.filter((c) => c.name !== except);
    const out = [];
    while (out.length < count) {
      const c = pool[Math.floor(Math.random() * pool.length)];
      if (!out.includes(c.name)) out.push(c.name);
    }
    return out;
  }

  function playGame(n, fromFriend) {
    const g = GAMES[n - 1];
    if (!g) return;
    if (!owned(n) && !fromFriend) return;
    save.nextGame = n;
    persist();
    show("screenPlay");
    $("playStatus").textContent = "Movete con WASD, flechas o el dedo.";
    const countries = [save.country].concat(pickAiCountries(save.country, 4));
    startMatch({
      canvas: $("playCanvas"),
      kind: g.kind,
      seed: g.seed,
      countries,
      playerIndex: 0,
      control: true,
      title: g.n + ". " + g.name,
      onEnd: (result) => {
        const prize = coinsForPlace(result.place, result.lost);
        save.coins += prize;
        if (!result.lost && result.place === 1) save.won[g.n] = true;
        persist();
        $("playStatus").textContent =
          (result.lost ? "Perdiste. " : "Puesto " + result.place + ". ") +
          "Ganaste " + prize + " monedas.";
        setTimeout(() => renderHome(), 1400);
      },
    });
  }

  function renderFriends() {
    const host = $("friendList");
    host.innerHTML = "";
    const friends = save.friends || [];
    if (!friends.length) host.innerHTML = "<p class=\"hint\">Todavía no tenés amigos. Pediles su ID.</p>";
    friends.forEach((f) => {
      const row = document.createElement("div");
      row.className = "friend-row";
      row.innerHTML = "<strong>" + f.name + "</strong> · " + f.country + " · ID " + f.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.textContent = "Jugar su próximo juego";
      btn.onclick = async () => {
        const acc = await findAccount(f.id);
        const n = (acc && acc.nextGame) || f.nextGame || 1;
        playGame(n, true);
      };
      row.appendChild(btn);
      host.appendChild(row);
    });
    show("screenFriends");
  }

  async function hashText(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function useCode() {
    const raw = $("friendCode").value.trim();
    if (raw && (await hashText(raw)) === STREAM_HASH) {
      save.streamUnlocked = true;
      persist();
      $("homeStatus").textContent = "Stream desbloqueado para siempre.";
      renderHome();
      return;
    }
    const id = raw.replace(/\D/g, "");
    if (id.length !== 8) {
      $("homeStatus").textContent = "Poné un ID de 8 dígitos o el código del stream.";
      return;
    }
    if (id === save.id) {
      $("homeStatus").textContent = "Ese es tu propio ID.";
      return;
    }
    const acc = await findAccount(id);
    if (!acc) {
      $("homeStatus").textContent = "No encontré esa cuenta.";
      return;
    }
    save.friends = save.friends || [];
    if (!save.friends.some((f) => f.id === id)) {
      save.friends.push({ id: acc.id, name: acc.name, country: acc.country, nextGame: acc.nextGame || 0 });
    }
    persist();
    try {
      const theirs = (await kvGet("friends-" + id)) || { ids: [] };
      if (!theirs.ids.includes(save.id)) theirs.ids.push(save.id);
      await kvSet("friends-" + id, theirs);
    } catch (_err) {}
    $("homeStatus").textContent = acc.name + " ahora es tu amigo.";
  }

  function renderCreative() {
    const host = $("creativeCountries");
    host.innerHTML = "";
    COUNTRIES.forEach((c) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (creativePick.has(c.name) ? " on" : "");
      chip.textContent = c.name;
      chip.onclick = () => {
        if (creativePick.has(c.name)) creativePick.delete(c.name);
        else if (creativePick.size < 16) creativePick.add(c.name);
        renderCreative();
      };
      host.appendChild(chip);
    });
    $("creativeCount").textContent = creativePick.size + " países";
    drawEditor();
    show("screenCreative");
  }

  function drawEditor() {
    const canvas = $("editCanvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#12324f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    customMap.obstacles.forEach((o) => {
      ctx.fillStyle = "#c44536";
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    });
    if (customMap.goal) {
      ctx.fillStyle = "#3ecf8e";
      ctx.beginPath();
      ctx.arc(customMap.goal.x, customMap.goal.y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function startCreative(kind, seed, custom, title) {
    if (creativePick.size < 3 || creativePick.size > 16) {
      $("creativeStatus").textContent = "Elegí entre 3 y 16 países.";
      return;
    }
    show("screenPlay");
    $("playStatus").textContent = "Los países compiten solos.";
    startMatch({
      canvas: $("playCanvas"),
      kind,
      seed,
      custom,
      countries: Array.from(creativePick),
      playerIndex: -1,
      control: false,
      title,
      onEnd: (result) => {
        $("playStatus").textContent = "Ganó " + (result.winner ? result.winner.country : "nadie") + ".";
        setTimeout(() => renderCreative(), 1600);
      },
    });
  }

  function hashName(name) {
    let h = 0;
    String(name).toLowerCase().split("").forEach((ch) => {
      h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    });
    return h || 1;
  }

  function wireNick() {
    return ("u" + (save && save.id ? save.id : "guest")).slice(0, 24);
  }

  async function say(room, text) {
    const url = API + "/r/" + encodeURIComponent(room) + "/say/" + encodeURIComponent(wireNick()) + "/" + encodeURIComponent(text);
    await fetch(url, { cache: "no-store" });
  }

  async function readRoom(room, since) {
    let url = API + "/r/" + encodeURIComponent(room) + "?format=json&n=" + Date.now();
    if (since) url += "&since=" + encodeURIComponent(String(since));
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    try {
      return await res.json();
    } catch (_err) {
      return null;
    }
  }

  function goodComment(text) {
    const t = String(text || "").toLowerCase();
    return /(gracias|vamos|apoyo|genial|buen stream|suerte|animo|ánimo|ayuda|dale|crack|bien hecho|te banco|fuerza)/.test(t);
  }

  function addLog(line) {
    const row = document.createElement("div");
    row.className = "friend-row";
    row.textContent = line;
    $("streamLog").prepend(row);
  }

  function renderStream() {
    show("screenStream");
    $("streamStatus").textContent = stream ? "Stream " + stream.id : "Empezá un stream o unite con el ID.";
  }

  async function startStream() {
    const id = makeId();
    stream = {
      id,
      host: save.id,
      hostName: save.name,
      comments: [],
      xp: {},
      lastSeq: 0,
      running: false,
      picks: [],
    };
    try {
      await kvSet("stream-" + id, { id, host: save.id, hostName: save.name, open: true });
    } catch (_err) {}
    $("streamIdInput").value = id;
    $("streamInfo").textContent = "Stream " + id + ". Compartí este ID.";
    $("btnRunStream").hidden = false;
    addLog("Empezaste el stream " + id);
    pollStream();
  }

  async function joinStream() {
    const id = $("streamIdInput").value.replace(/\D/g, "");
    if (id.length !== 8) {
      $("streamStatus").textContent = "Poné el ID de 8 dígitos del stream.";
      return;
    }
    const meta = (await kvGet("stream-" + id)) || { id, host: "", hostName: "Anfitrión" };
    stream = {
      id,
      host: meta.host,
      hostName: meta.hostName,
      comments: [],
      xp: {},
      lastSeq: 0,
      running: false,
      picks: [],
    };
    addLog("Te uniste al stream " + id);
    pollStream();
  }

  async function sendComment() {
    if (!stream) {
      $("streamStatus").textContent = "Primero empezá o unite a un stream.";
      return;
    }
    const country = $("streamCountry").value.trim();
    const comment = $("streamComment").value.trim();
    if (!country && !comment) return;
    const payload = JSON.stringify({
      t: "c",
      id: save.id,
      name: save.name,
      country,
      comment,
    });
    stream.comments.push({ id: save.id, name: save.name, country, comment });
    if (goodComment(comment)) stream.xp[save.id] = (stream.xp[save.id] || 0) + 5;
    addLog(save.name + ": " + (country ? country + " · " : "") + comment);
    $("streamComment").value = "";
    try {
      await say("cbr-stream-" + stream.id, payload);
    } catch (_err) {}
    if (stream.host === save.id) maybePrepareRound();
  }

  function takeStreamMessages(payload) {
    if (!payload || !Array.isArray(payload.messages) || !stream) return;
    payload.messages.forEach((msg) => {
      if (!msg || msg.seq <= stream.lastSeq) return;
      stream.lastSeq = msg.seq;
      let data = null;
      try {
        data = JSON.parse(msg.text);
      } catch (_err) {
        return;
      }
      if (!data) return;
      if (data.t === "c") {
        if (data.id === save.id) return;
        stream.comments.push(data);
        if (goodComment(data.comment)) stream.xp[data.id] = (stream.xp[data.id] || 0) + 5;
        addLog((data.name || data.id) + ": " + (data.country ? data.country + " · " : "") + (data.comment || ""));
      }
      if (data.t === "go" && stream.host !== save.id) {
        runStreamShow(data.countries, data.game, false);
      }
    });
  }

  async function pollStream() {
    const gen = ++streamPoll;
    while (stream && gen === streamPoll) {
      try {
        const data = await readRoom("cbr-stream-" + stream.id, stream.lastSeq || 0);
        if (data) takeStreamMessages(data);
      } catch (_err) {}
      await new Promise((r) => setTimeout(r, 1800));
    }
  }

  function weightedCountries() {
    const bag = [];
    stream.comments.forEach((c) => {
      const country = countryByName(c.country);
      if (!country) return;
      const xp = stream.xp[c.id] || 0;
      const weight = 1 + xp;
      for (let i = 0; i < weight; i += 1) bag.push({ country: country.name, id: c.id });
    });
    const picked = [];
    const want = 3 + Math.floor(Math.random() * 7);
    while (picked.length < want && bag.length) {
      const item = bag[Math.floor(Math.random() * bag.length)];
      if (!picked.includes(item.country)) picked.push(item.country);
      for (let i = bag.length - 1; i >= 0; i -= 1) if (bag[i].country === item.country) bag.splice(i, 1);
    }
    return picked;
  }

  function maybePrepareRound() {
    if (!stream || stream.running) return;
    const picked = weightedCountries();
    if (picked.length >= 3) {
      beginStreamRun(picked);
      return;
    }
    hostNeed = 3 - picked.length;
    hostChosen = picked.slice();
    $("hostPicks").hidden = false;
    const host = $("hostCountryPicks");
    host.innerHTML = "";
    COUNTRIES.forEach((c) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (hostChosen.includes(c.name) ? " on" : "");
      chip.textContent = c.name;
      chip.onclick = () => {
        if (hostChosen.includes(c.name)) hostChosen = hostChosen.filter((n) => n !== c.name);
        else if (hostChosen.length < 9) hostChosen.push(c.name);
        maybePrepareRoundKeep();
      };
      host.appendChild(chip);
    });
    $("streamStatus").textContent = "No hay suficientes países comentados. Elegí los que faltan.";
  }

  function maybePrepareRoundKeep() {
    $("hostCountryPicks").querySelectorAll(".chip").forEach((chip) => {
      chip.classList.toggle("on", hostChosen.includes(chip.textContent));
    });
  }

  function beginStreamRun(countries) {
    $("hostPicks").hidden = true;
    const game = GAMES[Math.floor(Math.random() * GAMES.length)];
    stream.running = true;
    say("cbr-stream-" + stream.id, JSON.stringify({ t: "go", countries, game: game.n })).catch(() => {});
    runStreamShow(countries, game.n, true);
  }

  function runStreamShow(countries, gameN, isHost) {
    const canvas = $("streamCanvas");
    const scores = {};
    countries.forEach((c) => {
      scores[c] = 0;
    });
    let n = 0;
    const total = 400;
    function next() {
      n += 1;
      if (n > total) {
        const ranking = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        $("streamStatus").textContent = "Terminaron las 400 partidas. Ganó " + ranking[0][0] + ".";
        if (stream) stream.running = false;
        return;
      }
      const g = GAMES[(gameN + n - 2) % GAMES.length];
      $("streamStatus").textContent = "Partida " + n + "/400 · " + g.name;
      startMatch({
        canvas,
        kind: g.kind,
        seed: g.seed + n * 13,
        countries,
        playerIndex: -1,
        control: false,
        speed: 28,
        title: g.name,
        onEnd: (result) => {
          if (result.winner) scores[result.winner.country] = (scores[result.winner.country] || 0) + 1;
          next();
        },
      });
    }
    next();
    if (isHost) $("streamInfo").textContent = "Stream en vivo · 400 partidas";
  }

  function canvasPos(canvas, ev) {
    const rect = canvas.getBoundingClientRect();
    const src = ev.touches ? ev.touches[0] : ev;
    return {
      x: ((src.clientX - rect.left) / rect.width) * canvas.width,
      y: ((src.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function bind() {
    fillCountries();
    $("btnCreateAccount").onclick = () => {
      const name = $("accName").value.trim();
      const country = $("accCountry").value;
      if (!name) {
        $("accStatus").textContent = "Poné tu nombre.";
        return;
      }
      save = {
        id: makeId(),
        name,
        country,
        coins: 40,
        owned: {},
        won: {},
        friends: [],
        nextGame: 1,
        streamUnlocked: false,
      };
      persist();
      $("accStatus").textContent = "Tu ID es " + save.id;
      renderHome();
    };
    $("btnGames").onclick = renderGames;
    $("btnFriends").onclick = renderFriends;
    $("btnCreative").onclick = renderCreative;
    $("btnStream").onclick = renderStream;
    $("btnAddFriend").onclick = () => useCode();
    $("btnBackFriends").onclick = renderHome;
    $("btnBackGames").onclick = renderHome;
    $("btnBackCreative").onclick = renderHome;
    $("btnBackStream").onclick = () => {
      streamPoll += 1;
      renderHome();
    };
    $("btnQuitPlay").onclick = () => {
      match = null;
      cancelAnimationFrame(raf);
      renderHome();
    };
    $("btnUseRealMap").onclick = () => {
      const name = $("realMapName").value.trim();
      if (!name) {
        $("creativeStatus").textContent = "Escribí el nombre del mapa.";
        return;
      }
      const key = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const known = REAL_MAPS[key];
      const kind = known ? known.kind : KINDS[hashName(name) % KINDS.length];
      const seed = known ? known.seed : hashName(name);
      startCreative(kind, seed, null, known ? known.title : name);
    };
    $("btnPlaceGoal").onclick = () => {
      customMap.placingGoal = true;
      $("creativeStatus").textContent = "Tocá el mapa para poner la meta.";
    };
    $("btnClearMap").onclick = () => {
      customMap = { obstacles: [], goal: null, placingGoal: false };
      drawEditor();
    };
    $("btnStartCreative").onclick = () => {
      if (!customMap.obstacles.length || !customMap.goal) {
        $("creativeStatus").textContent = "Grabá obstáculos y marcá la meta, o usá un mapa real.";
        return;
      }
      const kind = $("customRule").value;
      startCreative(kind, 9, {
        obstacles: customMap.obstacles.map((o) => ({ x: o.x * (900 / 640), y: o.y * (520 / 320), r: o.r })),
        goal: { x: customMap.goal.x * (900 / 640), y: customMap.goal.y * (520 / 320), r: 28 },
      }, "Mapa creado");
    };
    $("editCanvas").addEventListener("click", (ev) => {
      const p = canvasPos($("editCanvas"), ev);
      if (customMap.placingGoal) {
        customMap.goal = { x: p.x, y: p.y };
        customMap.placingGoal = false;
      } else {
        customMap.obstacles.push({ x: p.x, y: p.y, r: 16 });
      }
      drawEditor();
    });
    $("btnStartStream").onclick = () => startStream();
    $("btnJoinStream").onclick = () => joinStream();
    $("btnRunStream").onclick = () => {
      if (!stream || stream.host !== save.id) {
        $("streamStatus").textContent = "Solo quien empezó el stream puede lanzar las 400 partidas.";
        return;
      }
      maybePrepareRound();
    };
    $("btnSendComment").onclick = () => sendComment();
    $("btnConfirmPicks").onclick = () => {
      if (hostChosen.length < 3) {
        $("streamStatus").textContent = "Elegí al menos 3 countryballs.";
        return;
      }
      beginStreamRun(hostChosen.slice(0, 9));
    };

    window.addEventListener("keydown", (e) => keys.add(e.key.toLowerCase()));
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    const play = $("playCanvas");
    const setPtr = (ev) => {
      pointer = canvasPos(play, ev);
      ev.preventDefault();
    };
    play.addEventListener("pointerdown", setPtr);
    play.addEventListener("pointermove", (ev) => {
      if (pointer) setPtr(ev);
    });
    play.addEventListener("pointerup", () => {
      pointer = null;
    });
    play.addEventListener("pointerleave", () => {
      pointer = null;
    });
  }

  bind();
  if (save) renderHome();
  else show("screenAccount");
})();
