(() => {
  "use strict";

  const API = "https://technocore.chat";
  const NS = "cht";
  const LETTERS = "abcdefghijklmnopqrstuvwxyz";

  const $ = (id) => document.getElementById(id);
  if (window.GameI18n) GameI18n.init("cht");

  let dict = null;
  let byChunna = new Map();
  let known = new Set();
  let lang = "es";
  let room = null;
  let nick = "";
  let displayName = "";
  let lastSeq = 0;
  let seen = new Set();
  let pollGen = 0;

  function show(id) {
    document.querySelectorAll(".screen").forEach((el) => {
      el.classList.toggle("active", el.id === id);
    });
  }

  function lettersOnly(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
  }

  function makeCode() {
    let out = "";
    for (let i = 0; i < 16; i += 1) out += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    return out;
  }

  function pretty(code) {
    const clean = lettersOnly(code).slice(0, 16);
    return clean.replace(/(.{4})/g, "$1 ").trim();
  }

  function displayNick(value) {
    const clean = String(value || "")
      .trim()
      .replace(/[/\r\n]/g, "")
      .slice(0, 24);
    return clean;
  }

  function wireNick(value) {
    const base = displayNick(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 24);
    return base;
  }

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function kvGet(key) {
    const res = await fetch(API + "/kv/" + NS + "/" + encodeURIComponent(key), { cache: "no-store" });
    const text = await res.text();
    if (!res.ok) return null;
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch (_err) {
      return null;
    }
  }

  async function kvSet(key, value) {
    const raw = JSON.stringify(value);
    const url = API + "/kv/" + NS + "/" + encodeURIComponent(key) + "/set/" + encodeURIComponent(raw);
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo guardar el grupo");
  }

  async function loadDict() {
    if (dict) return;
    const res = await fetch("../Chunna%20Idioma/dictionary.json?v=ci27", { cache: "no-store" });
    if (!res.ok) throw new Error("diccionario");
    dict = await res.json();
    byChunna = new Map();
    known = new Set();
    (dict.entries || []).forEach((entry) => {
      if (!entry || !entry.chunna) return;
      byChunna.set(entry.chunna, entry);
      known.add(entry.chunna);
    });
    buildKeyboard();
  }

  function buildKeyboard() {
    const host = $("chunnaKb");
    host.innerHTML = "";
    const letters = dict && dict.alphabet ? Array.from(dict.alphabet) : [];
    letters.forEach((glyph) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = glyph;
      btn.addEventListener("click", () => insertGlyph(glyph));
      host.appendChild(btn);
    });
    const space = document.createElement("button");
    space.type = "button";
    space.textContent = "espacio";
    space.addEventListener("click", () => insertGlyph(" "));
    host.appendChild(space);
    const back = document.createElement("button");
    back.type = "button";
    back.textContent = "⌫";
    back.addEventListener("click", () => {
      const input = $("chatInput");
      const chars = Array.from(input.value);
      chars.pop();
      input.value = chars.join("");
    });
    host.appendChild(back);
  }

  function insertGlyph(glyph) {
    const input = $("chatInput");
    input.value += glyph;
    input.focus();
  }

  function gloss(body) {
    return String(body)
      .split(/\s+/)
      .filter(Boolean)
      .map((token) => {
        const entry = byChunna.get(token);
        const es = entry && entry.words && entry.words.es;
        return es ? token + " (" + es + ")" : token;
      })
      .join(" ");
  }

  function chunnaOk(text) {
    const tokens = String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!tokens.length) return false;
    return tokens.every((token) => known.has(token));
  }

  function setLang(next) {
    lang = next;
    $("btnLangEs").classList.toggle("active", lang === "es");
    $("btnLangChn").classList.toggle("active", lang === "chn");
    $("chunnaKb").hidden = lang !== "chn";
    const input = $("chatInput");
    if (lang === "chn") {
      input.placeholder = window.GameI18n ? GameI18n.t("placeholderChn") : "Escribí con el teclado Chunna…";
      input.setAttribute("inputmode", "none");
    } else {
      input.placeholder = window.GameI18n ? GameI18n.t("placeholderEs") : "Escribí en español…";
      input.removeAttribute("inputmode");
    }
  }

  function addBubble(from, language, body, mine) {
    const bubble = document.createElement("div");
    bubble.className = "bubble" + (mine ? " mine" : "");
    const label = language === "chn" ? "Chunna" : "Español";
    let extra = "";
    if (language === "chn") extra = "<span class='gloss'>" + esc(gloss(body)) + "</span>";
    bubble.innerHTML =
      "<span class='who'>" +
      esc(nameFor(from)) +
      " · <span class='lang-tag'>" +
      label +
      "</span></span>" +
      "<span>" +
      esc(body) +
      "</span>" +
      extra;
    $("chatLog").appendChild(bubble);
    $("chatLog").scrollTop = $("chatLog").scrollHeight;
  }

  function parseMessage(text) {
    const raw = String(text || "");
    if (raw.startsWith("[chn]")) return { language: "chn", body: raw.slice(5) };
    if (raw.startsWith("[es]")) return { language: "es", body: raw.slice(4) };
    return { language: "es", body: raw };
  }

  async function fetchMessages(since, waitSec) {
    let url = API + "/r/" + encodeURIComponent("cht-" + room.code) + "?format=json&n=" + Date.now();
    if (since) url += "&since=" + encodeURIComponent(String(since));
    if (waitSec) url += "&wait=" + encodeURIComponent(String(waitSec));
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    try {
      return await res.json();
    } catch (_err) {
      return null;
    }
  }

  function takeMessages(payload) {
    if (!payload || !Array.isArray(payload.messages)) return;
    payload.messages.forEach((msg) => {
      if (!msg || seen.has(msg.seq)) return;
      seen.add(msg.seq);
      if (msg.seq > lastSeq) lastSeq = msg.seq;
      const parsed = parseMessage(msg.text);
      const from = String(msg.from || "alguien").replace(/^~/, "");
      const mine = from === nick;
      if (mine && parsed.body === lastSend.body && Date.now() - lastSend.t < 8000) return;
      addBubble(from, parsed.language, parsed.body, mine);
    });
    if (typeof payload.last_seq === "number" && payload.last_seq > lastSeq) lastSeq = payload.last_seq;
  }

  let lastSend = { body: "", t: 0 };

  async function poll() {
    const gen = ++pollGen;
    while (gen === pollGen) {
      try {
        const data = await fetchMessages(lastSeq || 0, 8);
        if (gen !== pollGen) break;
        if (data) takeMessages(data);
      } catch (_err) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  }

  function nameFor(from) {
    const member = room && room.members && room.members[from];
    if (member && member.display) return member.display;
    if (from === nick && displayName) return displayName;
    return from;
  }

  function openChat(meta, user, shown) {
    room = meta;
    nick = user;
    displayName = shown || user;
    lastSeq = 0;
    seen = new Set();
    pollGen += 1;
    $("chatLog").innerHTML = "";
    $("chatTitle").textContent = meta.name || "Grupo";
    $("chatCode").textContent = "Código: " + pretty(meta.code);
    $("chatInput").value = "";
    $("chatStatus").textContent = "";
    setLang("es");
    show("screenChat");
    poll();
  }

  async function createGroup() {
    const name = $("createGroupName").value.trim();
    const shown = displayNick($("createNick").value);
    const user = wireNick(shown);
    if (!name) {
      $("createStatus").textContent = "Poné un nombre para el grupo.";
      return;
    }
    if (!user) {
      $("createStatus").textContent = "Poné tu nombre con letras o números.";
      return;
    }
    $("createStatus").textContent = "Creando el grupo…";
    const code = makeCode();
    const meta = {
      code,
      name,
      created: Date.now(),
      members: {},
    };
    meta.members[user] = { display: shown, joined: Date.now() };
    try {
      await kvSet("g-" + code, meta);
    } catch (err) {
      $("createStatus").textContent = "No se pudo crear el grupo. Revisá la conexión.";
      return;
    }
    room = meta;
    nick = user;
    displayName = shown;
    $("codeGroupName").textContent = name;
    $("codeBig").textContent = pretty(code);
    $("createStatus").textContent = "";
    show("screenCode");
  }

  async function joinGroup() {
    const code = lettersOnly($("joinCode").value);
    const shown = displayNick($("joinNick").value);
    const user = wireNick(shown);
    if (code.length !== 16) {
      $("joinStatus").textContent = "El código tiene que ser de 16 letras.";
      return;
    }
    if (!user) {
      $("joinStatus").textContent = "Poné tu nombre con letras o números.";
      return;
    }
    $("joinStatus").textContent = "Buscando el grupo…";
    const meta = await kvGet("g-" + code);
    if (!meta || meta.deleted || lettersOnly(meta.code) !== code) {
      $("joinStatus").textContent = "Ese código no pertenece a ningún grupo.";
      return;
    }
    if (!meta.members || typeof meta.members !== "object") meta.members = {};
    meta.members[user] = { display: shown, joined: Date.now() };
    try {
      await kvSet("g-" + code, meta);
    } catch (_err) {
      $("joinStatus").textContent = "No se pudo entrar. Revisá la conexión.";
      return;
    }
    $("joinStatus").textContent = "";
    openChat(meta, user, shown);
  }

  async function send() {
    const text = $("chatInput").value.trim();
    if (!text || !room) return;
    if (lang === "chn") {
      if (!dict) {
        $("chatStatus").textContent = "Todavía se está cargando Chunna.";
        return;
      }
      if (!chunnaOk(text)) {
        $("chatStatus").textContent = "En Chunna solo se pueden enviar palabras que ya existen.";
        return;
      }
    }
    const payload = (lang === "chn" ? "[chn]" : "[es]") + text;
    const url =
      API +
      "/r/" +
      encodeURIComponent("cht-" + room.code) +
      "/say/" +
      encodeURIComponent(nick) +
      "/" +
      encodeURIComponent(payload);
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        $("chatStatus").textContent = "No se pudo enviar.";
        return;
      }
      lastSend = { body: text, t: Date.now() };
      addBubble(nick, lang, text, true);
      $("chatInput").value = "";
      $("chatStatus").textContent = "";
    } catch (_err) {
      $("chatStatus").textContent = "Error de red al enviar.";
    }
  }

  async function copyCode() {
    const code = room && room.code;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      $("chatStatus").textContent = "Código copiado.";
    } catch (_err) {
      $("chatStatus").textContent = "Código: " + code;
    }
  }

  $("btnCreate").onclick = () => show("screenCreate");
  $("btnJoin").onclick = () => show("screenJoin");
  $("btnBackCreate").onclick = () => show("screenTitle");
  $("btnBackJoin").onclick = () => show("screenTitle");
  $("btnDoCreate").onclick = () => createGroup();
  $("btnDoJoin").onclick = () => joinGroup();
  $("btnCopy").onclick = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      $("codeGroupName").textContent = (room.name || "Grupo") + " · código copiado";
    } catch (_err) {
      $("codeGroupName").textContent = room.code;
    }
  };
  $("btnEnterFromCode").onclick = () => openChat(room, nick, displayName);
  $("btnLeave").onclick = () => {
    pollGen += 1;
    room = null;
    show("screenTitle");
  };
  $("btnCopyChat").onclick = () => copyCode();
  $("btnSend").onclick = () => send();
  $("btnLangEs").onclick = () => setLang("es");
  $("btnLangChn").onclick = () => {
    setLang("chn");
    loadDict().catch(() => {
      $("chatStatus").textContent = "No se pudo cargar el teclado Chunna.";
    });
  };
  $("chatInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  });

  loadDict().catch(() => {});
})();
