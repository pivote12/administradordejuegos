(() => {
  "use strict";

  const SAVE_KEY = "countryball-game-world-v1";
  const CELL = 8;
  const MOODS = ["feliz", "triste", "enojado", "asustado"];
  const NAME_ES = {
    "United States of America": "Estados Unidos",
    "New Zealand": "Nueva Zelanda",
    Russia: "Rusia",
    France: "Francia",
    Norway: "Noruega",
    Canada: "Canadá",
    Netherlands: "Países Bajos",
    China: "China",
    Australia: "Australia",
    Brazil: "Brasil",
    Chile: "Chile",
    "French Southern and Antarctic Lands": "Tierras Australes Francesas",
    Greenland: "Groenlandia",
    India: "India",
    Indonesia: "Indonesia",
    Japan: "Japón",
    Argentina: "Argentina",
    Kazakhstan: "Kazajistán",
    Mexico: "México",
    "South Africa": "Sudáfrica",
    Algeria: "Argelia",
    Spain: "España",
    "Democratic Republic of the Congo": "República Democrática del Congo",
    Mongolia: "Mongolia",
    "Saudi Arabia": "Arabia Saudita",
    Portugal: "Portugal",
    Iran: "Irán",
    Colombia: "Colombia",
    Mali: "Malí",
    Morocco: "Marruecos",
    Peru: "Perú",
    Sudan: "Sudán",
    Libya: "Libia",
    Pakistan: "Pakistán",
    Venezuela: "Venezuela",
    Niger: "Níger",
    Sweden: "Suecia",
    Mozambique: "Mozambique",
    Ethiopia: "Etiopía",
    "United Kingdom": "Reino Unido",
    Angola: "Angola",
    Chad: "Chad",
    Myanmar: "Birmania",
    Namibia: "Namibia",
    Bolivia: "Bolivia",
    Philippines: "Filipinas",
    "Papua New Guinea": "Papúa Nueva Guinea",
    Mauritania: "Mauritania",
    Uzbekistan: "Uzbekistán",
    Somalia: "Somalia",
    Italy: "Italia",
    Afghanistan: "Afganistán",
    Ukraine: "Ucrania",
    Malaysia: "Malasia",
    Thailand: "Tailandia",
    Turkey: "Turquía",
    "United Republic of Tanzania": "Tanzania",
    Egypt: "Egipto",
    Zambia: "Zambia",
    Nigeria: "Nigeria",
    "Central African Republic": "República Centroafricana",
    Ecuador: "Ecuador",
    Finland: "Finlandia",
    Vietnam: "Vietnam",
    Turkmenistan: "Turkmenistán",
    "South Sudan": "Sudán del Sur",
    Madagascar: "Madagascar",
    Cameroon: "Camerún",
    Botswana: "Botsuana",
    Yemen: "Yemen",
    Iraq: "Irak",
    Kenya: "Kenia",
    Oman: "Omán",
    Germany: "Alemania",
    Paraguay: "Paraguay",
    "South Georgia and the Islands": "Islas Georgias del Sur",
    "Republic of the Congo": "República del Congo",
    Laos: "Laos",
    Greece: "Grecia",
    Poland: "Polonia",
    "Western Sahara": "Sáhara Occidental",
    Zimbabwe: "Zimbabue",
    Belarus: "Bielorrusia",
    "Burkina Faso": "Burkina Faso",
    Kyrgyzstan: "Kirguistán",
    Romania: "Rumania",
    "The Bahamas": "Bahamas",
    Guinea: "Guinea",
    "South Korea": "Corea del Sur",
    "Ivory Coast": "Costa de Marfil",
    Eritrea: "Eritrea",
    Cuba: "Cuba",
    Guyana: "Guyana",
    Gabon: "Gabón",
    Iceland: "Islandia",
    "North Korea": "Corea del Norte",
    Tajikistan: "Tayikistán",
    Syria: "Siria",
    Nepal: "Nepal",
    Uganda: "Uganda",
    "Equatorial Guinea": "Guinea Ecuatorial",
    Tunisia: "Túnez",
    Ghana: "Ghana",
    Honduras: "Honduras",
    Bangladesh: "Bangladés",
    Senegal: "Senegal",
    Uruguay: "Uruguay",
    "Costa Rica": "Costa Rica",
    Malawi: "Malaui",
    Croatia: "Croacia",
    Vanuatu: "Vanuatu",
    Cambodia: "Camboya",
    Denmark: "Dinamarca",
    Somaliland: "Somalilandia",
    Nicaragua: "Nicaragua",
    Azerbaijan: "Azerbaiyán",
    Austria: "Austria",
    Hungary: "Hungría",
    Benin: "Benín",
    Bulgaria: "Bulgaria",
    Jordan: "Jordania",
    Ireland: "Irlanda",
    Latvia: "Letonia",
    Liberia: "Liberia",
    Suriname: "Surinam",
    Georgia: "Georgia",
    Czechia: "Chequia",
    "United Arab Emirates": "Emiratos Árabes Unidos",
    Guatemala: "Guatemala",
    "Republic of Serbia": "Serbia",
    Lithuania: "Lituania",
    Panama: "Panamá",
    Estonia: "Estonia",
    Taiwan: "Taiwán",
    "Bosnia and Herzegovina": "Bosnia y Herzegovina",
    Moldova: "Moldavia",
    Slovakia: "Eslovaquia",
    Togo: "Togo",
    "Sierra Leone": "Sierra Leona",
    Switzerland: "Suiza",
    "Dominican Republic": "República Dominicana",
    "Sri Lanka": "Sri Lanka",
    Belgium: "Bélgica",
    Armenia: "Armenia",
    "Cabo Verde": "Cabo Verde",
    Israel: "Israel",
    Haiti: "Haití",
    Bhutan: "Bután",
    "Guinea-Bissau": "Guinea-Bisáu",
    Lesotho: "Lesoto",
    Slovenia: "Eslovenia",
    "North Macedonia": "Macedonia del Norte",
    Belize: "Belice",
    Montenegro: "Montenegro",
    "El Salvador": "El Salvador",
    Kuwait: "Kuwait",
    Djibouti: "Yibuti",
    Kosovo: "Kosovo",
    Gambia: "Gambia",
    eSwatini: "Esuatini",
    Palestine: "Palestina",
    Jamaica: "Jamaica",
    "Puerto Rico": "Puerto Rico",
    Qatar: "Catar",
    "Baykonur Cosmodrome": "Cosmódromo de Baikonur",
    "Siachen Glacier": "Glaciar de Siachen",
    "Saint Lucia": "Santa Lucía",
  };

  const $ = (id) => document.getElementById(id);
  const canvas = $("worldCanvas");
  const ctx = canvas.getContext("2d");

  let cols = 0;
  let rows = 0;
  let base = null;
  let owners = null;
  let countryList = [];
  let faces = {};
  let ready = false;
  let loading = false;
  let mode = "";
  let brush = 0;
  let selected = 0;
  let draft = new Set();
  let draftFrom = new Map();
  let draftColor = "#f4b942";
  let draftFlag = "";
  let counts = null;
  let ballCache = null;
  let view = { scale: 1, x: 0, y: 0 };
  let fitted = false;
  const flags = new Map();
  let drawRaf = 0;
  let stroke = null;

  function esName(country) {
    return NAME_ES[country.name] || country.name;
  }

  function colorFor(index) {
    const hue = (index * 137.508) % 360;
    return "hsl(" + hue.toFixed(1) + " 64% 46%)";
  }

  function countryColor(index) {
    const country = countryList[index - 1];
    return (country && country.color) || colorFor(index);
  }

  function setStatus(text) {
    $("worldStatus").textContent = text;
  }

  function invalidate() {
    counts = null;
    ballCache = null;
  }

  function ownerCounts() {
    if (!counts) {
      counts = new Uint32Array(countryList.length + 1);
      for (let i = 0; i < owners.length; i++) counts[owners[i]]++;
    }
    return counts;
  }

  function balls() {
    if (ballCache) return ballCache;
    const acc = countryList.map(() => ({ sx: 0, sy: 0, n: 0 }));
    for (let i = 0; i < owners.length; i++) {
      const id = owners[i];
      if (!id) continue;
      const row = (i / cols) | 0;
      const col = i - row * cols;
      const item = acc[id - 1];
      item.sx += col + 0.5;
      item.sy += row + 0.5;
      item.n++;
    }
    ballCache = [];
    acc.forEach((item, index) => {
      if (!item.n) return;
      ballCache.push({
        index: index + 1,
        x: (item.sx / item.n) * CELL,
        y: (item.sy / item.n) * CELL,
        n: item.n,
      });
    });
    return ballCache;
  }

  function decode(rowsRle) {
    const out = new Uint16Array(rowsRle.length * cols);
    rowsRle.forEach((row, r) => {
      let c = 0;
      for (let i = 0; i < row.length; i += 2) {
        const id = row[i];
        const n = row[i + 1];
        for (let k = 0; k < n; k++) out[r * cols + c + k] = id;
        c += n;
      }
    });
    return out;
  }

  function readSave() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    } catch (_err) {
      return {};
    }
  }

  function applySave(saved) {
    const extra = Array.isArray(saved.created) ? saved.created : [];
    extra.forEach((item) => {
      if (!item || !item.id) return;
      countryList.push({
        id: String(item.id),
        name: String(item.name || "País nuevo"),
        iso2: "",
        color: item.color || colorFor(countryList.length + 1),
        flag: item.flag || "",
        created: true,
      });
    });
    const byId = new Map(countryList.map((country, index) => [country.id, index + 1]));
    owners = new Uint16Array(base);
    if (Array.isArray(saved.claims)) {
      saved.claims.forEach((pair) => {
        if (!pair || pair.length < 2) return;
        const index = Number(pair[0]);
        const owner = byId.get(String(pair[1])) || 0;
        if (index >= 0 && index < owners.length && owner) owners[index] = owner;
      });
    }
    faces = saved.faces && typeof saved.faces === "object" ? saved.faces : {};
  }

  function persist() {
    const claims = [];
    for (let i = 0; i < owners.length; i++) {
      const now = owners[i] ? countryList[owners[i] - 1].id : "";
      const was = base[i] ? countryList[base[i] - 1].id : "";
      if (now !== was) claims.push([i, now]);
    }
    const created = countryList.filter((country) => country.created).map((country) => ({
      id: country.id,
      name: country.name,
      color: country.color,
      flag: country.flag || "",
    }));
    localStorage.setItem(SAVE_KEY, JSON.stringify({ created, claims, faces }));
  }

  async function ensureData() {
    if (ready || loading) return ready;
    loading = true;
    setStatus("Cargando el mapa…");
    try {
      const res = await fetch("world-grid.json?v=cbg9", { cache: "no-store" });
      if (!res.ok) throw new Error("mapa");
      const data = await res.json();
      cols = data.cols;
      rows = data.rows;
      countryList = data.countries.map((country) => ({
        id: country.id,
        name: country.name,
        iso2: country.iso2 || "",
        color: "",
        flag: "",
        created: false,
      }));
      base = decode(data.rowsRle);
      applySave(readSave());
      ready = true;
      invalidate();
      setStatus("Arrastrá un país para moverlo, o tocá su countryball para cambiarle la cara.");
      countryList.forEach(ensureFlag);
      return true;
    } catch (_err) {
      setStatus("No se pudo cargar el mapa de países.");
      return false;
    } finally {
      loading = false;
    }
  }

  function ensureFlag(country) {
    const src = country.flag || (country.iso2 ? "https://flagcdn.com/w80/" + country.iso2.toLowerCase() + ".png" : "");
    if (!src) return null;
    if (flags.has(src)) return flags.get(src);
    const img = new Image();
    img.onload = () => requestDraw();
    img.onerror = () => {
      img.failed = true;
    };
    img.src = src;
    flags.set(src, img);
    return img;
  }

  function showScreen() {
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    $("screenWorld").classList.add("active");
  }

  function showTitle() {
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    $("screenTitle").classList.add("active");
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width));
    const height = Math.max(280, Math.floor(rect.height));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (!fitted) fit();
    requestDraw();
  }

  function fit() {
    const mapW = cols * CELL;
    const mapH = rows * CELL;
    const pad = 16;
    view.scale = Math.min((canvas.width - pad * 2) / mapW, (canvas.height - pad * 2) / mapH);
    view.x = (canvas.width - mapW * view.scale) / 2;
    view.y = (canvas.height - mapH * view.scale) / 2;
    fitted = true;
  }

  function requestDraw() {
    if (drawRaf) return;
    drawRaf = requestAnimationFrame(() => {
      drawRaf = 0;
      draw();
    });
  }

  function drawFace(mood, radius) {
    const eye = radius * 0.16;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.28, -radius * 0.12, eye, eye * 1.25, 0, 0, Math.PI * 2);
    ctx.ellipse(radius * 0.28, -radius * 0.12, eye, eye * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#161616";
    const pupil = mood === "asustado" ? eye * 0.72 : eye * 0.48;
    ctx.beginPath();
    ctx.arc(-radius * 0.28, -radius * 0.08, pupil, 0, Math.PI * 2);
    ctx.arc(radius * 0.28, -radius * 0.08, pupil, 0, Math.PI * 2);
    ctx.fill();
    if (mood === "enojado") {
      ctx.strokeStyle = "#161616";
      ctx.lineWidth = Math.max(2, radius * 0.08);
      ctx.beginPath();
      ctx.moveTo(-radius * 0.46, -radius * 0.42);
      ctx.lineTo(-radius * 0.08, -radius * 0.28);
      ctx.moveTo(radius * 0.46, -radius * 0.42);
      ctx.lineTo(radius * 0.08, -radius * 0.28);
      ctx.stroke();
    }
    ctx.strokeStyle = "#161616";
    ctx.lineWidth = Math.max(2, radius * 0.07);
    ctx.beginPath();
    if (mood === "feliz") {
      ctx.arc(0, radius * 0.12, radius * 0.28, 0.15, Math.PI - 0.15);
    } else if (mood === "triste") {
      ctx.arc(0, radius * 0.48, radius * 0.26, Math.PI + 0.25, -0.25);
    } else if (mood === "asustado") {
      ctx.ellipse(0, radius * 0.32, radius * 0.12, radius * 0.16, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(-radius * 0.24, radius * 0.32);
      ctx.lineTo(radius * 0.24, radius * 0.32);
    }
    ctx.stroke();
  }

  function draw() {
    if (!ready) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1b4f73";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const mapW = cols * CELL;
    const mapH = rows * CELL;
    ctx.save();
    ctx.translate(view.x, view.y);
    ctx.scale(view.scale, view.scale);
    ctx.fillStyle = "#8ec6ea";
    ctx.fillRect(0, 0, mapW, mapH);
    for (let i = 0; i < owners.length; i++) {
      const owner = owners[i];
      const row = (i / cols) | 0;
      const col = i - row * cols;
      const x = col * CELL;
      const y = row * CELL;
      if (owner) {
        ctx.fillStyle = countryColor(owner);
        ctx.fillRect(x + 0.4, y + 0.4, CELL - 0.8, CELL - 0.8);
      }
      if (draft.has(i)) {
        ctx.fillStyle = draftColor;
        ctx.fillRect(x + 0.4, y + 0.4, CELL - 0.8, CELL - 0.8);
      }
    }
    ctx.restore();

    balls().forEach((ball) => {
      const country = countryList[ball.index - 1];
      const sx = ball.x * view.scale + view.x;
      const sy = ball.y * view.scale + view.y;
      const radius = Math.max(13, Math.min(24, 7 + Math.sqrt(ball.n) * view.scale));
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.clip();
      const img = ensureFlag(country);
      if (img && img.complete && img.naturalWidth && !img.failed) {
        ctx.drawImage(img, sx - radius, sy - radius, radius * 2, radius * 2);
      } else {
        ctx.fillStyle = countryColor(ball.index);
        ctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
        ctx.fillStyle = "#fff";
        ctx.font = "700 " + Math.max(9, radius * 0.55) + "px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((country.iso2 || esName(country).slice(0, 2)).toUpperCase(), sx, sy - radius * 0.15);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.lineWidth = ball.index === selected ? 4 : 2;
      ctx.strokeStyle = ball.index === selected ? "#f4b942" : "#111";
      ctx.stroke();
      ctx.save();
      ctx.translate(sx, sy);
      drawFace(faces[country.id] || "feliz", radius);
      ctx.restore();
    });
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function cellAt(event) {
    const point = canvasPoint(event);
    const wx = (point.x - view.x) / view.scale;
    const wy = (point.y - view.y) / view.scale;
    const col = Math.floor(wx / CELL);
    const row = Math.floor(wy / CELL);
    if (col < 0 || row < 0 || col >= cols || row >= rows) return -1;
    return row * cols + col;
  }

  function ballAt(event) {
    const point = canvasPoint(event);
    let best = null;
    let bestD = Infinity;
    balls().forEach((ball) => {
      const sx = ball.x * view.scale + view.x;
      const sy = ball.y * view.scale + view.y;
      const radius = Math.max(13, Math.min(24, 7 + Math.sqrt(ball.n) * view.scale));
      const dx = sx - point.x;
      const dy = sy - point.y;
      const dist = dx * dx + dy * dy;
      if (dist <= radius * radius && dist < bestD) {
        best = ball;
        bestD = dist;
      }
    });
    return best;
  }

  function updateDraftLabel() {
    const label = $("worldDraftCount");
    if (!draft.size) label.textContent = "Todavía no pintaste pedacitos.";
    else label.textContent = draft.size + (draft.size === 1 ? " pedacito elegido." : " pedacitos elegidos.");
  }

  function tryClaim(index) {
    if (index < 0 || draft.has(index)) return;
    const owner = owners[index];
    if (owner) {
      const total = ownerCounts()[owner];
      const taken = draftFrom.get(owner) || 0;
      if (taken + 1 >= total) {
        const country = countryList[owner - 1];
        setStatus("No podés agarrar todo el territorio de " + esName(country) + ". Dejá al menos un pedacito.");
        return;
      }
      draftFrom.set(owner, taken + 1);
    }
    draft.add(index);
    updateDraftLabel();
  }

  function unclaim(index) {
    if (!draft.has(index)) return;
    draft.delete(index);
    const owner = owners[index];
    if (owner) draftFrom.set(owner, Math.max(0, (draftFrom.get(owner) || 1) - 1));
    updateDraftLabel();
  }

  function paintCell(index) {
    if (index < 0 || !brush || owners[index] === brush) return;
    owners[index] = brush;
    invalidate();
  }

  function shiftedCells(cells, dCol, dRow) {
    const next = [];
    for (let i = 0; i < cells.length; i++) {
      const index = cells[i];
      const row = (index / cols) | 0;
      const col = index - row * cols;
      const nextCol = col + dCol;
      const nextRow = row + dRow;
      if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) return null;
      next.push(nextRow * cols + nextCol);
    }
    return next;
  }

  function moveBlocksCountry(origin, owner, next) {
    const taken = new Map();
    for (let i = 0; i < next.length; i++) {
      const other = origin[next[i]];
      if (other && other !== owner) taken.set(other, (taken.get(other) || 0) + 1);
    }
    for (const [other, hits] of taken) {
      let total = 0;
      for (let i = 0; i < origin.length; i++) {
        if (origin[i] === other) total++;
      }
      if (hits >= total) return true;
    }
    return false;
  }

  function placeMovedCountry(origin, owner, next) {
    owners.set(origin);
    const keep = new Set(next);
    for (let i = 0; i < owners.length; i++) {
      if (owners[i] === owner && !keep.has(i)) owners[i] = 0;
    }
    for (let i = 0; i < next.length; i++) owners[next[i]] = owner;
    invalidate();
  }

  function moveCountry(event) {
    const point = canvasPoint(event);
    const dx = point.x - stroke.x;
    const dy = point.y - stroke.y;
    if (!stroke.moved && dx * dx + dy * dy < 25) return;
    stroke.moved = true;
    const index = cellAt(event);
    if (index < 0) return;
    const anchorRow = (stroke.anchor / cols) | 0;
    const anchorCol = stroke.anchor - anchorRow * cols;
    const row = (index / cols) | 0;
    const col = index - row * cols;
    const next = shiftedCells(stroke.cells, col - anchorCol, row - anchorRow);
    if (!next || moveBlocksCountry(stroke.origin, stroke.owner, next)) return;
    placeMovedCountry(stroke.origin, stroke.owner, next);
    requestDraw();
  }

  function syncFacePanel() {
    const box = $("worldFace");
    const hint = $("worldSideHint");
    if (!selected || mode === "create") {
      box.hidden = true;
      hint.hidden = mode === "create";
      return;
    }
    const country = countryList[selected - 1];
    box.hidden = false;
    hint.hidden = true;
    $("worldFaceName").textContent = esName(country);
    const mood = faces[country.id] || "feliz";
    box.querySelectorAll("[data-mood]").forEach((button) => {
      button.classList.toggle("active-mood", button.getAttribute("data-mood") === mood);
    });
  }

  function setMode(next) {
    mode = next;
    $("btnWorldPaint").classList.toggle("active-tool", mode === "paint");
    $("btnWorldCreate").classList.toggle("active-tool", mode === "create");
    $("worldCreate").hidden = mode !== "create";
    if (mode === "create") {
      selected = 0;
      $("worldSideHint").hidden = true;
    }
    syncFacePanel();
    requestDraw();
  }

  function resetDraft() {
    draft = new Set();
    draftFrom = new Map();
    draftFlag = "";
    const input = $("worldCountryFlag");
    if (input) input.value = "";
    $("worldCountryName").value = "";
    updateDraftLabel();
  }

  function openCreate() {
    if (mode === "create") return;
    brush = 0;
    draftColor = "hsl(" + Math.floor(Math.random() * 360) + " 72% 48%)";
    $("worldNewColor").style.background = draftColor;
    resetDraft();
    setMode("create");
    setStatus("Pintá los pedacitos del país nuevo. No podés llevarte un país entero.");
    $("worldCountryName").focus();
  }

  function cancelCreate() {
    resetDraft();
    setMode("");
    setStatus("Creación cancelada. El mapa queda como estaba.");
  }

  function saveCountry() {
    const name = $("worldCountryName").value.trim();
    if (!name) {
      alert("Poné el nombre del país.");
      return;
    }
    if (!draftFlag) {
      alert("Elegí una bandera .png de tu computadora.");
      return;
    }
    if (!draft.size) {
      alert("Pintá al menos un pedacito del territorio.");
      return;
    }
    const id = "nuevo-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    countryList.push({
      id,
      name,
      iso2: "",
      color: draftColor,
      flag: draftFlag,
      created: true,
    });
    const index = countryList.length;
    draft.forEach((cell) => {
      owners[cell] = index;
    });
    faces[id] = "feliz";
    invalidate();
    resetDraft();
    setMode("");
    selected = index;
    persist();
    syncFacePanel();
    setStatus(name + " ya está en el mapa, con su countryball.");
    requestDraw();
  }

  function onFlagFile() {
    const file = $("worldCountryFlag").files && $("worldCountryFlag").files[0];
    if (!file) return;
    const png = file.type === "image/png" || /\.png$/i.test(file.name);
    if (!png) {
      $("worldCountryFlag").value = "";
      draftFlag = "";
      alert("La bandera tiene que ser una imagen .png.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const copy = document.createElement("canvas");
        copy.width = 96;
        copy.height = 64;
        copy.getContext("2d").drawImage(img, 0, 0, 96, 64);
        draftFlag = copy.toDataURL("image/png");
        setStatus("Bandera lista. Ahora pintá el territorio.");
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  $("btnGoWorld").onclick = async () => {
    showScreen();
    const ok = await ensureData();
    if (!ok) return;
    if (!mode) setStatus("Arrastrá un país para moverlo, o tocá su countryball para cambiarle la cara.");
    requestAnimationFrame(resize);
  };

  $("btnExitWorld").onclick = () => {
    if (ready) persist();
    if (mode === "create") resetDraft();
    setMode("");
    showTitle();
  };

  $("btnWorldPaint").onclick = () => {
    if (mode === "create") {
      setStatus("Terminá o cancelá el país nuevo antes de usar el balde.");
      return;
    }
    if (mode === "paint") {
      if (brush) {
        brush = 0;
        setStatus("Elegí otro territorio para copiar su color.");
      } else {
        setMode("");
        setStatus("Balde guardado.");
      }
      return;
    }
    brush = 0;
    setMode("paint");
    setStatus("Tocá un país para usar el color de su territorio.");
  };

  $("btnWorldCreate").onclick = () => openCreate();
  $("btnWorldCancelCountry").onclick = () => cancelCreate();
  $("btnWorldSaveCountry").onclick = () => saveCountry();
  $("worldCountryFlag").addEventListener("change", onFlagFile);
  $("worldCreate").addEventListener("submit", (event) => event.preventDefault());

  $("worldFace").addEventListener("click", (event) => {
    const button = event.target.closest("[data-mood]");
    if (!button || !selected) return;
    const mood = button.getAttribute("data-mood");
    if (!MOODS.includes(mood)) return;
    const country = countryList[selected - 1];
    faces[country.id] = mood;
    persist();
    syncFacePanel();
    setStatus(esName(country) + " ahora está " + mood + ".");
    requestDraw();
  });

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  canvas.addEventListener("pointerdown", (event) => {
    if (!ready) return;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (_err) {
      /* el navegador a veces no puede capturar el puntero */
    }
    const point = canvasPoint(event);
    if (event.button === 2 || event.button === 1) {
      stroke = { kind: "pan", x: point.x, y: point.y, vx: view.x, vy: view.y };
      return;
    }
    if (mode === "") {
      const index = cellAt(event);
      const ball = ballAt(event);
      const owner = ball ? ball.index : index >= 0 ? owners[index] : 0;
      if (!owner) {
        stroke = { kind: "pan", x: point.x, y: point.y, vx: view.x, vy: view.y };
        return;
      }
      const cells = [];
      for (let i = 0; i < owners.length; i++) {
        if (owners[i] === owner) cells.push(i);
      }
      let anchor = index;
      if (!(index >= 0 && owners[index] === owner)) {
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const cellRow = (cell / cols) | 0;
          sx += cell - cellRow * cols;
          sy += cellRow;
        }
        const col = Math.max(0, Math.min(cols - 1, Math.round(sx / cells.length)));
        const row = Math.max(0, Math.min(rows - 1, Math.round(sy / cells.length)));
        anchor = row * cols + col;
      }
      selected = owner;
      syncFacePanel();
      const country = countryList[owner - 1];
      setStatus("Arrastrá " + esName(country) + " para mover su territorio.");
      stroke = {
        kind: "move",
        owner,
        cells,
        origin: new Uint16Array(owners),
        anchor,
        x: point.x,
        y: point.y,
        moved: false,
      };
      requestDraw();
      return;
    }
    const index = cellAt(event);
    if (mode === "paint") {
      if (!brush) {
        const owner = index >= 0 ? owners[index] : 0;
        if (!owner) {
          setStatus("Tocá un pedacito de tierra para copiar ese color.");
          return;
        }
        brush = owner;
        setStatus("Pintá pedacitos con el color de " + esName(countryList[owner - 1]) + ".");
        return;
      }
      paintCell(index);
      stroke = { kind: "paint" };
      requestDraw();
      return;
    }
    if (mode === "create") {
      const removing = draft.has(index);
      if (!removing) tryClaim(index);
      stroke = { kind: "claim", removing, moved: false, index };
      requestDraw();
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!stroke) return;
    if (stroke.kind === "pan") {
      const point = canvasPoint(event);
      view.x = stroke.vx + (point.x - stroke.x);
      view.y = stroke.vy + (point.y - stroke.y);
      requestDraw();
      return;
    }
    const index = cellAt(event);
    if (stroke.kind === "paint") {
      paintCell(index);
      requestDraw();
      return;
    }
    if (stroke.kind === "claim") {
      stroke.moved = true;
      if (!stroke.removing) tryClaim(index);
      requestDraw();
      return;
    }
    if (stroke.kind === "move") moveCountry(event);
  });

  function endStroke() {
    if (!stroke) return;
    if (stroke.kind === "claim" && stroke.removing && !stroke.moved) unclaim(stroke.index);
    if (stroke.kind === "move" && stroke.moved) {
      const country = countryList[stroke.owner - 1];
      setStatus(esName(country) + " se movió. Su countryball quedó en el territorio.");
      persist();
    } else if (stroke.kind === "move") {
      const country = countryList[stroke.owner - 1];
      setStatus(esName(country) + " · cara " + (faces[country.id] || "feliz") + ".");
    }
    if (stroke.kind === "paint" || stroke.kind === "claim") persist();
    stroke = null;
    requestDraw();
  }

  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);

  canvas.addEventListener("wheel", (event) => {
    if (!ready) return;
    event.preventDefault();
    const point = canvasPoint(event);
    const next = Math.min(8, Math.max(0.35, view.scale * (event.deltaY < 0 ? 1.12 : 0.89)));
    const wx = (point.x - view.x) / view.scale;
    const wy = (point.y - view.y) / view.scale;
    view.scale = next;
    view.x = point.x - wx * next;
    view.y = point.y - wy * next;
    requestDraw();
  }, { passive: false });

  window.addEventListener("resize", () => {
    if ($("screenWorld").classList.contains("active")) resize();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("screenWorld").classList.contains("active") && mode === "create") {
      cancelCreate();
    }
  });
})();
