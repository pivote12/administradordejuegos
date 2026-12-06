(() => {
  "use strict";

  const STORAGE_KEY = "countryball-game-v2";
  const SHARED_FOOD_KEY = "marble-escape-saves-v2";
  const SHARED_FOOD_BAK = "marble-escape-saves-v2-bak";
  const MAP_COLS = 20;
  const MAP_ROWS = 12;
  const BALL_R = 22;
  const PET_R = 14;
  const MAX_BALLS = 20;

  const PET_TYPES = [
    { id: "none", name: "Ninguna", emoji: "" },
    { id: "gato", name: "Gato", emoji: "🐈" },
    { id: "tigre", name: "Tigre", emoji: "🐅" },
    { id: "perro", name: "Perro", emoji: "🐕" },
    { id: "leopardo", name: "Leopardo", emoji: "🐆" },
    { id: "leon", name: "León", emoji: "🦁" },
    { id: "oveja", name: "Oveja", emoji: "🐑" },
  ];

  const state = {
    balls: [],
    foods: [],
    relations: {},
    petChoices: {},
    zombieCast: new Set(),
    zombieSurvivors: new Set(),
    flagDrawing: false,
    flagErase: false,
    setupSelected: new Set(),
    play: null,
    video: null,
    images: new Map(),
  };

  const $ = (id) => document.getElementById(id);
  const screens = {
    title: $("screenTitle"),
    createBall: $("screenCreateBall"),
    createFood: $("screenCreateFood"),
    relations: $("screenRelations"),
    library: $("screenLibrary"),
    setup: $("screenSetup"),
    play: $("screenPlay"),
    zombieSetup: $("screenZombieSetup"),
    zombieVideo: $("screenZombieVideo"),
  };

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function emptyGrid(color) {
    return Array.from({ length: MAP_ROWS }, () =>
      Array.from({ length: MAP_COLS }, () => (color ? { color } : null))
    );
  }

  function fillRect(grid, x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y >= 0 && y < MAP_ROWS && x >= 0 && x < MAP_COLS) {
          grid[y][x] = { color };
        }
      }
    }
  }

  function buildPresetMaps() {
    const maps = [];
    {
      const fondo = emptyGrid("#d7ccc8");
      const objeto = emptyGrid(null);
      fillRect(fondo, 0, 0, 19, 11, "#efebe9");
      fillRect(fondo, 2, 3, 17, 10, "#fff8e1");
      fillRect(objeto, 2, 2, 17, 2, "#8d6e63");
      fillRect(objeto, 8, 2, 11, 2, "#5d4037");
      fillRect(objeto, 3, 5, 5, 7, "#90caf9");
      fillRect(objeto, 14, 5, 16, 7, "#90caf9");
      fillRect(objeto, 9, 7, 11, 10, "#a1887f");
      maps.push({ id: "casa", name: "Casa", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#81c784");
      const objeto = emptyGrid(null);
      fillRect(fondo, 0, 0, 19, 4, "#81d4fa");
      for (let i = 0; i < 18; i++) {
        const x = (i * 3) % MAP_COLS;
        const y = 5 + (i % 6);
        objeto[y][x] = { color: "#2e7d32" };
      }
      fillRect(objeto, 14, 2, 16, 4, "#ffffff");
      maps.push({ id: "pasto", name: "Pasto", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#90caf9");
      const objeto = emptyGrid(null);
      fillRect(fondo, 0, 8, 19, 11, "#78909c");
      fillRect(objeto, 4, 4, 15, 6, "#eceff1");
      fillRect(objeto, 15, 5, 17, 5, "#cfd8dc");
      fillRect(objeto, 7, 3, 8, 3, "#b0bec5");
      fillRect(objeto, 7, 7, 8, 7, "#b0bec5");
      fillRect(objeto, 5, 5, 6, 5, "#42a5f5");
      fillRect(objeto, 9, 5, 10, 5, "#42a5f5");
      fillRect(objeto, 12, 5, 13, 5, "#42a5f5");
      maps.push({ id: "avion", name: "Avión", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#0288d1");
      const objeto = emptyGrid(null);
      fillRect(fondo, 0, 0, 19, 5, "#81d4fa");
      fillRect(objeto, 3, 5, 16, 8, "#6d4c41");
      fillRect(objeto, 5, 3, 8, 4, "#eceff1");
      fillRect(objeto, 9, 2, 10, 4, "#5d4037");
      fillRect(objeto, 11, 3, 14, 4, "#eceff1");
      maps.push({ id: "barco", name: "Barco", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#455a64");
      const objeto = emptyGrid(null);
      fillRect(fondo, 6, 1, 13, 10, "#cfd8dc");
      fillRect(objeto, 6, 1, 13, 1, "#37474f");
      fillRect(objeto, 6, 10, 13, 10, "#37474f");
      fillRect(objeto, 9, 4, 10, 7, "#90a4ae");
      fillRect(objeto, 7, 2, 8, 3, "#bbdefb");
      fillRect(objeto, 11, 2, 12, 3, "#bbdefb");
      maps.push({ id: "elevador", name: "Elevador", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#ffe0b2");
      const objeto = emptyGrid(null);
      fillRect(fondo, 3, 2, 16, 9, "#ffcc80");
      fillRect(objeto, 3, 2, 16, 2, "#ef6c00");
      fillRect(objeto, 3, 9, 16, 9, "#ef6c00");
      fillRect(objeto, 3, 2, 3, 9, "#ef6c00");
      fillRect(objeto, 16, 2, 16, 9, "#ef6c00");
      fillRect(objeto, 9, 2, 10, 9, "#e65100");
      maps.push({ id: "caja", name: "Caja", fondo, objeto });
    }
    {
      const fondo = emptyGrid("#e3f2fd");
      const objeto = emptyGrid(null);
      fillRect(fondo, 0, 8, 19, 11, "#bbdefb");
      fillRect(objeto, 6, 4, 13, 8, "#eceff1");
      fillRect(objeto, 7, 3, 12, 3, "#f5f5f5");
      fillRect(objeto, 8, 2, 11, 2, "#fafafa");
      fillRect(objeto, 9, 6, 10, 8, "#90a4ae");
      maps.push({ id: "iglu", name: "Iglú", fondo, objeto });
    }
    return maps;
  }

  const PRESET_MAPS = buildPresetMaps();

  function relationKey(a, b) {
    return [a, b].sort().join("|");
  }

  function getRelation(a, b) {
    return state.relations[relationKey(a, b)] || null;
  }

  function setRelation(a, b, type) {
    if (!a || !b || a === b) return;
    const key = relationKey(a, b);
    if (!type) delete state.relations[key];
    else state.relations[key] = type;
    save();
  }

  function petById(id) {
    return PET_TYPES.find((p) => p.id === id) || PET_TYPES[0];
  }

  function readSharedSave() {
    try {
      const raw = localStorage.getItem(SHARED_FOOD_KEY) || localStorage.getItem(SHARED_FOOD_BAK);
      const data = raw ? JSON.parse(raw) : { saves: [], faces: [], foods: [] };
      if (!Array.isArray(data.saves)) data.saves = [];
      if (!Array.isArray(data.faces)) data.faces = [];
      if (!Array.isArray(data.foods)) data.foods = [];
      return data;
    } catch (_err) {
      return { saves: [], faces: [], foods: [] };
    }
  }

  function writeSharedSave(data) {
    const json = JSON.stringify(data);
    localStorage.setItem(SHARED_FOOD_KEY, json);
    try {
      localStorage.setItem(SHARED_FOOD_BAK, json);
    } catch (_err) {
      /* copia */
    }
  }

  function makeFoodImage(color, emoji) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color || "#f59e0b";
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = "48px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji || "🍽️", 64, 68);
    return canvas.toDataURL("image/png");
  }

  function sharedKindFromType(type) {
    return type === "bebida" || type === "drink" ? "drink" : "food";
  }

  function typeFromSharedKind(kind) {
    return kind === "drink" ? "bebida" : "comida";
  }

  function toGameFood(shared) {
    const kind = sharedKindFromType(shared.kind || shared.type);
    const image =
      (Array.isArray(shared.frames) && shared.frames[0]) ||
      shared.drop ||
      shared.image ||
      makeFoodImage(shared.color, shared.emoji);
    return {
      id: shared.id,
      name: shared.name || (kind === "drink" ? "Bebida" : "Comida"),
      type: typeFromSharedKind(kind),
      kind,
      color: shared.color || "#f59e0b",
      emoji: shared.emoji || (kind === "drink" ? "🥤" : "🍽️"),
      image,
      ai: !!shared.ai,
    };
  }

  function toSharedFood(gameFood) {
    const kind = sharedKindFromType(gameFood.kind || gameFood.type);
    const image =
      gameFood.image ||
      (Array.isArray(gameFood.frames) && gameFood.frames[0]) ||
      makeFoodImage(gameFood.color, gameFood.emoji);
    return {
      id: gameFood.id || uid(),
      kind,
      name: String(gameFood.name || "").slice(0, 28),
      frames: [image],
      variantNames: [""],
      drop: kind === "drink" ? image : "",
      bottled: false,
      ai: false,
      color: gameFood.color || "#f59e0b",
      emoji: gameFood.emoji || (kind === "drink" ? "🥤" : "🍽️"),
      source: "countryball-game",
    };
  }

  function refreshFoodsFromShared() {
    const data = readSharedSave();
    state.foods = (data.foods || []).filter((food) => food && !food.ai).map(toGameFood);
  }

  function migrateLocalFoodsIntoShared(localFoods) {
    if (!Array.isArray(localFoods) || !localFoods.length) return;
    const data = readSharedSave();
    const ids = new Set((data.foods || []).map((f) => f.id));
    let changed = false;
    localFoods.forEach((food) => {
      if (!food || ids.has(food.id)) return;
      data.foods.push(toSharedFood(food));
      ids.add(food.id);
      changed = true;
    });
    if (changed) writeSharedSave(data);
  }

  function load() {
    let localFoods = [];
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("countryball-game-v1") || "{}");
      state.balls = Array.isArray(raw.balls) ? raw.balls : [];
      localFoods = Array.isArray(raw.foods) ? raw.foods : [];
      state.relations = raw.relations && typeof raw.relations === "object" ? raw.relations : {};
    } catch (_err) {
      state.balls = [];
      localFoods = [];
      state.relations = {};
    }
    migrateLocalFoodsIntoShared(localFoods);
    refreshFoodsFromShared();
    save();
  }

  function save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        balls: state.balls,
        relations: state.relations,
      })
    );
  }

  function deleteSharedFood(id) {
    const data = readSharedSave();
    data.foods = (data.foods || []).filter((item) => item.id !== id);
    writeSharedSave(data);
    refreshFoodsFromShared();
  }

  function show(name) {
    Object.values(screens).forEach((el) => el && el.classList.remove("active"));
    screens[name].classList.add("active");
    refreshFoodsFromShared();
    if (name === "library") renderLibrary();
    if (name === "setup") renderSetup();
    if (name === "relations") renderRelations();
    if (name === "zombieSetup") renderZombieSetup();
    if (name === "createBall") {
      clearFlagCanvas(true);
      updateFlagPreview();
    }
    if (name === "play") renderGiveFoods();
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function likesFood(ball, food) {
    return hashStr(ball.id + "|" + food.id) % 100 < 62;
  }

  function moodFor(reactions) {
    if (!reactions || !reactions.length) return "feliz";
    return reactions[reactions.length - 1].liked ? "encantado" : "disgustado";
  }

  /* ---------- Flag ---------- */
  const flagCanvas = $("flagCanvas");
  const flagCtx = flagCanvas.getContext("2d");
  const previewCanvas = $("flagPreview");
  const previewCtx = previewCanvas.getContext("2d");

  function clearFlagCanvas(withWhite) {
    flagCtx.clearRect(0, 0, flagCanvas.width, flagCanvas.height);
    if (withWhite) {
      flagCtx.fillStyle = "#ffffff";
      flagCtx.fillRect(0, 0, flagCanvas.width, flagCanvas.height);
    }
  }

  function flagPos(e) {
    const rect = flagCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * flagCanvas.width) / rect.width,
      y: ((e.clientY - rect.top) * flagCanvas.height) / rect.height,
    };
  }

  function paintFlag(e) {
    if (!state.flagDrawing) return;
    const p = flagPos(e);
    const size = Number($("flagBrush").value) || 14;
    flagCtx.lineCap = "round";
    flagCtx.lineJoin = "round";
    flagCtx.lineWidth = size;
    if (state.flagErase) {
      flagCtx.globalCompositeOperation = "destination-out";
      flagCtx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      flagCtx.globalCompositeOperation = "source-over";
      flagCtx.strokeStyle = $("flagColor").value;
    }
    flagCtx.lineTo(p.x, p.y);
    flagCtx.stroke();
    flagCtx.beginPath();
    flagCtx.moveTo(p.x, p.y);
    updateFlagPreview();
  }

  function drawHappyFace(ctx, size) {
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;
    ctx.save();
    ctx.strokeStyle = "#111";
    ctx.fillStyle = "#111";
    ctx.lineWidth = Math.max(3, size * 0.035);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx - r * 0.32, cy - r * 0.12, size * 0.045, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.32, cy - r * 0.12, size * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.08, r * 0.38, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function updateFlagPreview() {
    const size = previewCanvas.width;
    previewCtx.clearRect(0, 0, size, size);
    previewCtx.save();
    previewCtx.beginPath();
    previewCtx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
    previewCtx.clip();
    previewCtx.drawImage(flagCanvas, 0, 0, size, size);
    drawHappyFace(previewCtx, size);
    previewCtx.restore();
    previewCtx.beginPath();
    previewCtx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
    previewCtx.strokeStyle = "#111";
    previewCtx.lineWidth = 4;
    previewCtx.stroke();
  }

  function bakeCountryballImage() {
    const out = document.createElement("canvas");
    out.width = 256;
    out.height = 256;
    const ctx = out.getContext("2d");
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(flagCanvas, 0, 0, 256, 256);
    drawHappyFace(ctx, 256);
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 8;
    ctx.stroke();
    return out.toDataURL("image/png");
  }

  function saveBall() {
    const name = $("ballName").value.trim();
    if (!name) {
      alert("Poné un nombre para el countryball.");
      return;
    }
    state.balls.push({ id: uid(), name, image: bakeCountryballImage(), createdAt: Date.now() });
    save();
    $("ballName").value = "";
    clearFlagCanvas(true);
    updateFlagPreview();
    alert('Countryball "' + name + '" guardado con cara feliz.');
  }

  function saveFood() {
    const name = $("foodName").value.trim();
    if (!name) {
      alert("Poné un nombre.");
      return;
    }
    const type = $("foodType").value;
    const color = $("foodColor").value;
    const emoji = ($("foodEmoji").value || (type === "bebida" ? "🥤" : "🍽️")).slice(0, 4);
    const shared = toSharedFood({
      id: uid(),
      name,
      type,
      color,
      emoji,
      image: makeFoodImage(color, emoji),
    });
    const data = readSharedSave();
    data.foods.push(shared);
    writeSharedSave(data);
    refreshFoodsFromShared();
    $("foodName").value = "";
    alert('"' + name + '" guardada. También aparece en Comidas/Bebidas del administrador.');
  }

  /* ---------- Relations ---------- */
  function fillRelationSelects() {
    ["relA", "relB"].forEach((id) => {
      const sel = $(id);
      const prev = sel.value;
      sel.innerHTML = "";
      state.balls.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = b.id;
        opt.textContent = b.name;
        sel.appendChild(opt);
      });
      if (prev && state.balls.some((b) => b.id === prev)) sel.value = prev;
    });
  }

  function ballName(id) {
    const b = state.balls.find((x) => x.id === id);
    return b ? b.name : id;
  }

  function renderRelations() {
    fillRelationSelects();
    const list = $("relationsList");
    list.innerHTML = "";
    const entries = Object.keys(state.relations);
    if (!entries.length) {
      list.innerHTML = "<li class='hint'>Todavía no hay amistades ni enemistades.</li>";
      return;
    }
    entries.forEach((key) => {
      const [a, b] = key.split("|");
      const type = state.relations[key];
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML =
        '<div class="meta-col"><strong></strong><span class="relation-pill"></span></div>';
      li.querySelector("strong").textContent = ballName(a) + " ↔ " + ballName(b);
      const pill = li.querySelector(".relation-pill");
      pill.textContent = type === "friend" ? "Amistad" : "Enemistad";
      pill.classList.add(type === "friend" ? "friend" : "enemy");
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Quitar";
      del.onclick = () => {
        delete state.relations[key];
        save();
        renderRelations();
      };
      li.appendChild(del);
      list.appendChild(li);
    });
  }

  /* ---------- Library / Setup ---------- */
  function renderLibrary() {
    const balls = $("listBalls");
    const foods = $("listFoods");
    balls.innerHTML = "";
    foods.innerHTML = "";
    if (!state.balls.length) balls.innerHTML = "<li class='hint'>Todavía no hay countryballs.</li>";
    state.balls.forEach((b) => {
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML = '<img alt="" /><div class="meta-col"><strong></strong><small>Countryball</small></div>';
      li.querySelector("img").src = b.image;
      li.querySelector("strong").textContent = b.name;
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Borrar";
      del.onclick = () => {
        state.balls = state.balls.filter((x) => x.id !== b.id);
        Object.keys(state.relations).forEach((key) => {
          if (key.split("|").includes(b.id)) delete state.relations[key];
        });
        save();
        renderLibrary();
      };
      li.appendChild(del);
      balls.appendChild(li);
    });
    refreshFoodsFromShared();
    if (!state.foods.length) {
      foods.innerHTML = "<li class='hint'>Todavía no hay comidas/bebidas.</li>";
    }
    state.foods.forEach((f) => {
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML = '<img alt="" /><div class="meta-col"><strong></strong><small></small></div>';
      li.querySelector("img").src = f.image;
      li.querySelector("strong").textContent = (f.emoji || "") + " " + f.name;
      li.querySelector("small").textContent = f.type;
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Borrar";
      del.onclick = () => {
        deleteSharedFood(f.id);
        renderLibrary();
      };
      li.appendChild(del);
      foods.appendChild(li);
    });
  }

  function slotLabel(index) {
    if (index < 10) return String(index);
    if (index < 20) return "Shift+" + String(index - 10);
    return "—";
  }

  function controlHint(count) {
    if (count <= 5) return "WASD mueve · Z cambia · 0-9 también · mascotas solas · Click inspecciona";
    if (count <= 10) return "WASD mueve · Z no funciona (>5) · Usá 0-9 · mascotas solas";
    return "WASD mueve · Z no funciona · 0-9 y Shift+0-9 · mascotas solas";
  }

  function renderSetupPets() {
    const wrap = $("setupPets");
    wrap.innerHTML = "";
    const selected = state.balls.filter((b) => state.setupSelected.has(b.id));
    if (!selected.length) {
      wrap.innerHTML = "<p class='hint'>Elegí countryballs arriba para asignarles mascota.</p>";
      return;
    }
    selected.forEach((b) => {
      const row = document.createElement("div");
      row.className = "pet-row";
      row.innerHTML = "<img alt='' /><strong></strong>";
      row.querySelector("img").src = b.image;
      row.querySelector("strong").textContent = b.name;
      const sel = document.createElement("select");
      PET_TYPES.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.emoji ? p.emoji + " " + p.name : p.name;
        sel.appendChild(opt);
      });
      sel.value = state.petChoices[b.id] || "none";
      sel.onchange = () => {
        state.petChoices[b.id] = sel.value;
      };
      row.appendChild(sel);
      wrap.appendChild(row);
    });
  }

  function renderSetup() {
    const mapSel = $("setupMap");
    mapSel.innerHTML = "";
    PRESET_MAPS.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.name;
      mapSel.appendChild(opt);
    });
    const wrap = $("setupBalls");
    wrap.innerHTML = "";
    if (!state.balls.length) {
      wrap.innerHTML = "<p class='hint'>Creá al menos un countryball.</p>";
      $("setupPets").innerHTML = "";
      return;
    }
    state.balls.forEach((b) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pick-card" + (state.setupSelected.has(b.id) ? " selected" : "");
      card.innerHTML = "<img alt='' /><strong></strong>";
      card.querySelector("img").src = b.image;
      card.querySelector("strong").textContent = b.name;
      card.onclick = () => {
        if (state.setupSelected.has(b.id)) {
          state.setupSelected.delete(b.id);
          delete state.petChoices[b.id];
        } else if (state.setupSelected.size >= MAX_BALLS) {
          alert("Máximo " + MAX_BALLS + " countryballs por partida.");
          return;
        } else state.setupSelected.add(b.id);
        renderSetup();
      };
      wrap.appendChild(card);
    });
    renderSetupPets();
  }

  function getImage(src) {
    if (state.images.has(src)) return state.images.get(src);
    const img = new Image();
    img.src = src;
    state.images.set(src, img);
    return img;
  }

  function aliveActors() {
    return state.play ? state.play.actors.filter((a) => a.alive) : [];
  }

  function selectedActor() {
    if (!state.play) return null;
    return aliveActors().find((a) => a.id === state.play.selectedId) || null;
  }

  function selectByIndex(index) {
    const alive = aliveActors();
    if (index < 0 || index >= alive.length) return;
    state.play.selectedId = alive[index].id;
    renderInspect();
    updatePlayMeta();
  }

  function cycleWithZ() {
    const alive = aliveActors();
    if (alive.length > 5 || !alive.length) return;
    const idx = alive.findIndex((a) => a.id === state.play.selectedId);
    state.play.selectedId = alive[(idx + 1) % alive.length].id;
    renderInspect();
    updatePlayMeta();
  }

  function updatePlayMeta() {
    if (!state.play) return;
    const alive = aliveActors();
    const sel = selectedActor();
    const idx = sel ? alive.findIndex((a) => a.id === sel.id) : -1;
    $("playMeta").textContent =
      state.play.map.name +
      " · " +
      alive.length +
      " vivos · control: " +
      (sel ? sel.name + " [" + slotLabel(idx) + "]" : "ninguno");
    $("playHint").textContent = controlHint(alive.length);
  }

  function refreshZombieCountryUi() {
    const sel = $("zombieCountrySelect");
    const btn = $("btnSpawnZombieCountry");
    if (!state.play || state.play.mode !== "zombie") {
      sel.hidden = true;
      btn.hidden = true;
      return;
    }
    const bank = state.play.zombieBank;
    sel.innerHTML = "";
    if (!bank.length) {
      sel.hidden = true;
      btn.hidden = true;
      return;
    }
    sel.hidden = false;
    btn.hidden = false;
    bank.forEach((z, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = z.name;
      sel.appendChild(opt);
    });
  }

  function startGame() {
    const map = PRESET_MAPS.find((m) => m.id === $("setupMap").value) || PRESET_MAPS[0];
    const selected = state.balls.filter((b) => state.setupSelected.has(b.id)).slice(0, MAX_BALLS);
    if (!selected.length) {
      alert("Elegí al menos un countryball.");
      return;
    }
    const mode = (document.querySelector('input[name="playMode"]:checked') || {}).value || "vivir";
    const actors = selected.map((b, i) => ({
      id: b.id,
      name: b.name,
      image: b.image,
      x: 70 + (i % 8) * 70,
      y: 70 + Math.floor(i / 8) * 70,
      reactions: [],
      alive: true,
      petId: state.petChoices[b.id] || "none",
    }));
    const pets = [];
    actors.forEach((a) => {
      const pet = petById(a.petId);
      if (!pet || pet.id === "none") return;
      pets.push({
        id: "pet-" + a.id,
        ownerId: a.id,
        name: pet.name,
        emoji: pet.emoji,
        x: a.x + 28,
        y: a.y + 18,
        angle: Math.random() * Math.PI * 2,
      });
    });

    state.play = {
      map,
      mode,
      actors,
      pets,
      selectedId: actors[0].id,
      hunter: null,
      zombieBank: [],
      keys: Object.create(null),
      lastTs: 0,
    };

    $("playTitle").textContent = mode === "zombie" ? "Apocalipsis zombie" : "Vivir en el lugar";
    $("btnSpawnZombie").hidden = mode !== "zombie";
    refreshZombieCountryUi();
    show("play");
    renderInspect();
    renderGiveFoods();
    updatePlayMeta();
    state.play.lastTs = performance.now();
    requestAnimationFrame(tick);
  }

  function renderInspect() {
    const actor = selectedActor();
    const empty = $("inspectEmpty");
    const body = $("inspectBody");
    if (!actor) {
      empty.hidden = false;
      body.hidden = true;
      return;
    }
    empty.hidden = true;
    body.hidden = false;
    const alive = aliveActors();
    const idx = alive.findIndex((a) => a.id === actor.id);
    const pet = petById(actor.petId);
    $("inspectImg").src = actor.image;
    $("inspectName").textContent = actor.name;
    $("inspectSlot").textContent = "Tecla: " + slotLabel(idx);
    $("inspectPet").textContent =
      "Mascota: " + (pet.id === "none" ? "ninguna" : pet.emoji + " " + pet.name + " (se controla sola)");
    $("inspectMood").textContent = "Estado: " + moodFor(actor.reactions);
    const likes = actor.reactions.filter((r) => r.liked).slice(-3).map((r) => r.name);
    const dislikes = actor.reactions.filter((r) => !r.liked).slice(-3).map((r) => r.name);
    $("inspectLikes").textContent =
      (likes.length ? "Le gustó: " + likes.join(", ") + ". " : "Todavía no probó muchas cosas. ") +
      (dislikes.length ? "No le gustó: " + dislikes.join(", ") + "." : "");
  }

  function renderGiveFoods() {
    refreshFoodsFromShared();
    const wrap = $("giveFoods");
    wrap.innerHTML = "";
    if (!state.foods.length) {
      wrap.innerHTML = "<p class='hint'>Creá comidas o bebidas acá o en el taller del administrador.</p>";
      return;
    }
    state.foods.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card";
      btn.innerHTML = "<img alt='' /><strong></strong><small></small>";
      btn.querySelector("img").src = f.image;
      btn.querySelector("strong").textContent = (f.emoji || "") + " " + f.name;
      btn.querySelector("small").textContent = f.type;
      btn.onclick = () => giveFood(f);
      wrap.appendChild(btn);
    });
  }

  function giveFood(food) {
    const actor = selectedActor();
    const reactionEl = $("foodReaction");
    if (!actor) {
      reactionEl.textContent = "Elegí un countryball.";
      reactionEl.className = "reaction";
      return;
    }
    const liked = likesFood(actor, food);
    actor.reactions.push({ id: food.id, name: food.name, liked, at: Date.now() });
    reactionEl.textContent = liked
      ? "¡A " + actor.name + " le gusta " + food.name + "!"
      : actor.name + " no quiere " + food.name + ".";
    reactionEl.className = "reaction " + (liked ? "like" : "dislike");
    renderInspect();
  }

  const playCanvas = $("playCanvas");
  const playCtx = playCanvas.getContext("2d");

  function drawMapGrid(ctx, mapData, w, h) {
    const tw = w / MAP_COLS;
    const th = h / MAP_ROWS;
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const fondo = mapData.fondo[y][x];
        ctx.fillStyle = (fondo && fondo.color) || "#87ceeb";
        ctx.fillRect(x * tw, y * th, tw + 0.5, th + 0.5);
      }
    }
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const obj = mapData.objeto[y][x];
        if (!obj) continue;
        ctx.fillStyle = obj.color;
        ctx.fillRect(x * tw + tw * 0.15, y * th + th * 0.15, tw * 0.7, th * 0.7);
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.strokeRect(x * tw + tw * 0.15, y * th + th * 0.15, tw * 0.7, th * 0.7);
      }
    }
  }

  function spawnGenericZombie() {
    if (!state.play || state.play.mode !== "zombie") return;
    if (state.play.hunter) {
      alert("Ya hay un zombie activo. Esperá a que coma a uno.");
      return;
    }
    if (!aliveActors().length) {
      alert("No quedan countryballs.");
      return;
    }
    state.play.hunter = { kind: "generic", x: 40, y: 40, speed: 95 };
  }

  function spawnZombieCountry() {
    if (!state.play || state.play.mode !== "zombie") return;
    if (state.play.hunter) {
      alert("Ya hay un zombie activo. Esperá a que coma a uno.");
      return;
    }
    if (!state.play.zombieBank.length) {
      alert("No hay países zombies guardados.");
      return;
    }
    if (!aliveActors().length) {
      alert("No quedan countryballs vivos.");
      return;
    }
    const idx = Number($("zombieCountrySelect").value) || 0;
    const picked = state.play.zombieBank.splice(idx, 1)[0];
    if (!picked) return;
    state.play.hunter = {
      kind: "country",
      ref: picked,
      x: playCanvas.width - 40,
      y: 40,
      speed: 110,
    };
    refreshZombieCountryUi();
  }

  function eatVictim(victim) {
    victim.alive = false;
    state.play.pets = state.play.pets.filter((p) => p.ownerId !== victim.id);
    state.play.zombieBank.push({ id: victim.id, name: victim.name, image: victim.image });
    state.play.hunter = null;
    if (state.play.selectedId === victim.id) {
      const alive = aliveActors();
      state.play.selectedId = alive.length ? alive[0].id : null;
    }
    refreshZombieCountryUi();
    renderInspect();
    updatePlayMeta();
  }

  function updatePets(dt) {
    const p = state.play;
    if (!p) return;
    p.pets.forEach((pet) => {
      const owner = p.actors.find((a) => a.id === pet.ownerId && a.alive);
      if (!owner) return;
      pet.angle += dt * 1.4;
      const orbitX = owner.x + Math.cos(pet.angle) * 34;
      const orbitY = owner.y + Math.sin(pet.angle) * 28;
      let tx = orbitX;
      let ty = orbitY;
      if (p.hunter) {
        const dHunt = Math.hypot(p.hunter.x - owner.x, p.hunter.y - owner.y);
        if (dHunt < 160) {
          tx = p.hunter.x;
          ty = p.hunter.y;
        }
      }
      const dx = tx - pet.x;
      const dy = ty - pet.y;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = p.hunter && Math.hypot(p.hunter.x - owner.x, p.hunter.y - owner.y) < 160 ? 190 : 120;
      pet.x += (dx / dist) * speed * dt;
      pet.y += (dy / dist) * speed * dt;
      if (p.hunter && Math.hypot(p.hunter.x - pet.x, p.hunter.y - pet.y) < PET_R + 18) {
        const ang = Math.atan2(p.hunter.y - pet.y, p.hunter.x - pet.x);
        p.hunter.x += Math.cos(ang) * 90 * dt;
        p.hunter.y += Math.sin(ang) * 90 * dt;
        if (Math.hypot(p.hunter.x - pet.x, p.hunter.y - pet.y) < PET_R + 10) {
          p.hunter = null;
        }
      }
    });
  }

  function applyRelations(dt) {
    const alive = aliveActors();
    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i];
        const b = alive[j];
        const rel = getRelation(a.id, b.id);
        if (!rel) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const force = rel === "friend" ? 28 : -36;
        if (rel === "friend" && dist < 70) continue;
        if (rel === "enemy" && dist > 170) continue;
        const fx = (dx / dist) * force * dt;
        const fy = (dy / dist) * force * dt;
        a.x += fx;
        a.y += fy;
        b.x -= fx;
        b.y -= fy;
        a.x = Math.max(BALL_R, Math.min(playCanvas.width - BALL_R, a.x));
        a.y = Math.max(BALL_R, Math.min(playCanvas.height - BALL_R, a.y));
        b.x = Math.max(BALL_R, Math.min(playCanvas.width - BALL_R, b.x));
        b.y = Math.max(BALL_R, Math.min(playCanvas.height - BALL_R, b.y));
      }
    }
  }

  function tick(ts) {
    if (!state.play || !screens.play.classList.contains("active")) return;
    const dt = Math.min(0.05, (ts - state.play.lastTs) / 1000 || 0.016);
    state.play.lastTs = ts;

    const actor = selectedActor();
    const speed = 170;
    if (actor) {
      let mx = 0;
      let my = 0;
      const k = state.play.keys;
      if (k.a || k.A || k.ArrowLeft) mx -= 1;
      if (k.d || k.D || k.ArrowRight) mx += 1;
      if (k.w || k.W || k.ArrowUp) my -= 1;
      if (k.s || k.S || k.ArrowDown) my += 1;
      if (mx || my) {
        const len = Math.hypot(mx, my) || 1;
        actor.x += (mx / len) * speed * dt;
        actor.y += (my / len) * speed * dt;
        actor.x = Math.max(BALL_R, Math.min(playCanvas.width - BALL_R, actor.x));
        actor.y = Math.max(BALL_R, Math.min(playCanvas.height - BALL_R, actor.y));
      }
    }

    applyRelations(dt);
    updatePets(dt);

    const hunter = state.play.hunter;
    if (hunter) {
      const alive = aliveActors();
      let target = null;
      let best = Infinity;
      alive.forEach((a) => {
        const d = Math.hypot(a.x - hunter.x, a.y - hunter.y);
        if (d < best) {
          best = d;
          target = a;
        }
      });
      if (target) {
        const ang = Math.atan2(target.y - hunter.y, target.x - hunter.x);
        hunter.x += Math.cos(ang) * hunter.speed * dt;
        hunter.y += Math.sin(ang) * hunter.speed * dt;
        if (best < BALL_R + 16) eatVictim(target);
      } else {
        state.play.hunter = null;
      }
    }

    drawPlay();
    requestAnimationFrame(tick);
  }

  function drawPlay() {
    const p = state.play;
    drawMapGrid(playCtx, p.map, playCanvas.width, playCanvas.height);

    if (p.hunter) {
      const h = p.hunter;
      if (h.kind === "country" && h.ref) {
        const img = getImage(h.ref.image);
        playCtx.save();
        playCtx.beginPath();
        playCtx.arc(h.x, h.y, BALL_R, 0, Math.PI * 2);
        playCtx.clip();
        if (img.complete) playCtx.drawImage(img, h.x - BALL_R, h.y - BALL_R, BALL_R * 2, BALL_R * 2);
        playCtx.fillStyle = "rgba(40,120,40,0.45)";
        playCtx.fillRect(h.x - BALL_R, h.y - BALL_R, BALL_R * 2, BALL_R * 2);
        playCtx.restore();
        playCtx.beginPath();
        playCtx.arc(h.x, h.y, BALL_R, 0, Math.PI * 2);
        playCtx.strokeStyle = "#1b5e20";
        playCtx.lineWidth = 4;
        playCtx.stroke();
      } else {
        playCtx.beginPath();
        playCtx.fillStyle = "#3f7a3a";
        playCtx.arc(h.x, h.y, 16, 0, Math.PI * 2);
        playCtx.fill();
        playCtx.strokeStyle = "#111";
        playCtx.lineWidth = 2;
        playCtx.stroke();
      }
    }

    p.pets.forEach((pet) => {
      playCtx.beginPath();
      playCtx.fillStyle = "#fff8e1";
      playCtx.arc(pet.x, pet.y, PET_R, 0, Math.PI * 2);
      playCtx.fill();
      playCtx.strokeStyle = "#111";
      playCtx.lineWidth = 2;
      playCtx.stroke();
      playCtx.font = "16px sans-serif";
      playCtx.textAlign = "center";
      playCtx.textBaseline = "middle";
      playCtx.fillText(pet.emoji, pet.x, pet.y + 1);
    });

    const alive = aliveActors();
    alive.forEach((a, index) => {
      const img = getImage(a.image);
      playCtx.save();
      if (a.id === p.selectedId) {
        playCtx.beginPath();
        playCtx.arc(a.x, a.y, BALL_R + 6, 0, Math.PI * 2);
        playCtx.strokeStyle = "#f4b942";
        playCtx.lineWidth = 4;
        playCtx.stroke();
      }
      playCtx.beginPath();
      playCtx.arc(a.x, a.y, BALL_R, 0, Math.PI * 2);
      playCtx.clip();
      if (img.complete) playCtx.drawImage(img, a.x - BALL_R, a.y - BALL_R, BALL_R * 2, BALL_R * 2);
      else {
        playCtx.fillStyle = "#fff";
        playCtx.fillRect(a.x - BALL_R, a.y - BALL_R, BALL_R * 2, BALL_R * 2);
      }
      playCtx.restore();
      playCtx.beginPath();
      playCtx.arc(a.x, a.y, BALL_R, 0, Math.PI * 2);
      playCtx.strokeStyle = "#111";
      playCtx.lineWidth = 3;
      playCtx.stroke();
      playCtx.fillStyle = "#111";
      playCtx.font = "12px Trebuchet MS, sans-serif";
      playCtx.textAlign = "center";
      playCtx.fillText(a.name + " [" + slotLabel(index) + "]", a.x, a.y + BALL_R + 14);
    });
  }

  function exitPlay() {
    state.play = null;
    show("setup");
  }

  /* ---------- Zombie Video (live MediaRecorder 15 min) ---------- */
  const VIDEO_SECONDS = 15 * 60;
  const VIDEO_W = 960;
  const VIDEO_H = 540;
  const LIVE_FPS = 30;

  function renderZombieSetup() {
    const mapSel = $("zombieMap");
    mapSel.innerHTML = "";
    PRESET_MAPS.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.name;
      mapSel.appendChild(opt);
    });

    const wrap = $("zombieCast");
    wrap.innerHTML = "";
    if (!state.balls.length) {
      wrap.innerHTML = "<p class='hint'>Creá countryballs primero.</p>";
      $("zombieSurvivorsSetup").innerHTML = "";
      return;
    }
    state.balls.forEach((b) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pick-card" + (state.zombieCast.has(b.id) ? " selected" : "");
      card.innerHTML = "<img alt='' /><strong></strong>";
      card.querySelector("img").src = b.image;
      card.querySelector("strong").textContent = b.name;
      card.onclick = () => {
        if (state.zombieCast.has(b.id)) {
          state.zombieCast.delete(b.id);
          state.zombieSurvivors.delete(b.id);
        } else {
          state.zombieCast.add(b.id);
        }
        renderZombieSetup();
      };
      wrap.appendChild(card);
    });

    const surv = $("zombieSurvivorsSetup");
    surv.innerHTML = "";
    const cast = state.balls.filter((b) => state.zombieCast.has(b.id));
    if (!cast.length) {
      surv.innerHTML = "<p class='hint'>Primero elegí quiénes participan.</p>";
      return;
    }
    cast.forEach((b) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pick-card" + (state.zombieSurvivors.has(b.id) ? " selected" : "");
      card.innerHTML = "<img alt='' /><strong></strong><small>Sobrevive</small>";
      card.querySelector("img").src = b.image;
      card.querySelector("strong").textContent = b.name;
      card.onclick = () => {
        if (state.zombieSurvivors.has(b.id)) state.zombieSurvivors.delete(b.id);
        else state.zombieSurvivors.add(b.id);
        renderZombieSetup();
      };
      surv.appendChild(card);
    });
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function phaseAt(t) {
    if (t < 180) return "intro";
    if (t < 420) return "panic";
    if (t < 720) return "discuss";
    return "escape";
  }

  function videoLineFor(cast, phase, tick, mapName) {
    const a = cast[Math.floor(seeded(tick * 3.1) * cast.length) % cast.length];
    const b = cast[Math.floor(seeded(tick * 7.7 + 2) * cast.length) % cast.length];
    const rel = getRelation(a.id, b.id);
    const pool = {
      intro: [
        a.name + ": Este lugar se siente raro.",
        a.name + ": ¿Alguien más vio eso afuera?",
        a.name + ": Si vamos a escapar, hay que organizarnos.",
      ],
      panic: [
        a.name + ": ¡Zombies cerca! No se separen.",
        a.name + ": ¡Corran hacia el otro lado del mapa!",
        a.name + ": Escucho pasos. Muchos pasos.",
      ],
      discuss:
        rel === "friend"
          ? [
              a.name + ": " + b.name + ", quedate conmigo.",
              b.name + ": Voy con " + a.name + ". Confío.",
              a.name + ": Juntos salimos de " + mapName + ".",
            ]
          : rel === "enemy"
            ? [
                a.name + ": No quiero estar cerca de " + b.name + ".",
                b.name + ": " + a.name + " solo piensa en sí.",
                a.name + ": Si " + b.name + " falla, nos comen.",
              ]
            : [
                a.name + ": " + b.name + ", ¿viste una salida?",
                b.name + ": Discutamos menos y miremos el mapa.",
                a.name + ": Alguien cubra la puerta.",
              ],
      escape: [
        a.name + ": Última chance. Por allá.",
        a.name + ": Quien pueda, que escape ahora.",
        b.name + ": No miro atrás. Me voy.",
      ],
    };
    return pool[phase][Math.floor(seeded(tick) * pool[phase].length) % pool[phase].length];
  }

  function appendChat(text) {
    const log = $("zombieChat");
    const line = document.createElement("div");
    line.className = "chat-line";
    const parts = String(text).split(": ");
    if (parts.length > 1) {
      const strong = document.createElement("strong");
      strong.textContent = parts.shift();
      line.appendChild(strong);
      line.appendChild(document.createTextNode(": " + parts.join(": ")));
    } else {
      line.textContent = text;
    }
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function renderVideoCast(cast, survivors) {
    const wrap = $("zombieVideoCast");
    wrap.innerHTML = "";
    cast.forEach((c) => {
      const chip = document.createElement("div");
      chip.className = "cast-chip";
      chip.innerHTML = "<img alt='' /><span></span>";
      chip.querySelector("img").src = c.image;
      chip.querySelector("span").textContent =
        c.name + (survivors.has(c.id) ? " ★" : "");
      wrap.appendChild(chip);
    });
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function setVideoProgress(pct, text) {
    $("zombieProgressBar").style.width = Math.max(0, Math.min(100, pct)) + "%";
    $("zombieProgressText").textContent = text;
  }

  function buildVideoScene(cast, map, survivorIds) {
    const actors = cast.map((c, i) => {
      const ang = (i / Math.max(1, cast.length)) * Math.PI * 2;
      return {
        id: c.id,
        name: c.name,
        image: c.image,
        img: getImage(c.image),
        x: VIDEO_W * 0.35 + Math.cos(ang) * 70,
        y: VIDEO_H * 0.45 + Math.sin(ang) * 50,
        vx: Math.cos(ang + 1.2) * 28,
        vy: Math.sin(ang + 0.7) * 22,
        alive: true,
        survivor: survivorIds.has(c.id),
        panic: 0,
      };
    });
    return {
      map,
      mapName: map.name,
      actors,
      zombies: [],
      subtitle: "Empieza el escape en " + map.name + ".",
      phase: "intro",
      t: 0,
      survivorIds,
      nextSubtitleAt: 12,
      camX: 0,
      camY: 0,
      nextZombieAt: 25,
    };
  }

  function clampActor(a, w, h) {
    const m = 36;
    if (a.x < m) {
      a.x = m;
      a.vx = Math.abs(a.vx);
    }
    if (a.x > w - m) {
      a.x = w - m;
      a.vx = -Math.abs(a.vx);
    }
    if (a.y < 70) {
      a.y = 70;
      a.vy = Math.abs(a.vy);
    }
    if (a.y > h - 90) {
      a.y = h - 90;
      a.vy = -Math.abs(a.vy);
    }
  }

  function simulateVideoScene(scene, t, dt) {
    scene.t = t;
    const prevPhase = scene.phase;
    scene.phase = phaseAt(t);
    if (scene.phase !== prevPhase) {
      scene.subtitle =
        "Narrador: La situación en " + scene.mapName + " pasa a " + scene.phase + ".";
      scene.nextSubtitleAt = t + 10;
    }

    const w = VIDEO_W;
    const h = VIDEO_H;
    const living = () => scene.actors.filter((a) => a.alive);

    // Movimiento continuo (estilo animación countryball): velocidad suave, sin teleports
    scene.actors.forEach((a, i) => {
      if (!a.alive) return;
      let ax = 0;
      let ay = 0;

      // Deambular suave
      const wobble = 0.35 + seeded(i * 9.1) * 0.45;
      ax += Math.cos(t * wobble + i) * 18;
      ay += Math.sin(t * wobble * 0.85 + i * 1.3) * 14;

      // Huir de zombies cercanos
      scene.zombies.forEach((z) => {
        const dx = a.x - z.x;
        const dy = a.y - z.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 180) {
          const force = (180 - d) * 1.8;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
          a.panic = Math.min(1, a.panic + dt * 0.4);
        }
      });
      a.panic = Math.max(0, a.panic - dt * 0.08);

      // Amigos se acercan / enemigos se alejan (continuo)
      living().forEach((b) => {
        if (b.id === a.id) return;
        const rel = getRelation(a.id, b.id);
        if (!rel) return;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (rel === "friend" && d > 90) {
          ax += (dx / d) * 22;
          ay += (dy / d) * 22;
        } else if (rel === "enemy" && d < 140) {
          ax -= (dx / d) * 30;
          ay -= (dy / d) * 30;
        }
      });

      // En escape, sobrevivientes van hacia la salida (derecha)
      if (scene.phase === "escape" && a.survivor) {
        ax += 40;
        ay += Math.sin(t + i) * 8;
      }

      a.vx += ax * dt;
      a.vy += ay * dt;
      const maxSp = 55 + a.panic * 45;
      const sp = Math.hypot(a.vx, a.vy) || 1;
      if (sp > maxSp) {
        a.vx = (a.vx / sp) * maxSp;
        a.vy = (a.vy / sp) * maxSp;
      }
      a.vx *= 0.985;
      a.vy *= 0.985;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      clampActor(a, w, h);
    });

    // Zombies entran desde los bordes, sin saltar al centro
    if (t >= scene.nextZombieAt && scene.zombies.length < 10) {
      const side = Math.floor(seeded(scene.zombies.length * 3.3 + t * 0.01) * 4);
      let zx = 20;
      let zy = h / 2;
      if (side === 0) {
        zx = 20;
        zy = 80 + seeded(t) * (h - 160);
      } else if (side === 1) {
        zx = w - 20;
        zy = 80 + seeded(t + 1) * (h - 160);
      } else if (side === 2) {
        zx = 40 + seeded(t + 2) * (w - 80);
        zy = 70;
      } else {
        zx = 40 + seeded(t + 3) * (w - 80);
        zy = h - 90;
      }
      scene.zombies.push({
        x: zx,
        y: zy,
        vx: 0,
        vy: 0,
        speed: 32 + seeded(scene.zombies.length + 4) * 28,
        id: scene.zombies.length,
      });
      scene.nextZombieAt = t + 35 + seeded(scene.zombies.length) * 25;
      if (scene.zombies.length === 1 || scene.zombies.length % 3 === 0) {
        scene.subtitle = "¡Un zombie entra a " + scene.mapName + "!";
        scene.nextSubtitleAt = t + 8;
      }
    }

    scene.zombies.forEach((z) => {
      const prey = living();
      if (!prey.length) return;
      let target = prey[0];
      let best = Infinity;
      prey.forEach((a) => {
        // Prefieren no-sobrevivientes si hay
        const bias = a.survivor ? 40 : 0;
        const d = Math.hypot(a.x - z.x, a.y - z.y) + bias;
        if (d < best) {
          best = d;
          target = a;
        }
      });
      const ang = Math.atan2(target.y - z.y, target.x - z.x);
      z.vx += Math.cos(ang) * z.speed * dt * 1.6;
      z.vy += Math.sin(ang) * z.speed * dt * 1.6;
      const zsp = Math.hypot(z.vx, z.vy) || 1;
      if (zsp > z.speed) {
        z.vx = (z.vx / zsp) * z.speed;
        z.vy = (z.vy / zsp) * z.speed;
      }
      z.x += z.vx * dt;
      z.y += z.vy * dt;

      const realDist = Math.hypot(target.x - z.x, target.y - z.y);
      if (realDist < 30 && t > 90 && !target.survivor) {
        target.alive = false;
        target.vx = 0;
        target.vy = 0;
        scene.subtitle = target.name + " fue alcanzado por un zombie.";
        scene.nextSubtitleAt = t + 10;
      }
    });

    // Diálogo periódico sin cambiar de "escena"
    if (t >= scene.nextSubtitleAt) {
      scene.subtitle = videoLineFor(living().length ? living() : scene.actors, scene.phase, Math.floor(t), scene.mapName);
      scene.nextSubtitleAt = t + 14 + seeded(t) * 10;
    }

    // Final continuo: no-sobrevivientes se apagan suave; sobrevivientes siguen vivos
    if (t >= VIDEO_SECONDS - 20) {
      const names = scene.actors.filter((a) => a.survivor).map((a) => a.name).join(", ");
      scene.subtitle = "Sobreviven: " + names;
      scene.actors.forEach((a) => {
        if (!a.survivor && a.alive && t >= VIDEO_SECONDS - 12) {
          a.alive = false;
        }
      });
    }

    // Cámara suave siguiendo al grupo (sin cortes)
    const aliveNow = living();
    if (aliveNow.length) {
      let cx = 0;
      let cy = 0;
      aliveNow.forEach((a) => {
        cx += a.x;
        cy += a.y;
      });
      cx /= aliveNow.length;
      cy /= aliveNow.length;
      const targetCamX = (cx - w / 2) * 0.08;
      const targetCamY = (cy - h / 2) * 0.08;
      scene.camX += (targetCamX - scene.camX) * Math.min(1, dt * 1.5);
      scene.camY += (targetCamY - scene.camY) * Math.min(1, dt * 1.5);
    }
  }

  function drawVideoFrame(ctx, scene) {
    ctx.save();
    ctx.translate(-(scene.camX || 0), -(scene.camY || 0));
    drawMapGrid(ctx, scene.map, VIDEO_W, VIDEO_H);

    scene.zombies.forEach((z) => {
      const zx = z.x;
      const zy = z.y;
      ctx.beginPath();
      ctx.fillStyle = "#2e7d32";
      ctx.arc(zx, zy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#c8ffc8";
      ctx.beginPath();
      ctx.arc(zx - 5, zy - 3, 2.5, 0, Math.PI * 2);
      ctx.arc(zx + 5, zy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.font = "11px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Zombie", zx, zy + 28);
    });

    scene.actors.forEach((a) => {
      if (!a.alive) return;
      ctx.save();
      if (a.survivor) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, 30, 0, Math.PI * 2);
        ctx.strokeStyle = "#f4b942";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(a.x, a.y, 24, 0, Math.PI * 2);
      ctx.clip();
      if (a.img && a.img.complete) ctx.drawImage(a.img, a.x - 24, a.y - 24, 48, 48);
      else {
        ctx.fillStyle = "#fff";
        ctx.fillRect(a.x - 24, a.y - 24, 48, 48);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(a.x, a.y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.font = "12px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(a.name + (a.survivor ? " ★" : ""), a.x, a.y + 40);
    });
    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, VIDEO_W, 54);
    ctx.fillRect(0, VIDEO_H - 78, VIDEO_W, 78);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px Trebuchet MS, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Lugar: " + scene.mapName, 16, 28);
    ctx.fillText("Fase: " + scene.phase + " · plano continuo", 16, 48);
    ctx.textAlign = "right";
    ctx.fillText(formatClock(scene.t) + " / 15:00", VIDEO_W - 16, 34);

    ctx.fillStyle = "#fff";
    ctx.font = "18px Trebuchet MS, sans-serif";
    ctx.textAlign = "left";
    const sub = scene.subtitle || "";
    ctx.fillText(sub.length > 90 ? sub.slice(0, 87) + "…" : sub, 16, VIDEO_H - 36);
    ctx.font = "13px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#cde8da";
    const living = scene.actors.filter((a) => a.alive).map((a) => a.name).join(", ");
    const surv = scene.actors.filter((a) => a.survivor).map((a) => a.name).join(", ");
    ctx.fillText(
      "En pantalla: " + (living || "nadie") + " · Sobreviven: " + surv + " · Zombies: " + scene.zombies.length,
      16,
      VIDEO_H - 14
    );
  }

  function pickRecorderMime() {
    const options = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    for (let i = 0; i < options.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(options[i])) return options[i];
    }
    return "";
  }

  function startZombieVideo() {
    const cast = state.balls.filter((b) => state.zombieCast.has(b.id));
    if (cast.length < 2) {
      alert("Elegí al menos 2 countryballs para participar.");
      return;
    }
    const survivors = cast.filter((b) => state.zombieSurvivors.has(b.id));
    if (!survivors.length) {
      alert("Elegí al menos 1 sobreviviente (de los que participan).");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      alert("Este navegador no puede grabar video en vivo (MediaRecorder).");
      return;
    }

    const map = PRESET_MAPS.find((m) => m.id === $("zombieMap").value) || PRESET_MAPS[0];
    if (state.video && state.video.objectUrl) URL.revokeObjectURL(state.video.objectUrl);
    if (state.video && state.video.raf) cancelAnimationFrame(state.video.raf);
    if (state.video && state.video.recorder && state.video.recorder.state !== "inactive") {
      try {
        state.video.recorder.stop();
      } catch (_err) {
        /* ignore */
      }
    }

    const canvas = $("zombieRenderCanvas");
    canvas.width = VIDEO_W;
    canvas.height = VIDEO_H;
    canvas.hidden = false;
    const ctx = canvas.getContext("2d");
    const survivorIds = new Set(survivors.map((s) => s.id));
    const scene = buildVideoScene(cast, map, survivorIds);

    const mime = pickRecorderMime();
    const stream = canvas.captureStream(LIVE_FPS);
    const chunks = [];
    let recorder;
    try {
      recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_500_000 })
        : new MediaRecorder(stream, { videoBitsPerSecond: 2_500_000 });
    } catch (_err) {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };

    state.video = {
      cast,
      map,
      mapName: map.name,
      survivorIds,
      scene,
      recorder,
      stream,
      chunks,
      objectUrl: null,
      blob: null,
      aborted: false,
      startedAt: 0,
      lastTs: 0,
      raf: 0,
      lastChatSec: -1,
    };

    const player = $("zombiePlayer");
    player.hidden = true;
    player.removeAttribute("src");
    player.load();
    $("btnDownloadVideo").hidden = true;
    $("zombieChat").innerHTML = "";
    $("zombieResult").textContent = "";
    $("zombieResult").className = "reaction";
    $("zombieProgressWrap").hidden = false;
    renderVideoCast(cast, survivorIds);
    show("zombieVideo");
    setVideoProgress(0, "Grabando en vivo 00:00 / 15:00…");
    $("zombiePhase").textContent = "GRABANDO EN VIVO · 15:00";
    appendChat("Narrador: Grabación real en " + map.name + ".");
    appendChat(
      "Narrador: Participan " +
        cast.map((c) => c.name).join(", ") +
        ". Sobreviven " +
        survivors.map((s) => s.name).join(", ") +
        "."
    );
    $("btnStartZombieVideo").disabled = true;

    recorder.onstop = () => {
      if (!state.video || state.video.aborted) {
        $("btnStartZombieVideo").disabled = false;
        return;
      }
      const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
      state.video.blob = blob;
      state.video.objectUrl = URL.createObjectURL(blob);
      player.hidden = false;
      player.src = state.video.objectUrl;
      const dl = $("btnDownloadVideo");
      dl.hidden = false;
      dl.href = state.video.objectUrl;
      dl.download = "countryball-zombi-video-15min.webm";
      setVideoProgress(100, "Grabación lista: 15:00 reales. Ya se puede descargar.");
      $("zombiePhase").textContent = "Video real listo · 15:00 · " + map.name;
      const names = survivors.map((s) => s.name).join(", ");
      $("zombieResult").textContent = "Sobreviviente(s) decididos: " + names + ".";
      $("zombieResult").className = "reaction like";
      appendChat("Narrador: Video real de 15 minutos terminado. Sobreviven " + names + ".");
      $("btnStartZombieVideo").disabled = false;
      try {
        stream.getTracks().forEach((t) => t.stop());
      } catch (_err) {
        /* ignore */
      }
    };

    recorder.start(1000);
    state.video.startedAt = performance.now();
    state.video.lastTs = state.video.startedAt;

    function tickLive(now) {
      if (!state.video || state.video.aborted) return;
      const elapsed = (now - state.video.startedAt) / 1000;
      const dt = Math.min(0.05, (now - state.video.lastTs) / 1000 || 0.016);
      state.video.lastTs = now;

      if (elapsed >= VIDEO_SECONDS) {
        simulateVideoScene(scene, VIDEO_SECONDS, dt);
        drawVideoFrame(ctx, scene);
        setVideoProgress(100, "Finalizando grabación real 15:00…");
        if (recorder.state === "recording") recorder.stop();
        return;
      }

      simulateVideoScene(scene, elapsed, dt);
      drawVideoFrame(ctx, scene);
      const sec = Math.floor(elapsed);
      if (sec !== state.video.lastChatSec && sec % 18 === 0) {
        state.video.lastChatSec = sec;
        appendChat("[" + formatClock(elapsed) + "] " + scene.subtitle);
      }
      setVideoProgress(
        (elapsed / VIDEO_SECONDS) * 100,
        "Grabando EN VIVO " + formatClock(elapsed) + " / 15:00"
      );
      $("zombiePhase").textContent =
        "EN VIVO · " + formatClock(elapsed) + " / 15:00 · " + scene.phase + " · " + scene.mapName;
      state.video.raf = requestAnimationFrame(tickLive);
    }

    state.video.raf = requestAnimationFrame(tickLive);
  }

  function exitZombieVideo() {
    if (state.video) {
      state.video.aborted = true;
      if (state.video.raf) cancelAnimationFrame(state.video.raf);
      if (state.video.recorder && state.video.recorder.state !== "inactive") {
        try {
          state.video.recorder.stop();
        } catch (_err) {
          /* ignore */
        }
      }
      if (state.video.stream) {
        try {
          state.video.stream.getTracks().forEach((t) => t.stop());
        } catch (_err) {
          /* ignore */
        }
      }
      if (state.video.objectUrl) URL.revokeObjectURL(state.video.objectUrl);
    }
    state.video = null;
    $("btnDownloadVideo").hidden = true;
    $("btnStartZombieVideo").disabled = false;
    const player = $("zombiePlayer");
    player.hidden = true;
    player.removeAttribute("src");
    player.load();
    show("zombieSetup");
  }

  function digitFromEvent(e) {
    if (e.code && /^Digit[0-9]$/.test(e.code)) return Number(e.code.slice(5));
    if (e.code && /^Numpad[0-9]$/.test(e.code)) return Number(e.code.slice(6));
    if (e.key >= "0" && e.key <= "9") return Number(e.key);
    return null;
  }

  function bind() {
    $("btnGoPlay").onclick = () => show("setup");
    $("btnGoCreateBall").onclick = () => show("createBall");
    $("btnGoCreateFood").onclick = () => show("createFood");
    $("btnGoLibrary").onclick = () => show("library");
    $("btnGoRelations").onclick = () => show("relations");
    $("btnGoZombieVideo").onclick = () => show("zombieSetup");
    $("btnExitPlay").onclick = exitPlay;
    $("btnSaveBall").onclick = saveBall;
    $("btnSaveFood").onclick = saveFood;
    $("btnStartGame").onclick = startGame;
    $("btnSpawnZombie").onclick = spawnGenericZombie;
    $("btnSpawnZombieCountry").onclick = spawnZombieCountry;
    $("btnStartZombieVideo").onclick = startZombieVideo;
    $("btnExitZombieVideo").onclick = exitZombieVideo;

    $("btnAddFriend").onclick = () => {
      setRelation($("relA").value, $("relB").value, "friend");
      renderRelations();
    };
    $("btnAddEnemy").onclick = () => {
      setRelation($("relA").value, $("relB").value, "enemy");
      renderRelations();
    };
    $("btnRemoveRelation").onclick = () => {
      setRelation($("relA").value, $("relB").value, null);
      renderRelations();
    };

    window.addEventListener("storage", (e) => {
      if (e.key !== SHARED_FOOD_KEY && e.key !== SHARED_FOOD_BAK) return;
      refreshFoodsFromShared();
      if (screens.library.classList.contains("active")) renderLibrary();
      if (screens.play.classList.contains("active")) renderGiveFoods();
    });

    document.querySelectorAll("[data-back]").forEach((btn) => {
      btn.onclick = () => show(btn.getAttribute("data-back"));
    });

    $("btnFlagEraser").onclick = () => {
      state.flagErase = !state.flagErase;
      $("btnFlagEraser").textContent = state.flagErase ? "Pintar" : "Borrar";
    };
    $("btnFlagClear").onclick = () => {
      clearFlagCanvas(true);
      updateFlagPreview();
    };

    flagCanvas.addEventListener("pointerdown", (e) => {
      state.flagDrawing = true;
      flagCanvas.setPointerCapture(e.pointerId);
      flagCtx.beginPath();
      paintFlag(e);
    });
    flagCanvas.addEventListener("pointermove", paintFlag);
    flagCanvas.addEventListener("pointerup", () => {
      state.flagDrawing = false;
      flagCtx.beginPath();
    });
    flagCanvas.addEventListener("pointerleave", () => {
      state.flagDrawing = false;
      flagCtx.beginPath();
    });

    playCanvas.addEventListener("pointerdown", (e) => {
      if (!state.play || e.button !== 0) return;
      const rect = playCanvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * playCanvas.width) / rect.width;
      const y = ((e.clientY - rect.top) * playCanvas.height) / rect.height;
      const hit = aliveActors()
        .slice()
        .reverse()
        .find((a) => Math.hypot(a.x - x, a.y - y) <= BALL_R);
      if (hit) {
        state.play.selectedId = hit.id;
        renderInspect();
        updatePlayMeta();
        $("foodReaction").textContent = "";
        $("foodReaction").className = "reaction";
      }
    });

    window.addEventListener("keydown", (e) => {
      if (!state.play || !screens.play.classList.contains("active")) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      state.play.keys[e.key] = true;
      if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        cycleWithZ();
        return;
      }
      const digit = digitFromEvent(e);
      if (digit === null) return;
      e.preventDefault();
      if (e.shiftKey) {
        if (aliveActors().length > 10) selectByIndex(digit + 10);
        return;
      }
      selectByIndex(digit);
    });

    window.addEventListener("keyup", (e) => {
      if (!state.play) return;
      state.play.keys[e.key] = false;
    });
  }

  load();
  bind();
  clearFlagCanvas(true);
  updateFlagPreview();
})();
