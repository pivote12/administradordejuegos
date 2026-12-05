(() => {
  "use strict";

  const STORAGE_KEY = "countryball-game-v1";
  const MAP_COLS = 20;
  const MAP_ROWS = 12;
  const TILE = 32;
  const BALL_R = 22;

  const state = {
    balls: [],
    maps: [],
    foods: [],
    flagDrawing: false,
    flagErase: false,
    mapPainting: false,
    mapErase: false,
    setupSelected: new Set(),
    play: null,
    images: new Map(),
  };

  const $ = (id) => document.getElementById(id);
  const screens = {
    title: $("screenTitle"),
    createBall: $("screenCreateBall"),
    createMap: $("screenCreateMap"),
    createFood: $("screenCreateFood"),
    library: $("screenLibrary"),
    setup: $("screenSetup"),
    play: $("screenPlay"),
  };

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.balls = Array.isArray(raw.balls) ? raw.balls : [];
      state.maps = Array.isArray(raw.maps) ? raw.maps : [];
      state.foods = Array.isArray(raw.foods) ? raw.foods : [];
    } catch (_err) {
      state.balls = [];
      state.maps = [];
      state.foods = [];
    }
  }

  function save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        balls: state.balls,
        maps: state.maps,
        foods: state.foods,
      })
    );
  }

  function show(name) {
    Object.values(screens).forEach((el) => el.classList.remove("active"));
    screens[name].classList.add("active");
    if (name === "library") renderLibrary();
    if (name === "setup") renderSetup();
    if (name === "createBall") {
      clearFlagCanvas(true);
      updateFlagPreview();
    }
    if (name === "createMap") {
      ensureMapDraft();
      drawMapEditor();
    }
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
    const h = hashStr(ball.id + "|" + food.id);
    return h % 100 < 62;
  }

  function moodFor(ball, reactions) {
    if (!reactions || !reactions.length) return "feliz";
    const last = reactions[reactions.length - 1];
    return last.liked ? "encantado" : "disgustado";
  }

  /* ---------- Flag creator ---------- */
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
    const scaleX = flagCanvas.width / rect.width;
    const scaleY = flagCanvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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

    // eyes
    ctx.beginPath();
    ctx.arc(cx - r * 0.32, cy - r * 0.12, size * 0.045, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.32, cy - r * 0.12, size * 0.045, 0, Math.PI * 2);
    ctx.fill();

    // smile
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
    const image = bakeCountryballImage();
    const ball = {
      id: uid(),
      name,
      image,
      createdAt: Date.now(),
    };
    state.balls.push(ball);
    save();
    $("ballName").value = "";
    clearFlagCanvas(true);
    updateFlagPreview();
    alert('Countryball "' + name + '" guardado con cara feliz.');
  }

  /* ---------- Map creator ---------- */
  let mapDraft = null;
  const mapEditor = $("mapEditor");
  const mapCtx = mapEditor.getContext("2d");

  function emptyGrid() {
    return Array.from({ length: MAP_ROWS }, () =>
      Array.from({ length: MAP_COLS }, () => null)
    );
  }

  function ensureMapDraft() {
    if (!mapDraft) {
      mapDraft = {
        fondo: emptyGrid(),
        objeto: emptyGrid(),
      };
      // default grass-ish background strip
      for (let y = 0; y < MAP_ROWS; y++) {
        for (let x = 0; x < MAP_COLS; x++) {
          mapDraft.fondo[y][x] = { color: "#87ceeb" };
          if (y >= MAP_ROWS - 4) mapDraft.fondo[y][x] = { color: "#4ade80" };
        }
      }
    }
  }

  function mapPos(e) {
    const rect = mapEditor.getBoundingClientRect();
    const scaleX = mapEditor.width / rect.width;
    const scaleY = mapEditor.height / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / TILE);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / TILE);
    return {
      x: Math.max(0, Math.min(MAP_COLS - 1, x)),
      y: Math.max(0, Math.min(MAP_ROWS - 1, y)),
    };
  }

  function paintMapCell(e) {
    if (!state.mapPainting) return;
    ensureMapDraft();
    const p = mapPos(e);
    const mode = $("blockMode").value;
    if (state.mapErase) {
      mapDraft[mode][p.y][p.x] = null;
      if (mode === "fondo") mapDraft.fondo[p.y][p.x] = { color: "#87ceeb" };
    } else {
      mapDraft[mode][p.y][p.x] = { color: $("blockColor").value };
    }
    drawMapEditor();
  }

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

  function drawMapEditor() {
    ensureMapDraft();
    drawMapGrid(mapCtx, mapDraft, mapEditor.width, mapEditor.height);
    mapCtx.strokeStyle = "rgba(0,0,0,0.12)";
    for (let x = 0; x <= MAP_COLS; x++) {
      mapCtx.beginPath();
      mapCtx.moveTo(x * TILE + 0.5, 0);
      mapCtx.lineTo(x * TILE + 0.5, mapEditor.height);
      mapCtx.stroke();
    }
    for (let y = 0; y <= MAP_ROWS; y++) {
      mapCtx.beginPath();
      mapCtx.moveTo(0, y * TILE + 0.5);
      mapCtx.lineTo(mapEditor.width, y * TILE + 0.5);
      mapCtx.stroke();
    }
  }

  function saveMap() {
    const name = $("mapName").value.trim();
    if (!name) {
      alert("Poné un nombre para el mapa.");
      return;
    }
    ensureMapDraft();
    state.maps.push({
      id: uid(),
      name,
      fondo: JSON.parse(JSON.stringify(mapDraft.fondo)),
      objeto: JSON.parse(JSON.stringify(mapDraft.objeto)),
      createdAt: Date.now(),
    });
    save();
    $("mapName").value = "";
    mapDraft = null;
    ensureMapDraft();
    drawMapEditor();
    alert('Mapa "' + name + '" guardado.');
  }

  /* ---------- Food creator ---------- */
  function saveFood() {
    const name = $("foodName").value.trim();
    if (!name) {
      alert("Poné un nombre.");
      return;
    }
    state.foods.push({
      id: uid(),
      name,
      type: $("foodType").value,
      color: $("foodColor").value,
      emoji: ($("foodEmoji").value || "🍽️").slice(0, 4),
      createdAt: Date.now(),
    });
    save();
    $("foodName").value = "";
    alert('"' + name + '" guardada.');
  }

  /* ---------- Library ---------- */
  function renderLibrary() {
    const balls = $("listBalls");
    const maps = $("listMaps");
    const foods = $("listFoods");
    balls.innerHTML = "";
    maps.innerHTML = "";
    foods.innerHTML = "";

    if (!state.balls.length) balls.innerHTML = "<li class='hint'>Todavía no hay countryballs.</li>";
    state.balls.forEach((b) => {
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML =
        '<img src="' +
        b.image +
        '" alt="" /><div class="meta-col"><strong></strong><small>Countryball</small></div>';
      li.querySelector("strong").textContent = b.name;
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Borrar";
      del.onclick = () => {
        state.balls = state.balls.filter((x) => x.id !== b.id);
        save();
        renderLibrary();
      };
      li.appendChild(del);
      balls.appendChild(li);
    });

    if (!state.maps.length) maps.innerHTML = "<li class='hint'>Todavía no hay mapas.</li>";
    state.maps.forEach((m) => {
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML = '<div class="meta-col"><strong></strong><small>Mapa</small></div>';
      li.querySelector("strong").textContent = m.name;
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Borrar";
      del.onclick = () => {
        state.maps = state.maps.filter((x) => x.id !== m.id);
        save();
        renderLibrary();
      };
      li.appendChild(del);
      maps.appendChild(li);
    });

    if (!state.foods.length) foods.innerHTML = "<li class='hint'>Todavía no hay comidas/bebidas.</li>";
    state.foods.forEach((f) => {
      const li = document.createElement("li");
      li.className = "asset-item";
      li.innerHTML =
        '<div class="meta-col"><strong></strong><small></small></div>';
      li.querySelector("strong").textContent = (f.emoji || "") + " " + f.name;
      li.querySelector("small").textContent = f.type;
      const del = document.createElement("button");
      del.className = "btn danger";
      del.textContent = "Borrar";
      del.onclick = () => {
        state.foods = state.foods.filter((x) => x.id !== f.id);
        save();
        renderLibrary();
      };
      li.appendChild(del);
      foods.appendChild(li);
    });
  }

  /* ---------- Setup / Play ---------- */
  function renderSetup() {
    const mapSel = $("setupMap");
    mapSel.innerHTML = "";
    if (!state.maps.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Creá un mapa primero";
      mapSel.appendChild(opt);
    } else {
      state.maps.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.name;
        mapSel.appendChild(opt);
      });
    }

    const wrap = $("setupBalls");
    wrap.innerHTML = "";
    if (!state.balls.length) {
      wrap.innerHTML = "<p class='hint'>Creá al menos un countryball.</p>";
      return;
    }
    state.balls.forEach((b) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pick-card" + (state.setupSelected.has(b.id) ? " selected" : "");
      card.innerHTML = '<img alt="" /><strong></strong>';
      card.querySelector("img").src = b.image;
      card.querySelector("strong").textContent = b.name;
      card.onclick = () => {
        if (state.setupSelected.has(b.id)) state.setupSelected.delete(b.id);
        else state.setupSelected.add(b.id);
        renderSetup();
      };
      wrap.appendChild(card);
    });
  }

  function getImage(src) {
    if (state.images.has(src)) return state.images.get(src);
    const img = new Image();
    img.src = src;
    state.images.set(src, img);
    return img;
  }

  function startGame() {
    const mapId = $("setupMap").value;
    const map = state.maps.find((m) => m.id === mapId);
    if (!map) {
      alert("Necesitás un mapa.");
      return;
    }
    const selected = state.balls.filter((b) => state.setupSelected.has(b.id));
    if (!selected.length) {
      alert("Elegí al menos un countryball.");
      return;
    }
    const mode = (document.querySelector('input[name="playMode"]:checked') || {}).value || "vivir";

    const actors = selected.map((b, i) => ({
      id: b.id,
      name: b.name,
      image: b.image,
      x: 80 + i * 70,
      y: 80 + (i % 3) * 60,
      vx: 0,
      vy: 0,
      reactions: [],
      infected: false,
    }));

    state.play = {
      map,
      mode,
      actors,
      selectedId: actors[0].id,
      zombies: [],
      zombiePaused: false,
      keys: Object.create(null),
      lastTs: 0,
      spawnAcc: 0,
      foodLog: {},
    };

    $("playTitle").textContent = mode === "zombie" ? "Apocalipsis zombie" : "Vivir en el lugar";
    $("playMeta").textContent = map.name + " · " + actors.length + " countryballs";
    $("btnPauseZombies").hidden = mode !== "zombie";
    $("btnPauseZombies").textContent = "Pausar zombies";
    show("play");
    renderInspect();
    renderGiveFoods();
    state.play.lastTs = performance.now();
    requestAnimationFrame(tick);
  }

  function selectedActor() {
    if (!state.play) return null;
    return state.play.actors.find((a) => a.id === state.play.selectedId) || null;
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
    $("inspectImg").src = actor.image;
    $("inspectName").textContent = actor.name;
    $("inspectMood").textContent =
      "Estado: " + (actor.infected ? "zombie" : moodFor(actor, actor.reactions));
    const likes = actor.reactions.filter((r) => r.liked).slice(-3).map((r) => r.name);
    const dislikes = actor.reactions.filter((r) => !r.liked).slice(-3).map((r) => r.name);
    $("inspectLikes").textContent =
      (likes.length ? "Le gustó: " + likes.join(", ") + ". " : "Todavía no probó muchas cosas. ") +
      (dislikes.length ? "No le gustó: " + dislikes.join(", ") + "." : "");
  }

  function renderGiveFoods() {
    const wrap = $("giveFoods");
    wrap.innerHTML = "";
    if (!state.foods.length) {
      wrap.innerHTML = "<p class='hint'>Creá comidas o bebidas primero.</p>";
      return;
    }
    state.foods.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card";
      btn.innerHTML = "<strong></strong><small></small>";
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
      reactionEl.textContent = "Seleccioná un countryball.";
      reactionEl.className = "reaction";
      return;
    }
    if (actor.infected) {
      reactionEl.textContent = actor.name + " está zombie y no come.";
      reactionEl.className = "reaction dislike";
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

  function hitActor(x, y) {
    for (let i = state.play.actors.length - 1; i >= 0; i--) {
      const a = state.play.actors[i];
      const dx = x - a.x;
      const dy = y - a.y;
      if (dx * dx + dy * dy <= BALL_R * BALL_R) return a;
    }
    return null;
  }

  function canvasPos(e) {
    const rect = playCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * playCanvas.width) / rect.width,
      y: ((e.clientY - rect.top) * playCanvas.height) / rect.height,
    };
  }

  function spawnZombie() {
    state.play.zombies.push({
      x: Math.random() * playCanvas.width,
      y: Math.random() * playCanvas.height,
      speed: 40 + Math.random() * 40,
    });
  }

  function tick(ts) {
    if (!state.play || !screens.play.classList.contains("active")) return;
    const dt = Math.min(0.05, (ts - state.play.lastTs) / 1000 || 0.016);
    state.play.lastTs = ts;

    const actor = selectedActor();
    const speed = 160;
    if (actor && !actor.infected) {
      let mx = 0;
      let my = 0;
      const k = state.play.keys;
      if (k.ArrowLeft || k.a || k.A) mx -= 1;
      if (k.ArrowRight || k.d || k.D) mx += 1;
      if (k.ArrowUp || k.w || k.W) my -= 1;
      if (k.ArrowDown || k.s || k.S) my += 1;
      if (mx || my) {
        const len = Math.hypot(mx, my) || 1;
        actor.x += (mx / len) * speed * dt;
        actor.y += (my / len) * speed * dt;
      }
      actor.x = Math.max(BALL_R, Math.min(playCanvas.width - BALL_R, actor.x));
      actor.y = Math.max(BALL_R, Math.min(playCanvas.height - BALL_R, actor.y));
    }

    if (state.play.mode === "zombie" && !state.play.zombiePaused) {
      state.play.spawnAcc += dt;
      if (state.play.spawnAcc > 3.5) {
        state.play.spawnAcc = 0;
        spawnZombie();
      }
      state.play.zombies.forEach((z) => {
        let target = null;
        let best = Infinity;
        state.play.actors.forEach((a) => {
          if (a.infected) return;
          const d = Math.hypot(a.x - z.x, a.y - z.y);
          if (d < best) {
            best = d;
            target = a;
          }
        });
        if (target) {
          const ang = Math.atan2(target.y - z.y, target.x - z.x);
          z.x += Math.cos(ang) * z.speed * dt;
          z.y += Math.sin(ang) * z.speed * dt;
          if (best < BALL_R + 14) target.infected = true;
        }
      });
    }

    drawPlay();
    requestAnimationFrame(tick);
  }

  function drawPlay() {
    const p = state.play;
    drawMapGrid(playCtx, p.map, playCanvas.width, playCanvas.height);

    p.zombies.forEach((z) => {
      playCtx.beginPath();
      playCtx.fillStyle = "#3f7a3a";
      playCtx.arc(z.x, z.y, 14, 0, Math.PI * 2);
      playCtx.fill();
      playCtx.strokeStyle = "#111";
      playCtx.lineWidth = 2;
      playCtx.stroke();
      playCtx.fillStyle = "#9ef0a0";
      playCtx.beginPath();
      playCtx.arc(z.x - 4, z.y - 2, 2, 0, Math.PI * 2);
      playCtx.arc(z.x + 4, z.y - 2, 2, 0, Math.PI * 2);
      playCtx.fill();
    });

    p.actors.forEach((a) => {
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
      if (img.complete) {
        playCtx.drawImage(img, a.x - BALL_R, a.y - BALL_R, BALL_R * 2, BALL_R * 2);
      } else {
        playCtx.fillStyle = "#fff";
        playCtx.fillRect(a.x - BALL_R, a.y - BALL_R, BALL_R * 2, BALL_R * 2);
      }
      playCtx.restore();
      if (a.infected) {
        playCtx.fillStyle = "rgba(40,120,40,0.45)";
        playCtx.beginPath();
        playCtx.arc(a.x, a.y, BALL_R, 0, Math.PI * 2);
        playCtx.fill();
      }
      playCtx.beginPath();
      playCtx.arc(a.x, a.y, BALL_R, 0, Math.PI * 2);
      playCtx.strokeStyle = "#111";
      playCtx.lineWidth = 3;
      playCtx.stroke();
      playCtx.fillStyle = "#111";
      playCtx.font = "12px Trebuchet MS, sans-serif";
      playCtx.textAlign = "center";
      playCtx.fillText(a.name, a.x, a.y + BALL_R + 14);
    });
  }

  function exitPlay() {
    state.play = null;
    show("setup");
  }

  /* ---------- Events ---------- */
  function bind() {
    $("btnGoPlay").onclick = () => show("setup");
    $("btnGoCreateBall").onclick = () => show("createBall");
    $("btnGoCreateMap").onclick = () => show("createMap");
    $("btnGoCreateFood").onclick = () => show("createFood");
    $("btnGoLibrary").onclick = () => show("library");
    $("btnExitPlay").onclick = exitPlay;
    $("btnSaveBall").onclick = saveBall;
    $("btnSaveMap").onclick = saveMap;
    $("btnSaveFood").onclick = saveFood;
    $("btnStartGame").onclick = startGame;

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

    $("btnMapErase").onclick = () => {
      state.mapErase = !state.mapErase;
      $("btnMapErase").textContent = state.mapErase ? "Pintar" : "Goma";
    };
    $("btnMapClear").onclick = () => {
      mapDraft = null;
      ensureMapDraft();
      drawMapEditor();
    };

    mapEditor.addEventListener("pointerdown", (e) => {
      state.mapPainting = true;
      mapEditor.setPointerCapture(e.pointerId);
      paintMapCell(e);
    });
    mapEditor.addEventListener("pointermove", paintMapCell);
    mapEditor.addEventListener("pointerup", () => {
      state.mapPainting = false;
    });

    playCanvas.addEventListener("pointerdown", (e) => {
      if (!state.play) return;
      const p = canvasPos(e);
      if (e.button === 0) {
        const hit = hitActor(p.x, p.y);
        if (hit) {
          state.play.selectedId = hit.id;
          renderInspect();
          $("foodReaction").textContent = "";
          $("foodReaction").className = "reaction";
        }
      } else if (e.button === 2) {
        const actor = selectedActor();
        if (actor && !actor.infected) {
          actor.x = p.x;
          actor.y = p.y;
        }
      }
    });
    playCanvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("keydown", (e) => {
      if (!state.play) return;
      state.play.keys[e.key] = true;
    });
    window.addEventListener("keyup", (e) => {
      if (!state.play) return;
      state.play.keys[e.key] = false;
    });

    $("btnPauseZombies").onclick = () => {
      if (!state.play) return;
      state.play.zombiePaused = !state.play.zombiePaused;
      $("btnPauseZombies").textContent = state.play.zombiePaused
        ? "Reanudar zombies"
        : "Pausar zombies";
    };
  }

  load();
  bind();
  clearFlagCanvas(true);
  updateFlagPreview();
  ensureMapDraft();
  drawMapEditor();
})();
