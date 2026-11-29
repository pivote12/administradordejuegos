(function () {
  "use strict";

  const STORAGE_KEY = "countryball-country-ball-v1";
  const WORLD_URL = "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson";
  const LANGUAGES = [
    "Español", "Inglés", "Francés", "Portugués", "Chunna", "Alemán", "Italiano", "Ruso", "Ucraniano",
    "Polaco", "Neerlandés", "Sueco", "Noruego", "Danés", "Finés", "Árabe", "Hebreo", "Hindi", "Bengalí",
    "Urdu", "Turco", "Griego", "Japonés", "Coreano", "Chino", "Vietnamita", "Tailandés", "Indonesio",
    "Malayo", "Rumano", "Checo", "Catalán"
  ];

  const ui = {
    screens: {
      title: document.getElementById("screenTitle"),
      create: document.getElementById("screenCreate"),
      list: document.getElementById("screenList"),
      play: document.getElementById("screenPlay"),
      view: document.getElementById("screenView"),
    },
    editorMap: document.getElementById("editorMap"),
    worldMap: document.getElementById("worldMap"),
    countryList: document.getElementById("countryList"),
    countryView: document.getElementById("countryView"),
    languageGrid: document.getElementById("languageGrid"),
    languageHint: document.getElementById("languageHint"),
    placeHint: document.getElementById("placeHint"),
    selectionStats: document.getElementById("selectionStats"),
    closestCountry: document.getElementById("closestCountry"),
    eventMode: document.getElementById("eventMode"),
    eventOptions: document.getElementById("eventOptions"),
    simStatus: document.getElementById("simStatus"),
    simLog: document.getElementById("simLog"),
    listSearch: document.getElementById("listSearch"),
  };

  const state = {
    worldGeo: null,
    projection: d3.geoMercator().fitExtent([[18, 18], [1182, 662]], { type: "Sphere" }),
    path: null,
    countriesReal: [],
    countriesCreated: [],
    selectedCells: [],
    drawPoints: [],
    listFilter: "",
    languageSelection: new Set(),
    viewCountry: null,
    sim: {
      aliveIds: new Set(),
      eliminated: new Set(),
      letterPool: [],
      removedFlagColors: new Set(),
      queue: [],
      ballIndex: 0,
      step: 0,
    }
  };
  state.path = d3.geoPath(state.projection);

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      countriesCreated: state.countriesCreated
    }));
  }

  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.countriesCreated = Array.isArray(parsed.countriesCreated) ? parsed.countriesCreated : [];
    } catch (_err) {
      state.countriesCreated = [];
    }
  }

  function show(name) {
    Object.keys(ui.screens).forEach((key) => {
      ui.screens[key].classList.toggle("active", key === name);
    });
  }

  function fold(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .normalize("NFC");
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function generatedFlagColors(name) {
    const seed = Array.from(String(name || "x")).reduce((a, c) => a + c.charCodeAt(0), 0);
    return [
      "hsl(" + (seed % 360) + " 72% 48%)",
      "hsl(" + ((seed + 70) % 360) + " 70% 54%)",
      "hsl(" + ((seed + 150) % 360) + " 62% 44%)"
    ];
  }

  function allCountries() {
    return state.countriesReal.concat(state.countriesCreated);
  }

  function selectedLanguageValues() {
    return Array.from(state.languageSelection);
  }

  function getFormCountry() {
    const monthCount = Math.max(1, Number(document.getElementById("calendarMonthCount").value) || 12);
    const weekLength = Math.max(1, Number(document.getElementById("calendarWeekLength").value) || 7);
    const months = String(document.getElementById("calendarMonths").value || "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    const weekdays = String(document.getElementById("calendarWeekdays").value || "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    const similar = state.countriesReal.find((c) => c.id === document.getElementById("closestCountry").value);
    return {
      id: "created-" + Date.now(),
      type: "created",
      name: String(document.getElementById("countryName").value || "").trim(),
      logo: String(document.getElementById("countryLogo").value || "").trim() || "🟠",
      areaKm2: Math.max(1, Number(document.getElementById("countryArea").value) || 1),
      placeMode: document.getElementById("placeMode").value,
      cells: state.selectedCells.slice(),
      drawPolygon: state.drawPoints.slice(),
      timeMode: document.getElementById("timeMode").value,
      calendar: {
        origin: String(document.getElementById("calendarOrigin").value || "").trim(),
        monthCount: monthCount,
        months: months,
        weekLength: weekLength,
        weekdays: weekdays,
        leapEnabled: document.getElementById("calendarLeapEnabled").value === "yes",
        leapEvery: Math.max(1, Number(document.getElementById("calendarLeapEvery").value) || 4),
        leapMonth: Math.max(1, Number(document.getElementById("calendarLeapMonth").value) || 2),
        leapDays: Math.max(0, Number(document.getElementById("calendarLeapDays").value) || 1),
        format: document.getElementById("calendarDateFormat").value
      },
      closestRealCountryId: similar ? similar.id : "",
      similarityPercent: Math.max(0, Math.min(100, Number(document.getElementById("similarityPercent").value) || 0)),
      languages: selectedLanguageValues(),
      createdYear: new Date().getFullYear(),
      flagColors: generatedFlagColors(document.getElementById("countryName").value || "nuevo"),
      isReal: false,
    };
  }

  function resetCreateForm() {
    document.getElementById("countryName").value = "";
    document.getElementById("countryLogo").value = "";
    document.getElementById("countryArea").value = "";
    document.getElementById("placeMode").value = "area";
    document.getElementById("timeMode").value = "gregorian";
    document.getElementById("similarityPercent").value = "50";
    document.getElementById("calendarOrigin").value = "";
    document.getElementById("calendarMonthCount").value = "12";
    document.getElementById("calendarWeekLength").value = "7";
    document.getElementById("calendarMonths").value = "Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre";
    document.getElementById("calendarWeekdays").value = "Lunes,Martes,Miércoles,Jueves,Viernes,Sábado,Domingo";
    document.getElementById("calendarLeapEnabled").value = "yes";
    document.getElementById("calendarLeapEvery").value = "4";
    document.getElementById("calendarLeapMonth").value = "2";
    document.getElementById("calendarLeapDays").value = "1";
    document.getElementById("calendarDateFormat").value = "DD/MM/YYYY";
    state.selectedCells = [];
    state.drawPoints = [];
    state.languageSelection = new Set();
    syncLanguageUi();
    updatePlaceStats();
    renderEditorMap();
  }

  function buildLanguageGrid() {
    ui.languageGrid.innerHTML = "";
    LANGUAGES.forEach((lang) => {
      const label = document.createElement("label");
      label.className = "language-pill";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = lang;
      input.addEventListener("change", () => {
        if (input.checked) {
          if (state.languageSelection.size >= 5) {
            input.checked = false;
            return;
          }
          state.languageSelection.add(lang);
        } else {
          state.languageSelection.delete(lang);
        }
        syncLanguageUi();
      });
      const span = document.createElement("span");
      span.textContent = lang;
      label.appendChild(input);
      label.appendChild(span);
      ui.languageGrid.appendChild(label);
    });
  }

  function syncLanguageUi() {
    ui.languageHint.textContent = state.languageSelection.size + "/5 idiomas elegidos.";
    ui.languageGrid.querySelectorAll("input").forEach((input) => {
      input.checked = state.languageSelection.has(input.value);
      input.disabled = !input.checked && state.languageSelection.size >= 5;
    });
  }

  function updatePlaceStats() {
    const mode = document.getElementById("placeMode").value;
    if (mode === "area") {
      ui.placeHint.textContent = "Modo área: tocá celdas de tierra para dominarlas.";
      ui.selectionStats.textContent = state.selectedCells.length
        ? state.selectedCells.length + " áreas dominadas."
        : "Sin territorio seleccionado.";
    } else {
      ui.placeHint.textContent = "Modo dibujo: solo podés dibujar sobre el agua.";
      ui.selectionStats.textContent = state.drawPoints.length
        ? state.drawPoints.length + " puntos del polígono."
        : "Sin dibujo todavía.";
    }
  }

  function nearestTimeZoneOffset(country) {
    if (!country || !country.centroid) return "UTC+0";
    const lon = country.centroid[0];
    const offset = Math.max(-12, Math.min(14, Math.round(lon / 15)));
    return "UTC" + (offset >= 0 ? "+" : "") + offset;
  }

  function formatCountryDate(country) {
    const now = new Date();
    const dd = String(now.getUTCDate()).padStart(2, "0");
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getUTCFullYear()).padStart(4, "0");
    if (!country || !country.calendar) return dd + "/" + mm + "/" + yyyy;
    const fmt = country.calendar.format || "DD/MM/YYYY";
    return fmt
      .replace("DD", dd)
      .replace("MM", mm)
      .replace("YYYY", yyyy);
  }

  function renderCountryView(country) {
    state.viewCountry = country;
    const closest = state.countriesReal.find((c) => c.id === country.closestRealCountryId);
    const tz = country.timeMode === "nearest" ? nearestTimeZoneOffset(closest || country) : "Calendario propio / gregoriano";
    const territoryText = country.type === "created"
      ? (country.placeMode === "draw"
          ? "Polígono en agua con " + country.drawPolygon.length + " puntos."
          : country.cells.length + " áreas dominadas del mapa.")
      : "País real del mundo.";
    ui.countryView.innerHTML =
      "<div class='countryball-view'>" +
      "<div class='view-logo'>" + escapeHtml(country.logo || "🌐") + "</div>" +
      "<h3>" + escapeHtml(country.name) + "</h3>" +
      "<p><strong>Tamaño:</strong> " + Number(country.areaKm2 || country.estimatedAreaKm2 || 0).toLocaleString("es-AR") + " km2</p>" +
      "<p><strong>Lugar:</strong> " + escapeHtml(territoryText) + "</p>" +
      "<p><strong>Tiempo:</strong> " + escapeHtml(country.timeMode || "gregorian") + " · " + escapeHtml(tz) + "</p>" +
      "<p><strong>Fecha actual:</strong> " + escapeHtml(formatCountryDate(country)) + "</p>" +
      "<p><strong>País real parecido:</strong> " + escapeHtml(closest ? closest.name : "—") + " · " + escapeHtml(String(country.similarityPercent || 0)) + "%</p>" +
      "<p><strong>Idiomas:</strong> " + escapeHtml((country.languages || []).join(", ") || "—") + "</p>" +
      "</div>";
    show("view");
  }

  function renderCountryList() {
    const q = fold(ui.listSearch.value).trim();
    const items = allCountries()
      .slice()
      .sort((a, b) => fold(a.name).localeCompare(fold(b.name)))
      .filter((country) => !q || fold(country.name).includes(q));
    ui.countryList.innerHTML = "";
    items.forEach((country) => {
      const row = document.createElement("div");
      row.className = "country-item";
      row.innerHTML =
        "<div><strong>" + escapeHtml(country.name) + "</strong><div class='mini'>" +
        escapeHtml(country.isReal ? "País real" : "País creado") +
        " · " + escapeHtml((country.languages || []).slice(0, 5).join(", ") || "sin idiomas") +
        "</div></div><div>" + escapeHtml(country.logo || "🌐") + "</div>";
      row.addEventListener("click", () => renderCountryView(country));
      ui.countryList.appendChild(row);
    });
    if (!items.length) {
      ui.countryList.innerHTML = "<div class='country-item'><strong>No hay países que coincidan.</strong></div>";
    }
  }

  function countryById(id) {
    return allCountries().find((country) => country.id === id) || null;
  }

  function landFeatures() {
    return state.worldGeo ? state.worldGeo.features : [];
  }

  function pointToLonLat(x, y) {
    return state.projection.invert([x, y]);
  }

  function isLandPoint(point) {
    const lonLat = pointToLonLat(point[0], point[1]);
    if (!lonLat) return false;
    return landFeatures().some((feature) => d3.geoContains(feature, lonLat));
  }

  function buildRealCountries(features) {
    state.countriesReal = features.map((feature, index) => {
      const centroid = d3.geoCentroid(feature);
      const path = state.path(feature);
      const area = Math.abs(d3.geoArea(feature)) * 510100000 / (4 * Math.PI);
      const name = feature.properties && (feature.properties.name || feature.properties.ADMIN || feature.properties.NAME)
        ? (feature.properties.name || feature.properties.ADMIN || feature.properties.NAME)
        : "País " + (index + 1);
      return {
        id: "real-" + index,
        type: "real",
        isReal: true,
        name: name,
        logo: "🏳️",
        areaKm2: Math.round(area),
        estimatedAreaKm2: Math.round(area),
        feature: feature,
        svgPath: path,
        centroid: centroid,
        languages: [guessLanguageByCountry(name)],
        neighbors: [],
        createdYear: Math.max(1, 1800 + (index % 220)),
        similarityPercent: 100,
        closestRealCountryId: "real-" + index,
        timeMode: "nearest",
        calendar: { format: "DD/MM/YYYY" },
        flagColors: generatedFlagColors(name)
      };
    });
    fillClosestCountries();
    buildNeighbors();
  }

  function guessLanguageByCountry(name) {
    const n = fold(name);
    if (/argentin|espa|mex|colomb|peru|chile|uruguay|paraguay|bolivi|ecuador|venezuela|guatemala|honduras|nicaragua|salvador|costa rica|panama|cuba|dominican/.test(n)) return "Español";
    if (/brazil|brasil/.test(n)) return "Portugués";
    if (/france|belgium|senegal|ivory|cameroon/.test(n)) return "Francés";
    if (/united states|united kingdom|canada|australia|new zealand|ireland|nigeria|kenya|ghana/.test(n)) return "Inglés";
    if (/portugal/.test(n)) return "Portugués";
    if (/china|taiwan/.test(n)) return "Chino";
    if (/japan/.test(n)) return "Japonés";
    if (/korea/.test(n)) return "Coreano";
    if (/russia/.test(n)) return "Ruso";
    if (/india/.test(n)) return "Hindi";
    if (/morocco|egypt|algeria|saudi|iraq/.test(n)) return "Árabe";
    return "Inglés";
  }

  function fillClosestCountries() {
    ui.closestCountry.innerHTML = "";
    state.countriesReal
      .slice()
      .sort((a, b) => fold(a.name).localeCompare(fold(b.name)))
      .forEach((country) => {
        const opt = document.createElement("option");
        opt.value = country.id;
        opt.textContent = country.name;
        ui.closestCountry.appendChild(opt);
      });
  }

  function buildNeighbors() {
    const list = state.countriesReal;
    list.forEach((country) => {
      const dists = list
        .filter((other) => other.id !== country.id)
        .map((other) => ({
          id: other.id,
          dist: Math.hypot(country.centroid[0] - other.centroid[0], country.centroid[1] - other.centroid[1])
        }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 5)
        .map((item) => item.id);
      country.neighbors = dists;
    });
  }

  function renderMapBase(svg) {
    svg.innerHTML = "";
    const root = d3.select(svg);
    root.append("rect").attr("x", 0).attr("y", 0).attr("width", 1200).attr("height", 680).attr("fill", "#11356a");
    root.append("path").datum({ type: "Sphere" }).attr("d", state.path).attr("fill", "#123b82");
    root.append("g")
      .selectAll("path")
      .data(landFeatures())
      .enter()
      .append("path")
      .attr("d", state.path)
      .attr("fill", "#335e43")
      .attr("stroke", "rgba(255,255,255,0.18)")
      .attr("stroke-width", 0.6);
  }

  function generateLandCells() {
    const cells = [];
    for (let y = 40; y < 660; y += 22) {
      for (let x = 40; x < 1160; x += 22) {
        const p = [x, y];
        if (!isLandPoint(p)) continue;
        cells.push({ x: x, y: y, key: x + "," + y });
      }
    }
    return cells;
  }

  function renderEditorMap() {
    renderMapBase(ui.editorMap);
    const root = d3.select(ui.editorMap);
    const mode = document.getElementById("placeMode").value;
    if (mode === "area") {
      root.append("g")
        .selectAll("rect")
        .data(generateLandCells())
        .enter()
        .append("rect")
        .attr("x", (d) => d.x - 8)
        .attr("y", (d) => d.y - 8)
        .attr("width", 16)
        .attr("height", 16)
        .attr("rx", 3)
        .attr("fill", (d) => state.selectedCells.includes(d.key) ? "rgba(251,191,36,0.85)" : "rgba(255,255,255,0.08)")
        .attr("stroke", "rgba(255,255,255,0.18)")
        .style("cursor", "pointer")
        .on("click", (_ev, d) => {
          const idx = state.selectedCells.indexOf(d.key);
          if (idx >= 0) state.selectedCells.splice(idx, 1);
          else state.selectedCells.push(d.key);
          updatePlaceStats();
          renderEditorMap();
        });
    } else {
      if (state.drawPoints.length) {
        root.append("polyline")
          .attr("points", state.drawPoints.map((p) => p.join(",")).join(" "))
          .attr("fill", state.drawPoints.length >= 3 ? "rgba(56,189,248,0.25)" : "none")
          .attr("stroke", "#67e8f9")
          .attr("stroke-width", 3);
      }
      root.append("g")
        .selectAll("circle")
        .data(state.drawPoints)
        .enter()
        .append("circle")
        .attr("cx", (d) => d[0])
        .attr("cy", (d) => d[1])
        .attr("r", 5)
        .attr("fill", "#67e8f9");
      root.on("click", function (ev) {
        const point = d3.pointer(ev, this);
        if (isLandPoint(point)) {
          ui.selectionStats.textContent = "Ese punto es tierra. En dibujo solo podés usar agua.";
          return;
        }
        state.drawPoints.push([Math.round(point[0]), Math.round(point[1])]);
        updatePlaceStats();
        renderEditorMap();
      });
    }

    state.countriesCreated.forEach((country) => {
      if (country.placeMode === "area") {
        root.append("g")
          .selectAll("rect")
          .data(country.cells || [])
          .enter()
          .append("rect")
          .attr("x", (d) => Number(d.split(",")[0]) - 7)
          .attr("y", (d) => Number(d.split(",")[1]) - 7)
          .attr("width", 14)
          .attr("height", 14)
          .attr("fill", "rgba(244,114,182,0.55)");
      } else if (country.drawPolygon && country.drawPolygon.length >= 3) {
        root.append("polygon")
          .attr("points", country.drawPolygon.map((p) => p.join(",")).join(" "))
          .attr("fill", "rgba(244,114,182,0.25)")
          .attr("stroke", "#f472b6")
          .attr("stroke-width", 2);
      }
    });
  }

  function renderWorldMap() {
    renderMapBase(ui.worldMap);
    const root = d3.select(ui.worldMap);
    const aliveSet = state.sim.aliveIds;

    root.append("g")
      .selectAll("path")
      .data(state.countriesReal)
      .enter()
      .append("path")
      .attr("d", (d) => d.svgPath)
      .attr("fill", (d) => !aliveSet.size || aliveSet.has(d.id) ? "#375f44" : "#3a1b27")
      .attr("stroke", "rgba(255,255,255,0.25)")
      .attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .on("click", (_ev, d) => renderCountryView(d));

    state.countriesCreated.forEach((country) => {
      if (country.placeMode === "area") {
        root.append("g")
          .selectAll("rect")
          .data(country.cells || [])
          .enter()
          .append("rect")
          .attr("x", (d) => Number(d.split(",")[0]) - 9)
          .attr("y", (d) => Number(d.split(",")[1]) - 9)
          .attr("width", 18)
          .attr("height", 18)
          .attr("fill", !aliveSet.size || aliveSet.has(country.id) ? "rgba(251,191,36,0.78)" : "rgba(127,29,29,0.75)")
          .attr("stroke", "rgba(255,255,255,0.35)");
      } else if (country.drawPolygon && country.drawPolygon.length >= 3) {
        root.append("polygon")
          .attr("points", country.drawPolygon.map((p) => p.join(",")).join(" "))
          .attr("fill", !aliveSet.size || aliveSet.has(country.id) ? "rgba(251,191,36,0.34)" : "rgba(127,29,29,0.65)")
          .attr("stroke", "#fde68a")
          .attr("stroke-width", 2)
          .style("cursor", "pointer")
          .on("click", () => renderCountryView(country));
      }
    });

    allCountries().forEach((country) => {
      const point = labelPoint(country);
      if (!point) return;
      root.append("text")
        .attr("class", "country-label")
        .attr("x", point[0])
        .attr("y", point[1])
        .text(country.name.slice(0, 12));
    });
  }

  function labelPoint(country) {
    if (country.isReal && country.centroid) return state.projection(country.centroid);
    if (country.placeMode === "area" && country.cells && country.cells.length) {
      const pts = country.cells.map((cell) => cell.split(",").map(Number));
      const avgX = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const avgY = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      return [avgX, avgY];
    }
    if (country.drawPolygon && country.drawPolygon.length) {
      const avgX = country.drawPolygon.reduce((a, p) => a + p[0], 0) / country.drawPolygon.length;
      const avgY = country.drawPolygon.reduce((a, p) => a + p[1], 0) / country.drawPolygon.length;
      return [avgX, avgY];
    }
    return null;
  }

  function resetSim() {
    state.sim.aliveIds = new Set(allCountries().map((country) => country.id));
    state.sim.eliminated = new Set();
    state.sim.letterPool = [];
    state.sim.removedFlagColors = new Set();
    state.sim.queue = [];
    state.sim.ballIndex = 0;
    state.sim.step = 0;
    ui.simLog.innerHTML = "";
    ui.simStatus.textContent = allCountries().length + " países listos.";
    renderWorldMap();
  }

  function logSim(text) {
    const row = document.createElement("div");
    row.className = "log-item";
    row.textContent = text;
    ui.simLog.prepend(row);
  }

  function eliminateCountry(country, reason) {
    if (!country || !state.sim.aliveIds.has(country.id)) return false;
    state.sim.aliveIds.delete(country.id);
    state.sim.eliminated.add(country.id);
    logSim(country.name + " quedó eliminado: " + reason);
    return true;
  }

  function aliveCountries() {
    return allCountries().filter((country) => state.sim.aliveIds.has(country.id));
  }

  function configureEventOptions() {
    const mode = ui.eventMode.value;
    ui.eventOptions.innerHTML = "";
    if (mode === "languages") {
      const box = document.createElement("div");
      box.className = "event-option-box";
      box.innerHTML = "<p class='hint strong'>Idiomas a eliminar</p><div id='simLangGrid' class='languages-grid'></div>";
      ui.eventOptions.appendChild(box);
      const host = document.getElementById("simLangGrid");
      LANGUAGES.forEach((lang) => {
        const label = document.createElement("label");
        label.className = "language-pill";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = lang;
        label.appendChild(input);
        label.appendChild(document.createTextNode(lang));
        host.appendChild(label);
      });
    }
    if (mode === "yearRule") {
      const box = document.createElement("div");
      box.className = "event-option-box";
      box.innerHTML = "<label class='field'><span>Año base</span><input id='simYearInput' type='number' value='2026' /></label>";
      ui.eventOptions.appendChild(box);
    }
  }

  function nameVanishes(country) {
    const letters = fold(country.name).replace(/[^a-z]/g, "");
    if (!letters) return false;
    return Array.from(new Set(letters)).every((ch) => state.sim.letterPool.includes(ch));
  }

  function stepLetters() {
    const alive = aliveCountries();
    const available = Array.from(new Set(alive.map((c) => fold(c.name)).join("").replace(/[^a-z]/g, "").split("").filter(Boolean)));
    const remaining = available.filter((ch) => state.sim.letterPool.indexOf(ch) < 0);
    if (!remaining.length) return;
    const ch = remaining[Math.floor(Math.random() * remaining.length)];
    state.sim.letterPool.push(ch);
    logSim("Desapareció la letra: " + ch.toUpperCase());
    alive.forEach((country) => {
      if (nameVanishes(country)) eliminateCountry(country, "se le borraron todas las letras del nombre");
    });
  }

  function stepFlagColors() {
    const alive = aliveCountries();
    const allColors = Array.from(new Set(alive.flatMap((c) => c.flagColors || [])));
    const remaining = allColors.filter((color) => !state.sim.removedFlagColors.has(color));
    if (!remaining.length) return;
    const color = remaining[Math.floor(Math.random() * remaining.length)];
    state.sim.removedFlagColors.add(color);
    logSim("Desapareció el color de bandera: " + color);
    alive.forEach((country) => {
      const survivors = (country.flagColors || []).filter((c) => !state.sim.removedFlagColors.has(c));
      if (survivors.length <= 1) eliminateCountry(country, "su bandera quedó con un solo color");
    });
  }

  function stepBall() {
    const alive = aliveCountries().sort((a, b) => fold(a.name).localeCompare(fold(b.name)));
    if (!alive.length) return;
    const target = alive[state.sim.ballIndex % alive.length];
    state.sim.ballIndex += 1;
    eliminateCountry(target, "la pelotita rápida lo tocó");
  }

  function stepLanguages() {
    const checked = Array.from(document.querySelectorAll("#simLangGrid input:checked")).map((input) => input.value);
    if (!checked.length) {
      ui.simStatus.textContent = "Elegí al menos un idioma.";
      return;
    }
    aliveCountries().forEach((country) => {
      if ((country.languages || []).some((lang) => checked.includes(lang))) {
        eliminateCountry(country, "habla " + checked.join(", "));
      }
    });
  }

  function stepNeighbors() {
    if (!state.sim.queue.length) {
      const seed = aliveCountries()[Math.floor(Math.random() * aliveCountries().length)];
      if (!seed) return;
      const visited = new Set();
      const queue = [seed.id];
      while (queue.length) {
        const id = queue.shift();
        if (visited.has(id)) continue;
        visited.add(id);
        const country = countryById(id);
        if (!country) continue;
        (country.neighbors || []).forEach((n) => {
          if (!visited.has(n)) queue.push(n);
        });
      }
      state.sim.queue = Array.from(visited);
      logSim("Se eligió " + seed.name + " y arrancó la cadena de vecinos.");
    }
    const nextId = state.sim.queue.shift();
    const country = countryById(nextId);
    if (country) eliminateCountry(country, "cayó en la cadena de vecinos");
  }

  function stepYearRule() {
    const baseYear = Number(document.getElementById("simYearInput").value) || 2026;
    aliveCountries().forEach((country) => {
      if (Number(country.createdYear) === baseYear + 1) {
        eliminateCountry(country, "se creó apenas un año después de " + baseYear);
      }
    });
  }

  function stepSimulation() {
    if (aliveCountries().length <= 1) {
      const winner = aliveCountries()[0];
      ui.simStatus.textContent = winner ? "Ganó " + winner.name : "No quedó nadie.";
      renderWorldMap();
      return;
    }
    const mode = ui.eventMode.value;
    if (mode === "letters") stepLetters();
    if (mode === "flagColors") stepFlagColors();
    if (mode === "ball") stepBall();
    if (mode === "languages") stepLanguages();
    if (mode === "neighbors") stepNeighbors();
    if (mode === "yearRule") stepYearRule();
    state.sim.step += 1;
    const alive = aliveCountries();
    ui.simStatus.textContent = "Paso " + state.sim.step + " · siguen " + alive.length + " países.";
    if (alive.length === 1) {
      logSim("Sobreviviente final: " + alive[0].name);
      ui.simStatus.textContent = "Sobrevivió " + alive[0].name + ".";
    }
    renderWorldMap();
  }

  function createCountry() {
    const country = getFormCountry();
    if (!country.name) {
      window.alert("Poné un nombre.");
      return;
    }
    if (country.languages.length === 0) {
      window.alert("Elegí al menos un idioma principal.");
      return;
    }
    if (country.placeMode === "area" && !country.cells.length) {
      window.alert("Dominá al menos un área del mapa.");
      return;
    }
    if (country.placeMode === "draw" && country.drawPolygon.length < 3) {
      window.alert("Dibujá al menos 3 puntos en el agua.");
      return;
    }
    state.countriesCreated.push(country);
    save();
    resetCreateForm();
    renderCountryList();
    resetSim();
    window.alert("País creado y agregado al mundo.");
  }

  function syncTimeMode() {
    document.getElementById("customTimeFields").style.display =
      document.getElementById("timeMode").value === "custom" ? "block" : "none";
  }

  function bindEvents() {
    document.getElementById("btnPlay").addEventListener("click", () => {
      resetSim();
      renderWorldMap();
      show("play");
    });
    document.getElementById("btnCreate").addEventListener("click", () => {
      resetCreateForm();
      renderEditorMap();
      show("create");
    });
    document.getElementById("btnList").addEventListener("click", () => {
      renderCountryList();
      show("list");
    });
    document.getElementById("btnBackCreate").addEventListener("click", () => show("title"));
    document.getElementById("btnBackList").addEventListener("click", () => show("title"));
    document.getElementById("btnBackPlay").addEventListener("click", () => show("title"));
    document.getElementById("btnBackView").addEventListener("click", () => show("list"));
    document.getElementById("btnSaveCountry").addEventListener("click", createCountry);
    document.getElementById("btnClearSelection").addEventListener("click", () => {
      state.selectedCells = [];
      state.drawPoints = [];
      updatePlaceStats();
      renderEditorMap();
    });
    document.getElementById("btnFinishDraw").addEventListener("click", () => {
      if (state.drawPoints.length < 3) {
        window.alert("Necesitás al menos 3 puntos.");
        return;
      }
      updatePlaceStats();
      renderEditorMap();
    });
    document.getElementById("placeMode").addEventListener("change", () => {
      state.selectedCells = [];
      state.drawPoints = [];
      updatePlaceStats();
      renderEditorMap();
    });
    document.getElementById("timeMode").addEventListener("change", syncTimeMode);
    document.getElementById("btnZoomIn").addEventListener("click", () => {
      ui.editorMap.setAttribute("viewBox", "100 50 1000 580");
    });
    document.getElementById("btnZoomOut").addEventListener("click", () => {
      ui.editorMap.setAttribute("viewBox", "0 0 1200 680");
    });
    document.getElementById("btnResetMap").addEventListener("click", () => {
      ui.editorMap.setAttribute("viewBox", "0 0 1200 680");
    });
    ui.listSearch.addEventListener("input", renderCountryList);
    ui.eventMode.addEventListener("change", configureEventOptions);
    document.getElementById("btnStartSim").addEventListener("click", () => {
      resetSim();
      stepSimulation();
    });
    document.getElementById("btnStepSim").addEventListener("click", stepSimulation);
    document.getElementById("btnResetSim").addEventListener("click", resetSim);
  }

  async function initWorld() {
    const res = await fetch(WORLD_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar el mapa mundial.");
    state.worldGeo = await res.json();
    buildRealCountries(state.worldGeo.features || []);
    renderEditorMap();
    renderWorldMap();
  }

  load();
  buildLanguageGrid();
  syncLanguageUi();
  syncTimeMode();
  configureEventOptions();
  bindEvents();
  initWorld()
    .then(() => {
      renderCountryList();
      resetSim();
    })
    .catch((err) => {
      window.alert(err.message || "Error cargando Countryball Country Ball.");
    });
})();
(function () {
  "use strict";

  const STORAGE_KEY = "countryball-country-ball-v1";
  const CREATED_FILE = "created-countries.json";
  const WORLD_FILE = "world-state.json";
  const GRID = 24;
  const LANGUAGES = [
    "Español", "Inglés", "Francés", "Portugués", "Chunna", "Alemán", "Italiano", "Ruso", "Polaco", "Neerlandés",
    "Chino", "Japonés", "Coreano", "Árabe", "Hindi", "Turco", "Sueco", "Noruego", "Danés", "Finés",
    "Griego", "Hebreo", "Tailandés", "Vietnamita", "Indonesio", "Malayo", "Ucraniano", "Checo", "Rumano", "Húngaro",
    "Catalán", "Suajili"
  ];
  const DATE_FORMATS = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY/DD/MM", "YYYY/MM/DD", "MM/YYYY/DD", "DD/YYYY/MM"];
  const EVENT_TYPES = {
    letter: "Una letra desaparece",
    flag: "Desaparecen colores",
    ball: "Pelotita eliminadora",
    language: "Idiomas elegidos",
    neighbors: "Cadena de vecinos",
    year: "Año letal"
  };

  const state = {
    worldGeo: null,
    mapBounds: { minX: -180, maxX: 180, minY: -60, maxY: 85 },
    realCountries: [],
    createdCountries: [],
    playCountries: [],
    pendingLogo: null,
    editor: {
      mode: "claim",
      zoom: 1,
      panX: 0,
      panY: 0,
      drag: false,
      lastX: 0,
      lastY: 0,
      selectedClaims: [],
      drawPoints: [],
      hoverId: null
    },
    play: {
      zoom: 1,
      panX: 0,
      panY: 0,
      drag: false,
      lastX: 0,
      lastY: 0,
      mode: null,
      activeIds: [],
      eliminated: [],
      status: "Listo para empezar",
      running: false,
      autoTimer: null,
      ball: { x: 0.25, y: 0.25, vx: 0.011, vy: 0.008 },
      removedLetters: [],
      removedFlagColors: [],
      removedLanguages: []
    }
  };

  const ui = {
    screens: {
      title: document.getElementById("screenTitle"),
      create: document.getElementById("screenCreate"),
      registry: document.getElementById("screenRegistry"),
      play: document.getElementById("screenPlay")
    },
    countryName: document.getElementById("countryName"),
    countryLogo: document.getElementById("countryLogo"),
    countryArea: document.getElementById("countryArea"),
    countryYear: document.getElementById("countryYear"),
    similarCountry: document.getElementById("similarCountry"),
    similarPercent: document.getElementById("similarPercent"),
    placeMode: document.getElementById("placeMode"),
    languagePicker: document.getElementById("languagePicker"),
    languageCount: document.getElementById("languageCount"),
    calendarMode: document.getElementById("calendarMode"),
    timezoneNear: document.getElementById("timezoneNear"),
    dateFormat: document.getElementById("dateFormat"),
    customCalendarBlock: document.getElementById("customCalendarBlock"),
    calendarStart: document.getElementById("calendarStart"),
    monthsCount: document.getElementById("monthsCount"),
    weekDaysCount: document.getElementById("weekDaysCount"),
    leapEnabled: document.getElementById("leapEnabled"),
    leapEvery: document.getElementById("leapEvery"),
    leapTarget: document.getElementById("leapTarget"),
    monthNames: document.getElementById("monthNames"),
    weekDayNames: document.getElementById("weekDayNames"),
    editorCanvas: document.getElementById("editorCanvas"),
    territoryHint: document.getElementById("territoryHint"),
    territorySummary: document.getElementById("territorySummary"),
    registrySearch: document.getElementById("registrySearch"),
    registryFilter: document.getElementById("registryFilter"),
    registryList: document.getElementById("registryList"),
    eventType: document.getElementById("eventType"),
    eventYear: document.getElementById("eventYear"),
    playStatus: document.getElementById("playStatus"),
    playCanvas: document.getElementById("playCanvas"),
    eventLog: document.getElementById("eventLog"),
    survivorList: document.getElementById("survivorList")
  };

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;");
  }

  function showScreen(name) {
    Object.keys(ui.screens).forEach((key) => {
      ui.screens[key].classList.toggle("active", key === name);
    });
    if (name === "create") {
      resizeCanvas(ui.editorCanvas);
      fitEditorView();
      renderEditor();
    }
    if (name === "play") {
      resizeCanvas(ui.playCanvas);
      fitPlayView();
      renderPlayMap();
    }
  }

  function resizeCanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));
  }

  function loadLocal() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.createdCountries = Array.isArray(data.createdCountries) ? data.createdCountries : [];
    } catch (_err) {
      state.createdCountries = [];
    }
  }

  function saveLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ createdCountries: state.createdCountries }));
  }

  async function loadWorld() {
    const res = await fetch("world-countries.geojson", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar world-countries.geojson");
    state.worldGeo = await res.json();
    state.realCountries = (state.worldGeo.features || []).map((feature, index) => normalizeRealCountry(feature, index));
    fillRealCountrySelect();
    rebuildPlayCountries();
  }

  function normalizeRealCountry(feature, index) {
    const props = feature.properties || {};
    const name = props.ADMIN || props.name || props.NAME || props.NAME_LONG || ("País " + (index + 1));
    const bbox = featureBbox(feature.geometry);
    const center = { lon: (bbox.minLon + bbox.maxLon) / 2, lat: (bbox.minLat + bbox.maxLat) / 2 };
    const areaKm2 = Math.max(1, Math.round((bbox.maxLon - bbox.minLon) * (bbox.maxLat - bbox.minLat) * 1232));
    return {
      id: "real-" + index,
      source: "real",
      name: name,
      logoDataUrl: null,
      geometry: feature.geometry,
      bbox: bbox,
      center: center,
      areaKm2: areaKm2,
      createdYear: 0,
      closestRealCountry: name,
      similarityPercent: 100,
      languages: guessCountryLanguages(name),
      calendar: {
        mode: "gregoriano",
        timezoneNear: guessTimezone(center.lon),
        dateFormat: "DD/MM/YYYY"
      },
      flagColors: hashedColors(name),
      neighbors: []
    };
  }

  function guessCountryLanguages(name) {
    const n = name.toLowerCase();
    if (/spain|argentina|mexico|colombia|peru|chile|uruguay|paraguay|bolivia|venezuela|ecuador|cuba/.test(n)) return ["Español"];
    if (/brazil/.test(n)) return ["Portugués"];
    if (/france|belgium/.test(n)) return ["Francés"];
    if (/united states|united kingdom|australia|canada|ireland/.test(n)) return ["Inglés"];
    if (/portugal/.test(n)) return ["Portugués"];
    if (/china/.test(n)) return ["Chino"];
    if (/japan/.test(n)) return ["Japonés"];
    if (/korea/.test(n)) return ["Coreano"];
    if (/russia/.test(n)) return ["Ruso"];
    return [LANGUAGES[indexHash(name) % LANGUAGES.length]];
  }

  function guessTimezone(lon) {
    const rounded = Math.round(lon / 15);
    return "UTC" + (rounded >= 0 ? "+" + rounded : rounded);
  }

  function hashedColors(key) {
    const base = indexHash(key);
    const colors = [];
    for (let i = 0; i < 3; i += 1) {
      const hue = (base + i * 91) % 360;
      colors.push("hsl(" + hue + " 72% 54%)");
    }
    return colors;
  }

  function indexHash(text) {
    let h = 0;
    for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return h;
  }

  function featureBbox(geometry) {
    const points = geometryPoints(geometry);
    let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
    points.forEach((p) => {
      minLon = Math.min(minLon, p[0]);
      minLat = Math.min(minLat, p[1]);
      maxLon = Math.max(maxLon, p[0]);
      maxLat = Math.max(maxLat, p[1]);
    });
    return { minLon: minLon, minLat: minLat, maxLon: maxLon, maxLat: maxLat };
  }

  function geometryPoints(geometry) {
    const out = [];
    if (!geometry) return out;
    const type = geometry.type;
    const coords = geometry.coordinates;
    if (type === "Polygon") {
      coords.forEach((ring) => ring.forEach((p) => out.push(p)));
    } else if (type === "MultiPolygon") {
      coords.forEach((poly) => poly.forEach((ring) => ring.forEach((p) => out.push(p))));
    }
    return out;
  }

  function fillRealCountrySelect() {
    ui.similarCountry.innerHTML = "";
    state.realCountries
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "es"))
      .forEach((country) => {
        const opt = document.createElement("option");
        opt.value = country.name;
        opt.textContent = country.name;
        ui.similarCountry.appendChild(opt);
      });
  }

  function buildLanguagePicker() {
    ui.languagePicker.innerHTML = "";
    LANGUAGES.forEach((lang) => {
      const label = document.createElement("label");
      label.className = "lang-option";
      label.innerHTML = "<input type='checkbox' value='" + escapeHtml(lang) + "' /> <span>" + escapeHtml(lang) + "</span>";
      label.querySelector("input").addEventListener("change", onLanguageToggle);
      ui.languagePicker.appendChild(label);
    });
    updateLanguageCount();
  }

  function onLanguageToggle(ev) {
    const checked = [...ui.languagePicker.querySelectorAll("input:checked")];
    if (checked.length > 5) {
      ev.target.checked = false;
      return;
    }
    updateLanguageCount();
  }

  function updateLanguageCount() {
    const count = [...ui.languagePicker.querySelectorAll("input:checked")].length;
    ui.languageCount.textContent = count + " seleccionados";
  }

  function selectedLanguages() {
    return [...ui.languagePicker.querySelectorAll("input:checked")].map((el) => el.value);
  }

  function normalizeCreatedCountry(data) {
    return {
      id: data.id || ("created-" + Date.now() + "-" + Math.floor(Math.random() * 1000)),
      source: "created",
      name: String(data.name || "").trim(),
      logoDataUrl: data.logoDataUrl || null,
      areaKm2: Number(data.areaKm2) || 1,
      placeMode: data.placeMode || "claim",
      claims: Array.isArray(data.claims) ? data.claims.slice() : [],
      drawPoints: Array.isArray(data.drawPoints) ? data.drawPoints.slice() : [],
      createdYear: Number(data.createdYear) || 2026,
      closestRealCountry: data.closestRealCountry || "",
      similarityPercent: Number(data.similarityPercent) || 0,
      languages: Array.isArray(data.languages) ? data.languages.slice(0, 5) : [],
      calendar: data.calendar || { mode: "gregoriano", timezoneNear: "UTC+0", dateFormat: DATE_FORMATS[0] },
      flagColors: data.flagColors || hashedColors(data.name || "nuevo"),
      neighbors: [],
      geometry: null,
      bbox: null,
      center: data.center || { lon: 0, lat: 0 }
    };
  }

  function rebuildCreatedGeometry() {
    state.createdCountries = state.createdCountries.map((country) => {
      const c = normalizeCreatedCountry(country);
      let geometry = null;
      if (c.placeMode === "claim") {
        const claimed = c.claims.map((id) => state.realCountries.find((r) => r.id === id)).filter(Boolean);
        if (claimed.length) {
          geometry = {
            type: "MultiPolygon",
            coordinates: claimed.flatMap((item) => item.geometry.type === "Polygon" ? [item.geometry.coordinates] : item.geometry.coordinates)
          };
        }
      } else if (c.drawPoints.length >= 3) {
        geometry = { type: "Polygon", coordinates: [[...c.drawPoints, c.drawPoints[0]]] };
      }
      c.geometry = geometry;
      if (geometry) {
        c.bbox = featureBbox(geometry);
        c.center = { lon: (c.bbox.minLon + c.bbox.maxLon) / 2, lat: (c.bbox.minLat + c.bbox.maxLat) / 2 };
      }
      return c;
    });
  }

  function rebuildPlayCountries() {
    rebuildCreatedGeometry();
    state.playCountries = state.realCountries.concat(state.createdCountries).map((country) => ({
      ...country,
      eliminated: false,
      eliminatedReason: ""
    }));
    buildNeighbors();
    renderRegistry();
    renderSurvivors();
  }

  function buildNeighbors() {
    state.playCountries.forEach((country) => {
      const neighbors = [];
      state.playCountries.forEach((other) => {
        if (country.id === other.id || !country.bbox || !other.bbox) return;
        if (bboxTouches(country.bbox, other.bbox)) neighbors.push(other.id);
      });
      country.neighbors = neighbors;
    });
  }

  function bboxTouches(a, b) {
    const padLon = 1.2;
    const padLat = 1.2;
    return !(a.maxLon + padLon < b.minLon || a.minLon - padLon > b.maxLon || a.maxLat + padLat < b.minLat || a.minLat - padLat > b.maxLat);
  }

  function openCreate() {
    resetCreateForm();
    showScreen("create");
  }

  function resetCreateForm() {
    ui.countryName.value = "";
    ui.countryLogo.value = "";
    ui.countryArea.value = "";
    ui.countryYear.value = "2026";
    ui.similarPercent.value = "50";
    ui.placeMode.value = "claim";
    ui.calendarMode.value = "gregoriano";
    ui.timezoneNear.value = "UTC+0";
    ui.dateFormat.value = DATE_FORMATS[0];
    ui.calendarStart.value = "";
    ui.monthsCount.value = "12";
    ui.weekDaysCount.value = "7";
    ui.leapEnabled.value = "si";
    ui.leapEvery.value = "4";
    ui.leapTarget.value = "Mes 2 +1";
    ui.monthNames.value = "";
    ui.weekDayNames.value = "";
    state.pendingLogo = null;
    [...ui.languagePicker.querySelectorAll("input")].forEach((el) => { el.checked = false; });
    updateLanguageCount();
    state.editor.selectedClaims = [];
    state.editor.drawPoints = [];
    state.editor.hoverId = null;
    updateCustomCalendarVisibility();
    updateTerritorySummary();
  }

  function updateCustomCalendarVisibility() {
    ui.customCalendarBlock.classList.toggle("hidden", ui.calendarMode.value !== "custom");
  }

  function updateTerritorySummary() {
    ui.territorySummary.textContent = state.editor.selectedClaims.length + " áreas seleccionadas · " + state.editor.drawPoints.length + " puntos dibujados";
  }

  function onLogoChange(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () { state.pendingLogo = reader.result; };
    reader.readAsDataURL(file);
  }

  function editorProject(lon, lat) {
    const b = state.mapBounds;
    const x = ((lon - b.minX) / (b.maxX - b.minX)) * ui.editorCanvas.width;
    const y = ((b.maxY - lat) / (b.maxY - b.minY)) * ui.editorCanvas.height;
    return { x: x * state.editor.zoom + state.editor.panX, y: y * state.editor.zoom + state.editor.panY };
  }

  function editorUnproject(x, y) {
    const b = state.mapBounds;
    const mapX = (x - state.editor.panX) / state.editor.zoom;
    const mapY = (y - state.editor.panY) / state.editor.zoom;
    const lon = b.minX + (mapX / ui.editorCanvas.width) * (b.maxX - b.minX);
    const lat = b.maxY - (mapY / ui.editorCanvas.height) * (b.maxY - b.minY);
    return { lon: lon, lat: lat };
  }

  function playProject(lon, lat) {
    const b = state.mapBounds;
    const x = ((lon - b.minX) / (b.maxX - b.minX)) * ui.playCanvas.width;
    const y = ((b.maxY - lat) / (b.maxY - b.minY)) * ui.playCanvas.height;
    return { x: x * state.play.zoom + state.play.panX, y: y * state.play.zoom + state.play.panY };
  }

  function fitEditorView() {
    state.editor.zoom = 1;
    state.editor.panX = 0;
    state.editor.panY = 0;
  }

  function fitPlayView() {
    state.play.zoom = 1;
    state.play.panX = 0;
    state.play.panY = 0;
  }

  function drawGeometry(ctx, geometry, fillStyle, strokeStyle, width, projector) {
    if (!geometry) return;
    ctx.beginPath();
    if (geometry.type === "Polygon") {
      geometry.coordinates.forEach((ring) => drawRing(ctx, ring, projector));
    } else if (geometry.type === "MultiPolygon") {
      geometry.coordinates.forEach((poly) => poly.forEach((ring) => drawRing(ctx, ring, projector)));
    }
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawRing(ctx, ring, projector) {
    ring.forEach((p, index) => {
      const q = projector(p[0], p[1]);
      if (index === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    });
    ctx.closePath();
  }

  function renderEditor() {
    const ctx = ui.editorCanvas.getContext("2d");
    ctx.clearRect(0, 0, ui.editorCanvas.width, ui.editorCanvas.height);
    ctx.fillStyle = "#0b3b63";
    ctx.fillRect(0, 0, ui.editorCanvas.width, ui.editorCanvas.height);

    ctx.save();
    state.realCountries.forEach((country) => {
      const selected = state.editor.selectedClaims.indexOf(country.id) >= 0;
      const fill = selected ? "rgba(251,191,36,0.58)" : "rgba(32,133,68,0.94)";
      const stroke = country.id === state.editor.hoverId ? "#fff7c2" : "rgba(255,255,255,0.18)";
      drawGeometry(ctx, country.geometry, fill, stroke, selected ? 1.5 : 0.7, editorProject);
    });
    state.createdCountries.forEach((country) => {
      drawGeometry(ctx, country.geometry, "rgba(255,255,255,0.1)", "rgba(255,255,255,0.3)", 1, editorProject);
    });
    if (state.editor.drawPoints.length >= 2) {
      ctx.beginPath();
      state.editor.drawPoints.forEach((p, i) => {
        const q = editorProject(p[0], p[1]);
        if (i === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      });
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (state.editor.drawPoints.length >= 3) {
      drawGeometry(ctx, { type: "Polygon", coordinates: [[...state.editor.drawPoints, state.editor.drawPoints[0]]] }, "rgba(251,191,36,0.25)", "#fbbf24", 2, editorProject);
    }
    ctx.restore();
  }

  function renderPlayMap() {
    const ctx = ui.playCanvas.getContext("2d");
    ctx.clearRect(0, 0, ui.playCanvas.width, ui.playCanvas.height);
    ctx.fillStyle = "#0b3b63";
    ctx.fillRect(0, 0, ui.playCanvas.width, ui.playCanvas.height);
    state.playCountries.forEach((country) => {
      const dead = state.play.activeIds.length && state.play.activeIds.indexOf(country.id) < 0;
      const fill = dead ? "rgba(100,116,139,.38)" : country.source === "created" ? "rgba(251,191,36,.68)" : "rgba(32,133,68,.94)";
      const stroke = dead ? "rgba(71,85,105,.5)" : "rgba(255,255,255,.16)";
      drawGeometry(ctx, country.geometry, fill, stroke, 0.7, playProject);
    });
    if (state.play.running && state.play.mode === "ball") {
      const x = state.play.ball.x * ui.playCanvas.width;
      const y = state.play.ball.y * ui.playCanvas.height;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function pointInRing(point, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > point[1]) !== (yj > point[1])) && (point[0] < ((xj - xi) * (point[1] - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInGeometry(point, geometry) {
    if (!geometry) return false;
    if (geometry.type === "Polygon") {
      return geometry.coordinates.some((ring, idx) => idx === 0 && pointInRing(point, ring));
    }
    if (geometry.type === "MultiPolygon") {
      return geometry.coordinates.some((poly) => pointInRing(point, poly[0]));
    }
    return false;
  }

  function countryAtLonLat(point) {
    for (let i = state.realCountries.length - 1; i >= 0; i -= 1) {
      const country = state.realCountries[i];
      if (pointInGeometry(point, country.geometry)) return country;
    }
    return null;
  }

  function isWaterPoint(point) {
    return !countryAtLonLat(point);
  }

  function onEditorPointerDown(ev) {
    state.editor.drag = true;
    state.editor.lastX = ev.clientX;
    state.editor.lastY = ev.clientY;
  }

  function onEditorPointerMove(ev) {
    if (state.editor.drag && ev.buttons) {
      const dx = ev.clientX - state.editor.lastX;
      const dy = ev.clientY - state.editor.lastY;
      state.editor.panX += dx;
      state.editor.panY += dy;
      state.editor.lastX = ev.clientX;
      state.editor.lastY = ev.clientY;
      renderEditor();
      return;
    }
    const rect = ui.editorCanvas.getBoundingClientRect();
    const p = editorUnproject(ev.clientX - rect.left, ev.clientY - rect.top);
    const country = countryAtLonLat([p.lon, p.lat]);
    state.editor.hoverId = country ? country.id : null;
    renderEditor();
  }

  function onEditorPointerUp(ev) {
    if (!state.editor.drag) return;
    state.editor.drag = false;
    const rect = ui.editorCanvas.getBoundingClientRect();
    const p = editorUnproject(ev.clientX - rect.left, ev.clientY - rect.top);
    if (ui.placeMode.value === "claim") {
      const country = countryAtLonLat([p.lon, p.lat]);
      if (country) {
        const idx = state.editor.selectedClaims.indexOf(country.id);
        if (idx >= 0) state.editor.selectedClaims.splice(idx, 1);
        else state.editor.selectedClaims.push(country.id);
      }
    } else {
      if (!isWaterPoint([p.lon, p.lat])) {
        ui.territoryHint.textContent = "Solo podés dibujar en el agua.";
      } else {
        state.editor.drawPoints.push([p.lon, p.lat]);
      }
    }
    updateTerritorySummary();
    renderEditor();
  }

  function onEditorWheel(ev) {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.1 : 0.9;
    state.editor.zoom = Math.max(0.8, Math.min(8, state.editor.zoom * factor));
    renderEditor();
  }

  function serializeCalendar() {
    return {
      mode: ui.calendarMode.value,
      timezoneNear: ui.timezoneNear.value.trim() || guessTimezone(0),
      dateFormat: ui.dateFormat.value,
      custom: ui.calendarMode.value === "custom" ? {
        start: ui.calendarStart.value.trim(),
        monthsCount: Number(ui.monthsCount.value) || 12,
        monthNames: ui.monthNames.value.split(",").map((s) => s.trim()).filter(Boolean),
        weekDaysCount: Number(ui.weekDaysCount.value) || 7,
        weekDayNames: ui.weekDayNames.value.split(",").map((s) => s.trim()).filter(Boolean),
        leapEnabled: ui.leapEnabled.value === "si",
        leapEvery: Number(ui.leapEvery.value) || 4,
        leapTarget: ui.leapTarget.value.trim(),
      } : null
    };
  }

  function saveCountry() {
    const name = ui.countryName.value.trim();
    const area = Number(ui.countryArea.value);
    const year = Number(ui.countryYear.value);
    const languages = selectedLanguages();
    if (!name) return alert("Poné un nombre.");
    if (!area || area <= 0) return alert("Poné un tamaño válido.");
    if (!languages.length || languages.length > 5) return alert("Elegí entre 1 y 5 idiomas.");
    if (ui.placeMode.value === "claim" && !state.editor.selectedClaims.length) return alert("Seleccioná al menos un área del mapa.");
    if (ui.placeMode.value === "draw" && state.editor.drawPoints.length < 3) return alert("Dibujá al menos 3 puntos en el agua.");
    const payload = normalizeCreatedCountry({
      name: name,
      logoDataUrl: state.pendingLogo,
      areaKm2: area,
      placeMode: ui.placeMode.value,
      claims: state.editor.selectedClaims.slice(),
      drawPoints: state.editor.drawPoints.slice(),
      createdYear: year,
      closestRealCountry: ui.similarCountry.value,
      similarityPercent: Number(ui.similarPercent.value) || 0,
      languages: languages,
      calendar: serializeCalendar(),
      flagColors: hashedColors(name)
    });
    state.createdCountries.push(payload);
    saveLocal();
    rebuildPlayCountries();
    alert("País creado.");
    openCreate();
  }

  function registryCountries() {
    return state.playCountries.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  function formatDateForCountry(country) {
    const base = { dd: "28", mm: "11", yyyy: "2026" };
    const fmt = country.calendar && country.calendar.dateFormat ? country.calendar.dateFormat : "DD/MM/YYYY";
    return fmt.replace("DD", base.dd).replace("MM", base.mm).replace("YYYY", base.yyyy);
  }

  function renderRegistry() {
    const q = ui.registrySearch.value.trim().toLowerCase();
    const filter = ui.registryFilter.value;
    const list = registryCountries().filter((country) => {
      if (filter === "real" && country.source !== "real") return false;
      if (filter === "created" && country.source !== "created") return false;
      return !q || country.name.toLowerCase().indexOf(q) >= 0;
    });
    ui.registryList.innerHTML = "";
    list.forEach((country) => {
      const row = document.createElement("article");
      row.className = "country-row " + (country.source === "created" ? "created" : "real") + (country.eliminated ? " dead" : "");
      row.innerHTML = "<h3>" + escapeHtml(country.name) + "</h3>" +
        "<p><strong>Tipo:</strong> " + (country.source === "real" ? "Real" : "Creado") + "</p>" +
        "<p><strong>Tamaño:</strong> " + Math.round(country.areaKm2) + " km²</p>" +
        "<p><strong>Idiomas:</strong> " + escapeHtml((country.languages || []).join(", ") || "—") + "</p>" +
        "<p><strong>Fecha:</strong> " + escapeHtml(formatDateForCountry(country)) + "</p>" +
        "<p><strong>Parecido real:</strong> " + escapeHtml(country.closestRealCountry || country.name) + " · " + (country.similarityPercent || 100) + "%</p>" +
        "<p><strong>Tiempo:</strong> " + escapeHtml(country.calendar && country.calendar.mode ? country.calendar.mode : "gregoriano") + "</p>";
      ui.registryList.appendChild(row);
    });
  }

  function resetSimulation() {
    clearInterval(state.play.autoTimer);
    state.play.autoTimer = null;
    state.play.mode = ui.eventType.value;
    state.play.activeIds = state.playCountries.map((c) => c.id);
    state.play.eliminated = [];
    state.play.running = true;
    state.play.status = "Simulación preparada";
    state.play.removedLetters = [];
    state.play.removedFlagColors = [];
    state.play.removedLanguages = [];
    state.play.ball = { x: 0.25, y: 0.25, vx: 0.011, vy: 0.008 };
    state.playCountries.forEach((c) => {
      c.eliminated = false;
      c.eliminatedReason = "";
    });
    ui.eventLog.innerHTML = "";
    setPlayStatus(state.play.status);
    renderSurvivors();
    renderPlayMap();
  }

  function setPlayStatus(text) {
    state.play.status = text;
    ui.playStatus.textContent = text;
  }

  function logEvent(text) {
    const item = document.createElement("div");
    item.className = "event-item";
    item.textContent = text;
    ui.eventLog.prepend(item);
  }

  function renderSurvivors() {
    const survivors = state.playCountries.filter((c) => !c.eliminated);
    ui.survivorList.innerHTML = "";
    survivors.forEach((country) => {
      const row = document.createElement("div");
      row.className = "survivor-row";
      row.innerHTML = "<h3>" + escapeHtml(country.name) + "</h3><p>" + escapeHtml((country.languages || []).join(", ") || "—") + "</p>";
      ui.survivorList.appendChild(row);
    });
  }

  function activeCountries() {
    return state.playCountries.filter((c) => !c.eliminated);
  }

  function eliminateCountry(country, reason) {
    if (!country || country.eliminated) return false;
    country.eliminated = true;
    country.eliminatedReason = reason;
    state.play.activeIds = state.play.activeIds.filter((id) => id !== country.id);
    state.play.eliminated.push(country.id);
    logEvent(country.name + " eliminado: " + reason);
    return true;
  }

  function maybeFinishSimulation() {
    const survivors = activeCountries();
    renderSurvivors();
    renderPlayMap();
    if (survivors.length <= 1) {
      clearInterval(state.play.autoTimer);
      state.play.autoTimer = null;
      state.play.running = false;
      if (survivors[0]) setPlayStatus("Ganó " + survivors[0].name);
      else setPlayStatus("No quedó ningún país");
      return true;
    }
    return false;
  }

  function stepLetterEvent() {
    const survivors = activeCountries();
    const letters = "abcdefghijklmnopqrstuvwxyzáéíóúüñ";
    const remaining = letters.split("").filter((l) => state.play.removedLetters.indexOf(l) < 0);
    if (!remaining.length) return;
    const letter = remaining[Math.floor(Math.random() * remaining.length)];
    state.play.removedLetters.push(letter);
    logEvent("Desapareció la letra: " + letter.toUpperCase());
    survivors.forEach((country) => {
      const stripped = country.name.toLowerCase().replace(/[^a-záéíóúüñ]/g, "").split("").filter((ch) => state.play.removedLetters.indexOf(ch) < 0).join("");
      if (!stripped) eliminateCountry(country, "se le borraron todas las letras");
    });
  }

  function stepFlagEvent() {
    const survivors = activeCountries();
    const palette = [...new Set(survivors.flatMap((c) => c.flagColors || []))];
    const available = palette.filter((c) => state.play.removedFlagColors.indexOf(c) < 0);
    if (!available.length) return;
    const color = available[Math.floor(Math.random() * available.length)];
    state.play.removedFlagColors.push(color);
    logEvent("Desapareció un color de bandera.");
    survivors.forEach((country) => {
      const left = (country.flagColors || []).filter((c) => state.play.removedFlagColors.indexOf(c) < 0);
      if (left.length <= 1) eliminateCountry(country, "su bandera quedó con un solo color");
    });
  }

  function screenPointToLonLat(canvas, x, y) {
    const lon = state.mapBounds.minX + (x / canvas.width) * (state.mapBounds.maxX - state.mapBounds.minX);
    const lat = state.mapBounds.maxY - (y / canvas.height) * (state.mapBounds.maxY - state.mapBounds.minY);
    return [lon, lat];
  }

  function stepBallEvent() {
    const b = state.play.ball;
    b.x += b.vx;
    b.y += b.vy;
    if (b.x < 0 || b.x > 1) b.vx *= -1;
    if (b.y < 0 || b.y > 1) b.vy *= -1;
    b.x = Math.max(0, Math.min(1, b.x));
    b.y = Math.max(0, Math.min(1, b.y));
    const point = screenPointToLonLat(ui.playCanvas, b.x * ui.playCanvas.width, b.y * ui.playCanvas.height);
    const hit = activeCountries().find((country) => pointInGeometry(point, country.geometry));
    if (hit) eliminateCountry(hit, "lo tocó la pelotita");
  }

  function stepLanguageEvent() {
    const survivors = activeCountries();
    const langs = [...new Set(survivors.flatMap((c) => c.languages || []))].filter((lang) => state.play.removedLanguages.indexOf(lang) < 0);
    if (!langs.length) return;
    const lang = langs[Math.floor(Math.random() * langs.length)];
    state.play.removedLanguages.push(lang);
    logEvent("Idioma elegido: " + lang);
    survivors.forEach((country) => {
      if ((country.languages || []).indexOf(lang) >= 0) eliminateCountry(country, "habla " + lang);
    });
  }

  function stepNeighborsEvent() {
    const survivors = activeCountries();
    if (!survivors.length) return;
    const root = survivors[Math.floor(Math.random() * survivors.length)];
    eliminateCountry(root, "país aleatorio base");
    const frontier = root.neighbors.slice();
    frontier.forEach((id) => {
      const neighbor = state.playCountries.find((c) => c.id === id && !c.eliminated);
      if (neighbor) eliminateCountry(neighbor, "vecino de " + root.name);
    });
  }

  function stepYearEvent() {
    const targetYear = Number(ui.eventYear.value) || 2026;
    logEvent("Año base: " + targetYear);
    activeCountries().forEach((country) => {
      if (country.createdYear && country.createdYear === targetYear + 1) {
        eliminateCountry(country, "se creó apenas un año después de " + targetYear);
      }
    });
  }

  function nextSimulationStep() {
    if (!state.play.running) resetSimulation();
    const mode = ui.eventType.value;
    setPlayStatus(EVENT_TYPES[mode] + " en progreso");
    if (mode === "letter") stepLetterEvent();
    else if (mode === "flag") stepFlagEvent();
    else if (mode === "ball") stepBallEvent();
    else if (mode === "language") stepLanguageEvent();
    else if (mode === "neighbors") stepNeighborsEvent();
    else if (mode === "year") stepYearEvent();
    maybeFinishSimulation();
  }

  function toggleAuto() {
    if (state.play.autoTimer) {
      clearInterval(state.play.autoTimer);
      state.play.autoTimer = null;
      setPlayStatus("Auto detenido");
      return;
    }
    if (!state.play.running) resetSimulation();
    state.play.autoTimer = window.setInterval(() => {
      nextSimulationStep();
      if (!state.play.running) {
        clearInterval(state.play.autoTimer);
        state.play.autoTimer = null;
      }
    }, 750);
    setPlayStatus("Auto ejecutándose");
  }

  async function exportCreatedCountries() {
    const payload = { countries: state.createdCountries };
    const text = JSON.stringify(payload, null, 2);
    if (window.showSaveFilePicker) {
      const handle = await window.showSaveFilePicker({
        suggestedName: CREATED_FILE,
        types: [{ description: "JSON", accept: { "application/json": [".json"] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
      alert("JSON guardado.");
      return;
    }
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = CREATED_FILE;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importCreatedCountries(file) {
    if (!file) return;
    const text = await file.text();
    const data = JSON.parse(text);
    state.createdCountries = Array.isArray(data.countries) ? data.countries.map(normalizeCreatedCountry) : [];
    saveLocal();
    rebuildPlayCountries();
    alert("JSON cargado.");
  }

  function bindRegistry() {
    ui.registrySearch.addEventListener("input", renderRegistry);
    ui.registryFilter.addEventListener("change", renderRegistry);
  }

  function bindEditor() {
    ui.editorCanvas.addEventListener("pointerdown", onEditorPointerDown);
    ui.editorCanvas.addEventListener("pointermove", onEditorPointerMove);
    window.addEventListener("pointerup", onEditorPointerUp);
    ui.editorCanvas.addEventListener("wheel", onEditorWheel, { passive: false });
  }

  function bindCreate() {
    ui.countryLogo.addEventListener("change", onLogoChange);
    ui.placeMode.addEventListener("change", () => {
      state.editor.mode = ui.placeMode.value;
      state.editor.drawPoints = [];
      state.editor.selectedClaims = [];
      ui.territoryHint.textContent = ui.placeMode.value === "claim"
        ? "Hacé clic en países/áreas del mapa para dominarlos."
        : "Dibujá el polígono en el agua con clics.";
      updateTerritorySummary();
      renderEditor();
    });
    ui.calendarMode.addEventListener("change", updateCustomCalendarVisibility);
    document.getElementById("btnClearTerritory").addEventListener("click", () => {
      state.editor.selectedClaims = [];
      state.editor.drawPoints = [];
      updateTerritorySummary();
      renderEditor();
    });
    document.getElementById("btnFitMap").addEventListener("click", () => {
      fitEditorView();
      renderEditor();
    });
    document.getElementById("btnSaveCountry").addEventListener("click", saveCountry);
    document.getElementById("btnExportCreated").addEventListener("click", exportCreatedCountries);
    document.getElementById("importCreated").addEventListener("change", (ev) => importCreatedCountries(ev.target.files[0]));
  }

  function bindNavigation() {
    document.getElementById("btnCreate").addEventListener("click", openCreate);
    document.getElementById("btnPlay").addEventListener("click", () => { resetSimulation(); showScreen("play"); });
    document.getElementById("btnBackCreate").addEventListener("click", () => showScreen("title"));
    document.getElementById("btnOpenRegistry").addEventListener("click", () => { renderRegistry(); showScreen("registry"); });
    document.getElementById("btnBackRegistry").addEventListener("click", () => showScreen("create"));
    document.getElementById("btnBackPlay").addEventListener("click", () => showScreen("title"));
    document.getElementById("btnViewRegistryFromPlay").addEventListener("click", () => { renderRegistry(); showScreen("registry"); });
    document.getElementById("btnStartSimulation").addEventListener("click", resetSimulation);
    document.getElementById("btnNextStep").addEventListener("click", nextSimulationStep);
    document.getElementById("btnAutoRun").addEventListener("click", toggleAuto);
    document.getElementById("btnResetSimulation").addEventListener("click", resetSimulation);
  }

  function bindResize() {
    window.addEventListener("resize", () => {
      if (ui.screens.create.classList.contains("active")) {
        resizeCanvas(ui.editorCanvas);
        renderEditor();
      }
      if (ui.screens.play.classList.contains("active")) {
        resizeCanvas(ui.playCanvas);
        renderPlayMap();
      }
    });
  }

  async function boot() {
    loadLocal();
    buildLanguagePicker();
    bindRegistry();
    bindEditor();
    bindCreate();
    bindNavigation();
    bindResize();
    await loadWorld();
    renderRegistry();
    resetSimulation();
  }

  boot().catch((err) => {
    console.error(err);
    alert(err && err.message ? err.message : "Error cargando Countryball Country Ball");
  });
})();
