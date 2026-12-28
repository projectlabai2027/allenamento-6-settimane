/* ============================================================
   App allenamento 6 settimane â€” PWA vanilla JS (v6)
   Profili separati: Martina e Lorenzo, ognuno con il proprio piano
   ============================================================ */
(function () {
  "use strict";

  const VERSION = "10.3";
  const PROFILES = {
    martina: { name: "Martina", g: "f", diary: true, a: "#ff4d8d", b: "#ff8a5b" },
    lorenza: { name: "Lorenzo", g: "m", a: "#7c5cff", b: "#22b8ff" } /* id interno invariato per non perdere i dati */
  };
  const META = "wk6.meta", OPTS = "wk6.opts", CHOSEN = "wk6.chosen", HIDDEN_AT = "wk6.hiddenAt";
  const AWAY_MS = 10 * 60 * 1000;   // dopo 10 minuti in background si richiede di nuovo il profilo
  // il profilo va scelto a ogni apertura dell'app (la scelta vale solo per la sessione corrente)
  let chosen = false;
  try { chosen = sessionStorage.getItem(CHOSEN) === "1"; } catch (e) {}
  const setChosen = (v) => { chosen = v; try { if (v) sessionStorage.setItem(CHOSEN, "1"); else sessionStorage.removeItem(CHOSEN); } catch (e) {} };
  const $app = document.getElementById("app");
  const $rest = document.getElementById("rest");

  /* ---------- opzioni (voce motivazionale) ---------- */
  let opts = { voice: true };
  try { opts = Object.assign(opts, JSON.parse(localStorage.getItem(OPTS) || "{}")); } catch (e) {}
  const saveOpts = () => { try { localStorage.setItem(OPTS, JSON.stringify(opts)); } catch (e) {} };

  /* ---------- stato persistente (uno per profilo) ---------- */
  let profile = null;
  let state = null;
  try { const m = JSON.parse(localStorage.getItem(META) || "{}"); if (PROFILES[m.profile]) profile = m.profile; } catch (e) {}
  const PL = () => PLANS[profile] || PLANS.martina;
  const SESS = (s) => PL().sessions[s];
  function stateKey() { return "wk6.p." + profile; }
  function loadState() {
    const base = { logs: {}, lastKg: {}, week: 1, diary: [], health: { height: "", hT: 0, entries: [] } };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(stateKey()) || "{}")); } catch (e) { return base; }
  }
  function save(noPush) {
    try { if (profile) localStorage.setItem(stateKey(), JSON.stringify(state)); } catch (e) {}
    if (!noPush) schedulePush();
  }
  const touch = (L) => { L.t = Date.now(); };
  function H() { if (!state.health) state.health = { height: "", hT: 0, entries: [] }; return state.health; }

  /* ---------- sincronizzazione Firestore (REST) ---------- */
  const SYNC_KEY = "wk6.sync";
  let syncCode = "";
  try { syncCode = (JSON.parse(localStorage.getItem(SYNC_KEY) || "{}").code || ""); } catch (e) {}
  let syncStatus = "idle", pushTimer = null, pulling = false;
  const FBC = () => window.FB || {};
  const syncReady = () => !!(FBC().projectId && FBC().apiKey);
  const syncOn = () => syncReady() && syncCode && profile && state;
  function docUrl() {
    return "https://firestore.googleapis.com/v1/projects/" + FBC().projectId + "/databases/(default)/documents/sync/" +
      encodeURIComponent(syncCode + "-" + profile) + "?key=" + FBC().apiKey;
  }
  function setSyncStatus(s) {
    syncStatus = s;
    const el = document.getElementById("syncpill"); if (el) el.innerHTML = syncLabel();
  }
  function syncLabel() {
    if (!syncReady()) return "â˜ Sincronizzazione non configurata";
    if (!syncCode) return "â˜ Attiva la sincronizzazione";
    return { idle: "â˜ Sincronizzato", sync: "â˜ Sincronizzoâ€¦", ok: "â˜ Sincronizzato", err: "â˜ Offline Â· riprovo piÃ¹ tardi" }[syncStatus] || "â˜";
  }
  function schedulePush() {
    if (!syncOn()) return;
    clearTimeout(pushTimer); pushTimer = setTimeout(push, 1200);
  }
  async function push() {
    if (!syncOn()) return;
    try {
      setSyncStatus("sync");
      const body = { fields: { data: { stringValue: JSON.stringify(state) }, updated: { integerValue: String(Date.now()) } } };
      const r = await fetch(docUrl() + "&updateMask.fieldPaths=data&updateMask.fieldPaths=updated", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setSyncStatus(r.ok ? "ok" : "err");
    } catch (e) { setSyncStatus("err"); }
  }
  function mergeRemote(rem) {
    const ra = Math.max(state.resetAt || 0, rem.resetAt || 0);
    state.resetAt = ra;
    const out = {};
    const keys = new Set(Object.keys(state.logs).concat(Object.keys(rem.logs || {})));
    keys.forEach((k) => {
      const l = state.logs[k], r = (rem.logs || {})[k];
      const pick = !l ? r : !r ? l : ((r.t || 0) > (l.t || 0) ? r : l);
      if ((pick.t || 0) > ra || (!ra && pick)) out[k] = pick;
    });
    state.logs = out;
    state.lastKg = Object.assign({}, rem.lastKg || {}, state.lastKg || {});
    // salute fisica: altezza (la piÃ¹ recente vince) + misurazioni per id (la piÃ¹ recente vince; le cancellazioni restano come "tombstone")
    const hl = H(), hr = rem.health || {};
    if ((hr.hT || 0) > (hl.hT || 0)) { hl.height = hr.height; hl.hT = hr.hT; }
    const byId = {}; hl.entries.forEach((e) => { byId[e.id] = e; });
    (hr.entries || []).forEach((e) => { if (!byId[e.id] || (e.t || 0) > (byId[e.id].t || 0)) byId[e.id] = e; });
    hl.entries = Object.values(byId);
    // diario allenamenti: per id, vince la modifica piu' recente
    const dm = {}; D().forEach((e) => { dm[e.id] = e; });
    (rem.diary || []).forEach((e) => { if (!dm[e.id] || (e.t || 0) > (dm[e.id].t || 0)) dm[e.id] = e; });
    state.diary = Object.values(dm);
  }
  async function pull() {
    if (!syncOn() || pulling) return; pulling = true;
    try {
      setSyncStatus("sync");
      const r = await fetch(docUrl());
      if (r.status === 404) { await push(); pulling = false; return; }
      if (!r.ok) throw new Error("http " + r.status);
      const d = await r.json();
      const rem = JSON.parse((d.fields && d.fields.data && d.fields.data.stringValue) || "{}");
      const before = JSON.stringify(state.logs) + JSON.stringify(H()) + JSON.stringify(D());
      mergeRemote(rem); save(true);
      setSyncStatus("ok");
      if (before !== JSON.stringify(state.logs) + JSON.stringify(H()) + JSON.stringify(D())) { refreshView(); }
      if (JSON.stringify(rem.logs || {}) !== JSON.stringify(state.logs) || (rem.resetAt || 0) !== (state.resetAt || 0) || JSON.stringify(rem.health || {}) !== JSON.stringify(H()) || JSON.stringify(rem.diary || []) !== JSON.stringify(D())) await push();
    } catch (e) { setSyncStatus("err"); }
    pulling = false;
  }
  function refreshView() {
    if (document.querySelector("input:focus") || document.querySelector(".ex.open")) return;
    route(true);
  }
  function setSyncCode(c) {
    syncCode = c; try { localStorage.setItem(SYNC_KEY, JSON.stringify({ code: c })); } catch (e) {}
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { try { sessionStorage.setItem(HIDDEN_AT, String(Date.now())); } catch (e) {} return; }
    let away = 0; try { away = Date.now() - (+sessionStorage.getItem(HIDDEN_AT) || Date.now()); } catch (e) {}
    if (chosen && away > AWAY_MS) { setChosen(false); stopTimer(); route(); return; }
    pull();
  });
  window.addEventListener("online", pull);
  setInterval(() => { if (!document.hidden) pull(); }, 45000);

  function setProfile(p) {
    profile = p; state = p ? loadState() : null;
    try { localStorage.setItem(META, JSON.stringify({ profile: p })); } catch (e) {}
    applyTheme();
  }
  function applyTheme() {
    const P = PROFILES[profile] || PROFILES.martina, r = document.documentElement.style;
    r.setProperty("--c1", P.a); r.setProperty("--c2", P.b);
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = P.a;
    Rig.setWho(P.g);
  }
  if (profile) state = loadState();
  applyTheme();

  const key = (w, s, i) => "w" + w + s + i;
  const log = (w, s, i) => state.logs[key(w, s, i)] || (state.logs[key(w, s, i)] = { sets: [], done: false });

  /* ---------- helper ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const at = (v, w) => (Array.isArray(v) ? v[w - 1] : v);
  const IC = {
    back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    swap: '<svg class="i" viewBox="0 0 24 24"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>',
    play: '<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M8 5v14l11-7z"/></svg>',
    check: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    gear: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>',
    heart: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0112 6.6 5.4 5.4 0 0121.3 12C19 16.4 12 21 12 21z"/></svg>',
    cloud: '<svg class="i" viewBox="0 0 24 24"><path d="M7 18a4 4 0 01-.6-8A6 6 0 0118 10a4 4 0 01-1 8z"/></svg>',
    trash: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    book: '<svg class="i" viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13"/></svg>',
    run: '<svg class="i" viewBox="0 0 24 24"><circle cx="15" cy="4.5" r="2"/><path d="M7 21l3-6 3 2v4M10 15l2-5-4-1-2 3M12 10l3 1 3-2M13 17l2-4"/></svg>',
    note: '<svg class="i" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/></svg>',
    mic: '<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>'
  };

  /* ---------- animazioni (figura animata) ---------- */
  function clearAnims() { Rig.stopAll(); }
  function animEl(id, lite) {
    const wrap = h('<div class="mwrap"></div>');
    const box = h('<div class="anim"></div>');
    Rig.mount(box, id, { lite: !!lite });
    wrap.appendChild(box);
    const cr = Rig.credit(id), mus = Rig.muscles(id);
    wrap.appendChild(h('<div class="mmeta">' + (mus.length ? '<div class="mus"><b>Muscoli</b>' + mus.map((m) => "<i>" + esc(m) + "</i>").join("") + "</div>" : "") +
      (cr ? '<div class="vcred">' + cr + (Rig.needsNet(id) ? " Â· serve la connessione a internet" : "") + "</div>" : "") + "</div>"));
    return wrap;
  }
  function thumbHTML(id, n) { return `<span class="thumb">${Rig.thumb(id)}<b class="n">${n}</b></span>`; }

  /* ---------- voce motivazionale ---------- */
  const MOT = {
    greet: ["Oggi si lavora, {n}! Riscaldati bene, poi dai tutto quello che hai.", "Eccoci, {n}! Ogni ripetizione ti avvicina al tuo obiettivo.", "Pronto a spaccare tutto, {n}? Si parte!"],
    start: ["Si parte, {n}! Concentrati sul movimento.", "Respira e controlla ogni ripetizione.", "Dai {n}, ce la puoi fare!", "Questo Ã¨ il tuo momento, {n}. Spingi!", "Testa sul movimento, corpo forte. Via!"],
    hold: ["Tieni duro, {n}! Addome in tensione.", "Respira e resta stabile: ci sei!", "Sei piÃ¹ forte di quello che pensi!", "Non pensare al tempo, pensa alla forma."],
    holdcue: ["Respira, non trattenere il fiato.", "Spalle lontane dalle orecchie.", "Stringi i glutei, addome dentro.", "Ancora, ancora! Stai andando alla grande.", "Tieni la posizione, ce la fai!", "Ogni secondo ti rende piÃ¹ forte."],
    mob: ["Muoviti con calma, senti i muscoli che si scaldano.", "Respira profondamente e vai con fluiditÃ .", "PiÃ¹ ampio a ogni movimento, senza forzare."],
    half: ["MetÃ  strada: continua cosÃ¬!", "Stai andando benissimo, {n}.", "Sei giÃ  a metÃ ! Non fermarti adesso."],
    last: ["Ultimi secondi, non mollare!", "Ancora poco, dai che ci sei!", "Dai, dai, dai! Finisci forte!"],
    end: ["Ottimo lavoro, {n}!", "Fatto! Un passo avanti verso il tuo obiettivo.", "Bravissimo, {n}! Sei una macchina!"],
    rest: ["Recupera e respira profondamente.", "Scuoti le braccia e rilassa le spalle.", "Bevi un sorso d'acqua se ti serve.", "Respira: inspira dal naso, espira dalla bocca."],
    rest10: ["Dieci secondi: preparati alla prossima serie.", "Tra poco si riparte. Posizionati bene!"],
    restEnd: ["Si riparte, {n}! Concentrazione.", "Tocca a te! Fai vedere di cosa sei capace.", "Via! Questa serie Ã¨ tua."],
    set: ["Serie completata! Grande!", "Ottimo, {n}!", "CosÃ¬ si fa!", "Bel lavoro! Un'altra in archivio.", "Che forza, {n}! Continua cosÃ¬."],
    ex: ["Esercizio completato, grande {n}!", "Un altro esercizio in archivio. Sei inarrestabile!", "Perfetto! Questo era per il tuo obiettivo."],
    run: ["Si corre! Ritmo facile, devi riuscire a parlare.", "Passi corti, spalle rilassate, respira. Vai, {n}!", "Corri leggero: stai costruendo la tua base."],
    hard: ["PiÃ¹ veloce adesso! Ritmo sostenuto ma controllato.", "Spingi, {n}! Questo Ã¨ il tratto che ti fa crescere.", "Cadenza alta, respiro regolare: forza!"],
    easy: ["Rallenta: corri piano e recupera il fiato.", "Corsa leggera: lascia andare le spalle.", "Respira con calma, tra poco si riparte."],
    walk: ["Cammina e recupera il fiato.", "Ottimo, {n}! Cammina e respira profondamente.", "Cammina, bevi se ti serve: tra poco si riparte."],
    runHalf: ["MetÃ  tratto! Continua cosÃ¬.", "Stai andando benissimo, {n}.", "Sei giÃ  a metÃ : non mollare!"],
    done: ["Allenamento completato! Sei stato fantastico, {n}. Orgoglioso del tuo impegno!", "Missione compiuta, {n}! Oggi hai vinto contro la pigrizia."]
  };
  const pick = (k) => { const a = MOT[k]; return a[Math.floor(Math.random() * a.length)].replace("{n}", (PROFILES[profile] || PROFILES.martina).name); };
  let toastT = null;
  function say(text) {
    if (!opts.voice || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = "it-IT"; u.rate = 1.06; u.pitch = 1.12; u.volume = 1;
      const vs = speechSynthesis.getVoices().filter((x) => /^it/i.test(x.lang));
      const v = vs.find((x) => /google|premium|enhanced|natural/i.test(x.name)) || vs[0]; if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function toast(text, speak) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
    t.textContent = text; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3200);
    if (speak !== false) say(text);
  }
  if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); } catch (e) {} }

  /* ---------- timer ---------- */
  let timer = null, tick = null;
  function beep() {
    try {
      const A = window.AudioContext || window.webkitAudioContext; const c = new A();
      [0, 0.25, 0.5].forEach((d) => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.2; o.start(c.currentTime + d); o.stop(c.currentTime + d + 0.15); });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  function startTimer(secs, label, onEnd, kind) {
    kind = kind || "hold";
    $rest.classList.remove("on"); $rest.innerHTML = "";   // ricostruisce la barra con i pulsanti giusti per questo tipo di timer
    timer = { end: Date.now() + secs * 1000, total: secs, label, onEnd, kind, f: {} };
    const m = pick(kind === "rest" ? "rest" : kind === "mob" ? "mob" : "start");
    timer.msg = m; say(m);
    clearInterval(tick); tick = setInterval(renderTimer, 250); renderTimer();
  }
  function stopTimer() { timer = null; clearInterval(tick); $rest.classList.remove("on"); $rest.innerHTML = ""; }
  function setTimerMsg(m) { if (timer) { timer.msg = m; const el = $rest.querySelector("#rm"); if (el) el.textContent = m; } say(m); }
  function renderTimer() {
    if (!timer) return;
    const left = Math.ceil((timer.end - Date.now()) / 1000), t = timer;
    if (left <= 0) {
      const cb = t.onEnd, kind = t.kind; stopTimer(); beep();
      toast(pick(kind === "rest" ? "restEnd" : "end"));
      if (cb) cb(); return;
    }
    if (t.kind === "rest") { if (left <= 10 && t.total > 20 && !t.f.r10) { t.f.r10 = 1; setTimerMsg(pick("rest10")); } }
    else {
      const el = t.total - left;
      if (el > 0 && el % 10 === 0 && left > 6 && t.f.cue !== el) { t.f.cue = el; setTimerMsg(pick(t.kind === "mob" ? "mob" : "holdcue")); }
      if (left <= t.total / 2 && t.total >= 40 && !t.f.half) { t.f.half = 1; setTimerMsg(pick("half")); }
      if (left <= 5 && t.total >= 20 && !t.f.last) { t.f.last = 1; setTimerMsg(pick("last")); }
    }
    if (!$rest.classList.contains("on")) {
      $rest.classList.add("on");
      $rest.innerHTML = `<div class="rl"><b id="rl"></b><span id="rt"></span><em id="rm"></em></div>` +
        (t.kind === "rest"
          ? `<div class="rb"><button data-a="p15">+15s</button><button data-a="skip" class="pri">Salta</button></div>`
          : `<div class="rb"><button data-a="p15">+15s</button><button data-a="cancel" aria-label="Annulla timer">âœ•</button><button data-a="done" class="pri">âœ“ Fatto</button></div>`);
    }
    $rest.querySelector("#rl").textContent = t.label;
    $rest.querySelector("#rt").textContent = mmss(left);
    $rest.querySelector("#rm").textContent = t.msg || "";
  }
  $rest.addEventListener("click", (ev) => {
    const a = ev.target.dataset.a; if (!a || !timer) return;
    if (a === "p15") timer.end += 15000;
    else if (a === "done") { const cb = timer.onEnd; stopTimer(); toast(pick("end")); if (cb) cb(); }
    else stopTimer();   // "skip" (recupero) e "cancel" (annulla): non segnano nulla
  });

  /* ---------- progressi e stime ---------- */
  const itemCount = (s) => SESS(s).items.length;
  function doneCount(w, s) {
    let n = 0; SESS(s).items.forEach((_, i) => { if ((state.logs[key(w, s, i)] || {}).done) n++; }); return n;
  }
  function estMin(it, w) {
    if (it.kind === "mob") return it.secs / 60;
    if (it.kind === "warmup") return 3;
    if (it.kind === "cardio") return it.plan(w).segs.reduce((x, s) => x + s.s, 0) / 60;
    const n = at(it.sets, w), rest = at(it.rest, w) || 0;
    const work = it.kind === "time" ? at(it.secs, w) / 60 : 0.75;
    const side = it.side ? 1.6 : 1;
    return n * work * side + Math.max(0, n - 1) * rest / 60 + 0.5;
  }
  const PHASE = {
    warm: { n: "Riscaldamento", d: "Consigliato Â· puoi accorciarlo se hai poco tempo" },
    act: { n: "Attivazione", d: "Consigliato Â· prepara i muscoli del lavoro principale" },
    main: { n: "Allenamento principale", d: "Da completare" }
  };

  /* ---------- schermata: scelta profilo ---------- */
  function renderPicker() {
    clearAnims(); stopTimer();
    const cards = Object.keys(PROFILES).map((id) => {
      const P = PROFILES[id];
      let done = 0;
      try {
        const st = JSON.parse(localStorage.getItem("wk6.p." + id) || "{}");
        done = Object.values(st.logs || {}).filter((l) => l.done).length;
      } catch (e) {}
      return `<button class="who" data-p="${id}"><span class="av" style="--a:${P.a};--b:${P.b}">${P.name[0]}</span>
        <span><b>${P.name}</b><small>${done ? done + " esercizi completati" : "Nessun progresso ancora"}${id === profile ? " Â· ultimo accesso" : ""}</small></span><span class="go">â€º</span></button>`;
    }).join("");
    $app.innerHTML = `<div class="pick"><h1>Chi si allena?</h1><p>Ogni profilo ha il suo piano, i suoi progressi e i suoi carichi.</p>${cards}
      <div class="foot">Versione ${VERSION}</div></div>`;
    $app.querySelectorAll(".who").forEach((b) => b.onclick = () => { setChosen(true); setProfile(b.dataset.p); location.hash = "#/"; renderHome(); window.scrollTo(0, 0); pull(); });
  }

  /* ---------- schermata: home ---------- */
  function renderHome() {
    clearAnims(); stopTimer();
    const w = state.week, P = PROFILES[profile];
    let sessDone = 0;
    const ORD = PL().order || ["A", "B"];
    for (let k = 1; k <= 6; k++) ORD.forEach((s) => { sessDone += doneCount(k, s); });
    const all = 6 * ORD.reduce((x, s) => x + itemCount(s), 0), pct = Math.round((sessDone / all) * 100);
    const C = 2 * Math.PI * 34, off = C * (1 - pct / 100);
    const weeks = [1, 2, 3, 4, 5, 6].map((k) => {
      const dots = ORD.map((s) => '<i class="' + (doneCount(k, s) === itemCount(s) ? "on" : "") + '"></i>').join("");
      return `<button class="wk ${k === w ? "sel" : ""}" data-w="${k}"><small>Sett.</small><b>${k}</b><span class="dots">${dots}</span></button>`;
    }).join("");
    const card = (s) => {
      const d = doneCount(w, s), n = itemCount(s), p = Math.round((d / n) * 100);
      const mins = Math.round(SESS(s).items.reduce((a, it) => a + estMin(it, w), 0) / 5) * 5;
      return `<a class="card sess" href="#/w/${w}/${s}"><div class="badge">${s}</div>
        <div class="grow"><h3>${SESS(s).title}</h3><p>${SESS(s).sub} Â· ${SESS(s).items[0].kind === "cardio" ? "guidato a voce" : n + " esercizi"} Â· ~${mins} min</p>
        <div class="pg-bar"><span style="width:${p}%"></span></div></div>
        <div class="cnt ${d === n ? "full" : ""}">${d === n ? "âœ“" : d + "/" + n}</div></a>`;
    };
    const hh = latestHealth();
    $app.innerHTML = `
      <section class="hero"><span class="deco"></span><div class="row" style="position:relative;z-index:2"><small>${P.g === "m" ? "Bentornato" : "Bentornata"}</small>
        <div class="menuwrap"><button class="gear" id="gear" aria-label="Impostazioni" aria-expanded="false">${IC.gear}</button>
        <div class="menu" id="menu" hidden>
          <a href="#/guida">${IC.book} Guida all'allenamento</a>
          ${P.diary ? `<a href="#/diario">${IC.note} Diario allenamenti</a>` : ""}
          <a href="#/salute">${IC.heart} Salute fisica</a>
          <a href="#/sync">${IC.cloud} Sincronizzazione</a>
          <button id="voice">${IC.mic} Voce motivazionale: <b id="voicest">${opts.voice ? "attiva" : "spenta"}</b></button>
          <a href="#/profili">${IC.swap} Cambia profilo</a>
          <hr><button id="reset" class="danger">${IC.trash} Azzera progressi allenamenti</button>
        </div></div></div>
        <div class="row" style="margin-top:2px"><div><h1>Ciao ${P.name}</h1>
        <p>Piano di 6 settimane Â· ${ORD.length} allenamenti a settimana</p></div>
        <div class="ring"><svg viewBox="0 0 80 80"><circle class="tr" cx="40" cy="40" r="34"/><circle class="pg" cx="40" cy="40" r="34" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg><b>${pct}%</b></div></div>
        <div style="margin-top:12px;font-size:13px;opacity:.9">${sessDone} ${sessDone === 1 ? "esercizio completato" : "esercizi completati"} su ${all} Â· ${PL().equip}</div></section>
      <a class="syncpill" id="syncpill" href="#/sync">${syncLabel()}</a>
      <div class="sec">Settimana</div>
      <div class="weeks">${weeks}</div>
      <div class="tip"><b>Settimana ${w}</b><p>${PL().weekNotes[w]}</p>${PL().cardioNote ? `<p style="margin-top:6px"><b>Cardio:</b> ${PL().cardioNote(w)}</p>` : ""}</div>
      <div class="sec">Allenamenti</div>
      ${ORD.map(card).join("")}
      ${P.diary ? `<div class="sec">Diario</div>
      <a class="card health-card" href="#/diario"><div class="hico">${IC.note}</div>
        <div class="grow"><b>Diario allenamenti</b><p class="muted" style="margin:2px 0 0">${dLive().length ? dLive().length + (dLive().length === 1 ? " allenamento registrato" : " allenamenti registrati") + " Â· aggiungi durata, battito e calorie" : "Registra durata, battito e calorie di ogni seduta"}</p></div><div class="cnt">â€º</div></a>` : ""}
      <div class="sec">Salute fisica</div>
      <a class="card health-card" href="#/salute"><div class="hico">${IC.heart}</div>
        <div class="grow">${hh}</div><div class="cnt">â€º</div></a>
      <a class="card health-card" href="#/guida"><div class="hico">${IC.book}</div>
        <div class="grow"><b>Guida all'allenamento</b><p class="muted" style="margin:2px 0 0">Come funziona il piano, cosa Ã¨ facoltativo, come progredire.</p></div><div class="cnt">â€º</div></a>
      <div class="foot">Versione ${VERSION}</div>`;
    $app.querySelector(".weeks").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; state.week = +b.dataset.w; save(); renderHome();
    });
    const gear = $app.querySelector("#gear"), menu = $app.querySelector("#menu");
    gear.onclick = (ev) => { ev.stopPropagation(); menu.hidden = !menu.hidden; gear.setAttribute("aria-expanded", String(!menu.hidden)); };
    $app.querySelector("#voice").onclick = (ev) => {
      ev.stopPropagation(); opts.voice = !opts.voice; saveOpts();
      $app.querySelector("#voicest").textContent = opts.voice ? "attiva" : "spenta";
      if (opts.voice) say("Voce motivazionale attiva. Si parte, " + P.name + "!"); else if ("speechSynthesis" in window) speechSynthesis.cancel();
    };
    $app.querySelector("#reset").onclick = () => {
      menu.hidden = true;
      if (!confirm("Azzerare TUTTI i progressi degli allenamenti di " + P.name + "? I dati di salute fisica non vengono toccati.")) return;
      const t = prompt("Per confermare scrivi AZZERA (in maiuscolo):");
      if (t !== "AZZERA") { alert("Operazione annullata: non Ã¨ stato cancellato nulla."); return; }
      state.logs = {}; state.lastKg = {}; state.week = 1; state.resetAt = Date.now(); save(); renderHome();
    };
  }
  document.addEventListener("click", (e) => {
    const m = document.getElementById("menu"); if (!m || m.hidden) return;
    if (!e.target.closest("#menu")) { m.hidden = true; const g = document.getElementById("gear"); if (g) g.setAttribute("aria-expanded", "false"); }
  });

  /* ---------- diario allenamenti (dati reali di ogni seduta) ---------- */
  const D = () => (state.diary || (state.diary = []));
  const dLive = () => D().filter((e) => !e.del).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.t || 0) - (a.t || 0)));
  const mondayOf = (ds) => { const d = new Date(ds + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const KIND_LBL = (k, w) => { const s = k !== "X" && SESS(k) ? SESS(k).title : "Altro allenamento"; return s + (k !== "X" && w ? " Â· Sett. " + w : ""); };
  const pace = (min, km) => { if (!(min > 0 && km > 0)) return ""; const p = min / km, m = Math.floor(p), s = Math.round((p - m) * 60); return m + "'" + String(s === 60 ? 0 : s).padStart(2, "0") + "\"/km"; };

  function renderDiary(pw, ps) {
    clearAnims(); stopTimer(); stopCoach(); stopRun();
    const P = PROFILES[profile], ORD = PL().order || ["A", "B"];
    const all = dLive(), wk = mondayOf(todayStr());
    const thisWeek = all.filter((e) => mondayOf(e.date) === wk);
    const sum = (arr, k) => arr.reduce((a, e) => a + (num(e[k]) || 0), 0);
    const hrs = thisWeek.map((e) => num(e.hr)).filter((x) => x);
    const avgHr = hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : null;
    const tile = (l, v, u) => `<div class="tile"><small>${l}</small><b>${v == null || v === 0 ? "â€”" : fmt(v) + (u ? " " + u : "")}</b></div>`;
    // prefill dal collegamento "aggiungi i dati di questo allenamento"
    const pk = ps && ORD.includes(ps) ? ps : "", pwk = pw || state.week;
    let preKm = "", preMin = "";
    if (pk) { const lg = state.logs[key(pwk, pk, 0)]; if (lg && lg.km) preKm = lg.km; const it = SESS(pk).items[0]; if (it && it.kind === "cardio") preMin = String(Math.round(it.plan(pwk).segs.reduce((x, s) => x + s.s, 0) / 60)); }
    const opts2 = ORD.map((s) => `<option value="${s}"${s === pk ? " selected" : ""}>${esc(SESS(s).title)}</option>`).join("") + `<option value="X"${!pk ? " selected" : ""}>Altro allenamento</option>`;
    const wopts = [1, 2, 3, 4, 5, 6].map((k) => `<option value="${k}"${k === pwk ? " selected" : ""}>Settimana ${k}</option>`).join("");
    // minuti per settimana del piano
    const byW = [1, 2, 3, 4, 5, 6].map((k) => sum(all.filter((e) => +e.w === k), "min"));
    const mx = Math.max(...byW, 1);
    const bars = byW.some((v) => v > 0) ? `<div class="card pad"><div class="lbl">Minuti di allenamento per settimana del piano</div><div class="bars">${byW.map((v, i) => `<div class="bar"><span style="height:${Math.round((v / mx) * 100)}%"></span><b>${v || ""}</b><small>S${i + 1}</small></div>`).join("")}</div></div>` : "";
    const hist = all.map((e) => {
      const day = new Date(e.date + "T12:00:00").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
      const chips = [e.min ? fmt(num(e.min)) + " min" : "", e.km ? fmt(num(e.km)) + " km" : "", (e.km && e.min) ? pace(num(e.min), num(e.km)) : "", e.hr ? "â™¥ " + fmt(num(e.hr)) + " bpm" : "", e.hrmax ? "max " + fmt(num(e.hrmax)) : "", e.kcal ? fmt(num(e.kcal)) + " kcal" : "", e.rpe ? "sforzo " + e.rpe + "/10" : ""].filter(Boolean).map((c) => `<i>${esc(c)}</i>`).join("");
      return `<div class="card hrow dia"><div class="grow"><b>${esc(KIND_LBL(e.k, e.w))}</b><p>${day}</p><div class="chips" style="margin-top:6px">${chips}</div>${e.note ? `<p class="dnote">${esc(e.note)}</p>` : ""}</div><button class="x" data-del="${e.id}" aria-label="Elimina">âœ•</button></div>`;
    }).join("");
    $app.innerHTML = `<header class="bar-top"><a class="back" href="#/">${IC.back} Piano</a><h1>Diario allenamenti</h1><p>${P.name} Â· i dati reali di ogni seduta</p></header>
      <div class="tiles">${tile("Sedute questa settimana", thisWeek.length, "")}${tile("Minuti", sum(thisWeek, "min"), "min")}${tile("Chilometri", sum(thisWeek, "km"), "km")}${tile("Battito medio", avgHr, "bpm")}</div>
      ${bars}
      <div class="card pad"><div class="lbl">Aggiungi un allenamento</div>
        <div class="grid2"><div class="fld2 full"><input id="dd" type="date" value="${todayStr()}" max="${todayStr()}"></div><div class="fld2 full"><select id="dk" class="sel2">${opts2}</select></div></div>
        <div class="fld2 full"><select id="dw" class="sel2">${wopts}</select></div>
        <div class="grid2">
          <div class="fld2"><input data-f="min" inputmode="decimal" placeholder="Durata" value="${esc(preMin)}"><span>min</span></div>
          <div class="fld2"><input data-f="km" inputmode="decimal" placeholder="Distanza" value="${esc(preKm)}"><span>km</span></div>
          <div class="fld2"><input data-f="hr" inputmode="numeric" placeholder="Battito medio"><span>bpm</span></div>
          <div class="fld2"><input data-f="hrmax" inputmode="numeric" placeholder="Battito max"><span>bpm</span></div>
          <div class="fld2"><input data-f="kcal" inputmode="numeric" placeholder="Calorie"><span>kcal</span></div>
          <div class="fld2"><select data-f="rpe" class="sel2"><option value="">Sforzo (1â€“10)</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option>${n}</option>`).join("")}</select></div>
        </div>
        <div class="fld2 full"><textarea data-f="note" class="ta" rows="2" placeholder="Note (come ti sei sentita, dolori, sensazioniâ€¦)"></textarea></div>
        <p class="muted">Leggi i dati dall'app Fitness o Salute sul tuo iPhone / Apple Watch e riportali qui.</p>
        <p id="dmsg" class="muted"></p>
        <button class="btn" id="dsave">Salva allenamento</button></div>
      <div class="sec">Storico</div>
      <div id="dhist">${hist || '<p class="muted" style="margin:4px 6px">Nessun allenamento registrato ancora.</p>'}</div>
      <div class="foot">Il diario si sincronizza tra i tuoi dispositivi come i progressi.</div>`;
    $app.querySelector("#dsave").onclick = () => {
      const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), date: $app.querySelector("#dd").value || todayStr(), k: $app.querySelector("#dk").value, w: +$app.querySelector("#dw").value };
      let any = false;
      $app.querySelectorAll("[data-f]").forEach((i) => {
        const f = i.dataset.f, v = i.value.trim();
        if (!v) return;
        if (f === "note") { e.note = v; any = true; } else if (f === "rpe") { e.rpe = v; any = true; } else { const n = num(v); if (n != null) { e[f] = n; any = true; } }
      });
      if (!any) { $app.querySelector("#dmsg").textContent = "Inserisci almeno un dato (per esempio la durata)."; return; }
      D().push(e); save(); toast("Allenamento salvato nel diario!", false); renderDiary();
    };
    $app.querySelector("#dhist").onclick = (ev) => {
      const b = ev.target.closest("[data-del]"); if (!b) return;
      if (!confirm("Eliminare questo allenamento dal diario?")) return;
      const e = D().find((x) => x.id === b.dataset.del); if (e) { e.del = true; e.t = Date.now(); save(); renderDiary(); }
    };
  }

  /* ---------- guida ---------- */
  function renderGuide() {
    clearAnims(); stopTimer();
    const P = PROFILES[profile];
    const secs = (GUIDE_BY[profile] || []).concat(GUIDE_COMMON);
    $app.innerHTML = `<header class="bar-top"><a class="back" href="#/">${IC.back} Piano</a><h1>Guida all'allenamento</h1><p>${P.name} Â· ${PL().equip}</p></header>` +
      secs.map((s) => `<section class="card pad guide"><h3>${esc(s.t)}</h3>${s.p.map((x) => `<p>${md(x)}</p>`).join("")}</section>`).join("") +
      `<div class="foot">Versione ${VERSION}</div>`;
  }

  /* ---------- salute fisica ---------- */
  const HFIELDS = [["peso", "Peso", "kg"], ["vita", "Vita", "cm"], ["fianchi", "Fianchi", "cm"], ["petto", "Torace", "cm"], ["braccio", "Braccio", "cm"], ["coscia", "Coscia", "cm"], ["grasso", "Massa grassa", "%"]];
  const num = (v) => { const n = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(n) ? n : null; };
  const fmt = (n) => (Math.round(n * 10) / 10).toString().replace(".", ",");
  const live = () => H().entries.filter((e) => !e.del).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.t || 0) - (b.t || 0)));
  const withKey = (k) => live().filter((e) => num(e[k]) != null);
  const lastVal = (k) => { const l = withKey(k); return l.length ? num(l[l.length - 1][k]) : null; };
  const bmi = () => { const hm = num(H().height) / 100, p = lastVal("peso"); return hm > 0.5 && p ? p / (hm * hm) : null; };

  function latestHealth() {
    const p = lastVal("peso"), b = bmi(), n = live().length;
    if (p == null && !num(H().height)) return `<b>Aggiungi altezza e peso</b><p class="muted" style="margin:2px 0 0">Tieni traccia di peso e misure nel tempo.</p>`;
    const title = p != null ? fmt(p) + " kg" : "Altezza " + fmt(num(H().height)) + " cm";
    return `<b>${title}</b><p class="muted" style="margin:2px 0 0">${b ? "BMI " + fmt(b) + " Â· " : ""}${n} ${n === 1 ? "misurazione" : "misurazioni"}</p>`;
  }

  function chartSVG(key, unit) {
    const pts = withKey(key).map((e) => num(e[key]));
    if (pts.length < 2) return "";
    const W = 320, Hh = 120, pad = 22, mn = Math.min(...pts), mx = Math.max(...pts), rg = mx - mn || 1;
    const xy = pts.map((v, i) => [pad + (i * (W - 2 * pad)) / (pts.length - 1), Hh - pad - ((v - mn) / rg) * (Hh - 2 * pad)]);
    const dots = xy.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--c1)"/>`).join("");
    return `<svg viewBox="0 0 ${W} ${Hh}" class="chart"><polyline fill="none" stroke="var(--c1)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${xy.map((p) => p.join(",")).join(" ")}"/>${dots}
      <text x="${pad}" y="12" class="ct">${fmt(mx)} ${unit}</text><text x="${pad}" y="${Hh - 4}" class="ct">${fmt(mn)} ${unit}</text></svg>`;
  }

  function renderHealth() {
    clearAnims(); stopTimer();
    const P = PROFILES[profile], hl = H(), today = new Date().toISOString().slice(0, 10);
    const delta = (k) => {
      const l = withKey(k); if (l.length < 2) return "";
      const d = num(l[l.length - 1][k]) - num(l[0][k]);
      return `<small class="${d <= 0 ? "dn" : "up"}">${d > 0 ? "+" : ""}${fmt(d)} dall'inizio</small>`;
    };
    const tile = (lbl, v, u, k) => `<div class="tile"><small>${lbl}</small><b>${v == null ? "â€”" : fmt(v) + (u ? " " + u : "")}</b>${k ? delta(k) : ""}</div>`;
    const chart = chartSVG("peso", "kg");
    const hist = live().slice().reverse().map((e) => {
      const day = new Date(e.date + "T12:00:00").toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });
      const vals = HFIELDS.filter((f) => num(e[f[0]]) != null).map((f) => f[1] + " " + fmt(num(e[f[0]])) + " " + f[2]).join(" Â· ");
      return `<div class="card hrow"><div class="grow"><b>${day}</b><p>${vals}</p></div><button class="x" data-del="${e.id}" aria-label="Elimina misurazione">âœ•</button></div>`;
    }).join("");
    $app.innerHTML = `<header class="bar-top"><a class="back" href="#/">${IC.back} Piano</a><h1>Salute fisica</h1><p>${P.name}</p></header>
      <div class="tiles">${tile("Peso", lastVal("peso"), "kg", "peso")}${tile("BMI", bmi(), "", null)}${tile("Vita", lastVal("vita"), "cm", "vita")}${tile("Altezza", num(hl.height), "cm", null)}</div>
      ${chart ? `<div class="card pad"><div class="lbl">Andamento del peso</div>${chart}</div>` : ""}
      <div class="card pad"><div class="lbl">Altezza</div>
        <div class="fld2"><input id="hgt" inputmode="decimal" placeholder="es. 170" value="${esc(hl.height)}"><span>cm</span></div></div>
      <div class="card pad"><div class="lbl">Nuova misurazione</div>
        <div class="fld2 full"><input id="mdate" type="date" value="${today}" max="${today}"></div>
        <div class="grid2">${HFIELDS.map((f) => `<div class="fld2"><input data-k="${f[0]}" inputmode="decimal" placeholder="${f[1]}"><span>${f[2]}</span></div>`).join("")}</div>
        <p id="hmsg" class="muted"></p>
        <button class="btn" id="hsave">Salva misurazione</button></div>
      <div class="sec">Storico</div>
      <div id="hist">${hist || '<p class="muted" style="margin:4px 6px">Nessuna misurazione ancora.</p>'}</div>
      <div class="foot">I dati di salute restano privati e si sincronizzano come i progressi.</div>`;
    $app.querySelector("#hgt").onchange = (ev) => { hl.height = ev.target.value.replace(",", "."); hl.hT = Date.now(); save(); renderHealth(); };
    $app.querySelector("#hsave").onclick = () => {
      const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: $app.querySelector("#mdate").value || today, t: Date.now() };
      let any = false;
      $app.querySelectorAll("[data-k]").forEach((i) => { const n = num(i.value); if (n != null) { e[i.dataset.k] = n; any = true; } });
      if (!any) { $app.querySelector("#hmsg").textContent = "Inserisci almeno un valore."; return; }
      hl.entries.push(e); save(); renderHealth();
    };
    $app.querySelector("#hist").onclick = (ev) => {
      const b = ev.target.closest("[data-del]"); if (!b) return;
      if (!confirm("Eliminare questa misurazione?")) return;
      const e = hl.entries.find((x) => x.id === b.dataset.del); if (e) { e.del = true; e.t = Date.now(); save(); renderHealth(); }
    };
  }

  /* ---------- schermata: allenamento ---------- */
  const greeted = new Set();
  function renderWorkout(w, s) {
    clearAnims(); stopTimer(); stopCoach(); stopRun();
    if (!greeted.has(profile + w + s)) { greeted.add(profile + w + s); toast(pick("greet")); }
    const S = SESS(s);
    $app.innerHTML = `
      <header class="bar-top"><a class="back" href="#/">${IC.back} Piano</a>
        <h1>${S.title} Â· Sett. ${w}</h1><p>${PROFILES[profile].name} Â· ${S.sub}</p>${PROFILES[profile].diary ? `<a class="dlink" href="#/diario/${w}/${s}">${IC.note} Aggiungi i dati di questo allenamento</a>` : ""}
        <div class="pg-bar"><span id="gp"></span></div></header>
      <div id="list"></div>`;
    const list = $app.querySelector("#list");
    let ph = null;
    S.items.forEach((it, i) => {
      if (it.ph !== ph) {
        ph = it.ph;
        const mins = Math.round(S.items.filter((x) => x.ph === ph).reduce((a, x) => a + estMin(x, w), 0));
        list.appendChild(h(`<div class="phase ${ph}"><b>${PHASE[ph].n}</b><span>~${mins} min</span><em>${PHASE[ph].d}</em></div>`));
      }
      list.appendChild(itemCard(w, s, i, it));
    });
    updateProgress(w, s, true);
  }
  function updateProgress(w, s, silent) {
    const d = doneCount(w, s), n = itemCount(s);
    const g = $app.querySelector("#gp"); if (g) g.style.width = (d / n) * 100 + "%";
    if (!silent && d === n) celebrate();
  }
  function celebrate() {
    const m = pick("done");
    const o = h(`<div class="cele"><div class="cc"><div class="em">ðŸ†</div><h2>Allenamento completato!</h2><p>${esc(m)}</p><button class="btn" id="cok">Chiudi</button></div></div>`);
    document.body.appendChild(o);
    o.querySelector("#cok").onclick = () => o.remove();
    say(m);
  }

  function itemCard(w, s, i, it) {
    const L = log(w, s, i);
    const name = it.kind === "mob" || it.kind === "warmup" || it.kind === "cardio" ? it.label : EX[it.ex].name;
    const alt = it.ex ? EX[it.ex].alt : (it.alt || "");
    const thumbId = it.kind === "mob" ? it.list[0] : it.kind === "warmup" ? it.target : it.ex;
    let chips = "";
    if (it.kind === "cardio") { const cp = it.plan(w); chips = "<i>" + Math.round(cp.segs.reduce((x, s) => x + s.s, 0) / 60) + " min</i><i>guidato a voce</i>"; }
    else if (it.kind === "mob") chips = `<i>${mmss(it.secs)} min</i><i>${it.list.length} esercizi</i>`;
    else if (it.kind === "warmup") chips = `<i>1â€“2 serie leggere</i>`;
    else if (it.kind === "time") chips = `<i>${at(it.sets, w)} Ã— ${at(it.secs, w)} sec</i>`;
    else chips = `<i>${at(it.sets, w)} Ã— ${at(it.reps, w)}${it.side ? " per lato" : ""}</i>`;
    if (it.tempo) chips += `<i>tempo ${at(it.tempo, w)}</i>`;
    if (at(it.rest, w)) chips += `<i>rec ${mmss(at(it.rest, w))}</i>`;
    if (it.assumed) chips += `<i class="warn">da verificare</i>`;
    if (L.skipped) chips += `<i class="warn">saltato</i>`;

    const card = h(`<article class="card ex ${L.done ? "done" : ""}">
      <button class="head" aria-expanded="false">
        ${it.kind === "cardio" ? `<span class="thumb cardio">${IC.run}<b class="n">${i + 1}</b></span>` : thumbHTML(thumbId, i + 1)}
        <span class="grow"><span class="t">${esc(name)}</span>${alt ? `<em>${esc(alt)}</em>` : ""}<span class="chips">${chips}</span></span>
        <span class="tick">${IC.check}</span>
      </button>
      <div class="body" hidden></div></article>`);
    const body = card.querySelector(".body"), head = card.querySelector(".head");
    let built = false;
    head.onclick = () => {
      const open = body.hidden; body.hidden = !open; head.setAttribute("aria-expanded", open);
      card.classList.toggle("open", open);
      if (open && !built) { build(); built = true; }
    };
    function setDone(v, skipped) {
      L.done = v; L.skipped = v ? !!skipped : false; touch(L); save(); card.classList.toggle("done", v);
      const sk = card.querySelector(".chips i.sk"); if (sk) sk.remove();
      if (v && skipped) card.querySelector(".chips").insertAdjacentHTML("beforeend", `<i class="warn sk">saltato</i>`);
      updateProgress(w, s);
      if (v && !skipped && it.ph === "main") toast(pick("ex"));
    }
    function build() { if (it.kind === "mob") buildMob(); else if (it.kind === "warmup") buildWarmup(); else if (it.kind === "cardio") buildCardio(); else buildReps(); }
    function buildCardio() {
      const cp = it.plan(w), mins = Math.round(cp.segs.reduce((x, s) => x + s.s, 0) / 60);
      body.appendChild(h('<div class="cardiosum"><b>Oggi: ' + mins + " minuti</b><p>" + esc(cp.sum) + "</p></div>"));
      if (it.note) body.appendChild(h('<p class="muted">' + esc(it.note) + "</p>"));
      const rows = cp.segs.map((sg) => '<li class="' + sg.t + '"><b>' + esc(sg.l) + "</b><span>" + fm(sg.s) + "</span></li>").join("");
      body.appendChild(h('<ol class="segs">' + rows + "</ol>"));
      const go = h('<button class="btn coachbtn">' + IC.play + " Avvia l'allenamento guidato</button>");
      go.onclick = () => cardioRun({ name: name, segs: cp.segs, onDone: () => { if (!L.done) { setDone(true, false); const b = body.querySelector(".acts .btn"); if (b) { b.innerHTML = "Segna come da fare"; b.classList.add("ghost"); } } } });
      body.appendChild(go);
      body.appendChild(h('<div class="lbl">Distanza percorsa (facoltativa)</div>'));
      const kmw = h('<div class="fld2"><input inputmode="decimal" placeholder="es. 3,5" value="' + esc(L.km || "") + '"><span>km</span></div>');
      kmw.querySelector("input").oninput = (ev) => { L.km = ev.target.value; touch(L); save(); };
      body.appendChild(kmw);
      body.appendChild(actions());
    }

    function actions() {
      const wrap = h(`<div class="acts"></div>`);
      const b = h(`<button class="btn ${L.done ? "ghost" : ""}">${L.done ? "Segna come da fare" : IC.check + " Segna come fatto"}</button>`);
      b.onclick = () => { setDone(!L.done, false); b.innerHTML = L.done ? "Segna come da fare" : IC.check + " Segna come fatto"; b.classList.toggle("ghost", L.done); };
      wrap.appendChild(b);
      if (it.ph !== "main") {
        const k = h(`<button class="btn ghost">Salta questo esercizio</button>`);
        k.onclick = () => { setDone(true, true); b.innerHTML = "Segna come da fare"; b.classList.add("ghost"); };
        wrap.appendChild(k);
      }
      return wrap;
    }
    function buildMob() {
      if (it.note) body.appendChild(h(`<p class="muted">${esc(it.note)}</p>`));
      const tb = h(`<button class="btn">${IC.play} Avvia timer ${mmss(it.secs)}</button>`);
      tb.onclick = () => startTimer(it.secs, it.label, () => {
        if (!L.done) { setDone(true, false); const b = body.querySelector(".acts .btn"); if (b) { b.innerHTML = "Segna come da fare"; b.classList.add("ghost"); } }
      }, "mob");
      body.appendChild(tb);
      it.list.forEach((id, k) => {
        const e = EX[id];
        const sub = h(`<div class="sub"><h4>${k + 1}. ${esc(e.name)} <em>${esc(e.alt)}</em></h4>
          <div class="media" style="margin-top:10px"></div><p>${esc(e.how)}</p>
          <ul class="tips">${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${e.err ? `<p class="err">âš  <b>Errore comune:</b> ${esc(e.err)}</p>` : ""}
          <span class="chip">â± ${e.secs} secondi</span></div>`);
        sub.querySelector(".media").appendChild(animEl(id, true));
        body.appendChild(sub);
      });
      body.appendChild(actions());
    }
    function buildWarmup() {
      body.appendChild(h(`<p class="muted">${esc(it.note)}</p>`));
      const e = EX[it.target];
      body.appendChild(h(`<div class="lbl">Esercizio di riferimento Â· ${esc(e.name)}</div>`));
      const m = h(`<div class="media"></div>`); m.appendChild(animEl(it.target)); body.appendChild(m);
      body.appendChild(actions());
    }
    function buildReps() {
      const e = EX[it.ex];
      const m = h(`<div class="media"></div>`); m.appendChild(animEl(it.ex)); body.appendChild(m);
      body.appendChild(h(`<div class="lbl">Come si esegue</div>`));
      body.appendChild(h(`<p class="how">${esc(e.how)}</p>`));
      body.appendChild(h(`<ul class="tips">${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`));
      if (e.err) body.appendChild(h(`<p class="err">âš  <b>Errore comune:</b> ${esc(e.err)}</p>`));
      if (it.tempo) body.appendChild(h(`<p class="muted"><b>Tempo ${at(it.tempo, w)}:</b> ${esc(tempoText(at(it.tempo, w)))}</p>`));
      if (it.note) body.appendChild(h(`<p class="muted"><b>Nota:</b> ${esc(it.note)}</p>`));
      if (it.assumed) body.appendChild(h(`<p class="muted">Nel video questo esercizio non era visibile: Ã¨ un'ipotesi.</p>`));
      const n = at(it.sets, w), isT = it.kind === "time", rest = at(it.rest, w);
      const rowsData = [];
      if (!isT) {
        const cb = h('<button class="btn coachbtn">ðŸŽ§ Fai la prossima serie con il coach</button>');
        cb.onclick = () => {
          const k = rowsData.findIndex((x) => !x.S_.done);
          if (k < 0) { toast("Hai giÃ  completato tutte le serie, grande!"); return; }
          coachSet({ name: e.name, reps: at(it.reps, w), tempo: it.tempo ? at(it.tempo, w) : null, set: k + 1, of: n, side: it.side, onDone: () => { if (!rowsData[k].S_.done) rowsData[k].chk.click(); } });
        };
        body.appendChild(cb);
      }
      body.appendChild(h(`<div class="lbl">Serie${it.side ? " (ripetizioni per lato)" : ""}</div>`));
      const tbl = h(`<div class="sets"></div>`);
      for (let k = 0; k < n; k++) {
        const S_ = L.sets[k] || (L.sets[k] = { kg: "", reps: "", done: false });
        const target = isT ? at(it.secs, w) + "s" : at(it.reps, w);
        const kgPh = state.lastKg[it.ex] || "kg";
        const showKg = !it.bw && !isT;
        const row = h(`<div class="sr ${isT ? "t" : ""} ${showKg ? "" : "nokg"}"><span class="sn">${k + 1}</span>
          ${showKg ? `<div class="fld"><small>Kg</small><input inputmode="decimal" class="kg" placeholder="${esc(kgPh)}" value="${esc(S_.kg)}" aria-label="Kg serie ${k + 1}"></div>` : ""}
          ${isT ? `<div class="fld"><small>Tempo</small><input disabled value="${target}"></div><button class="go" aria-label="Avvia timer">${IC.play}</button>`
                : `<div class="fld"><small>Rip. (${target})</small><input inputmode="numeric" class="rp" placeholder="${target}" value="${esc(S_.reps)}" aria-label="Ripetizioni serie ${k + 1}"></div>`}
          <button class="chk ${S_.done ? "on" : ""}" aria-label="Serie ${k + 1} completata">${IC.check}</button></div>`);
        const kg = row.querySelector(".kg"), rp = row.querySelector(".rp"), chk = row.querySelector(".chk"), go = row.querySelector(".go");
        if (kg) kg.oninput = () => { S_.kg = kg.value; touch(L); save(); };
        if (rp) rp.oninput = () => { S_.reps = rp.value; touch(L); save(); };
        if (go) go.onclick = () => startTimer(at(it.secs, w), e.name, () => { S_.done = true; chk.classList.add("on"); touch(L); afterCheck(); restAfter(k); }, "hold");
        chk.onclick = () => {
          S_.done = !S_.done; touch(L); chk.classList.toggle("on", S_.done);
          if (S_.done) {
            if (S_.kg) state.lastKg[it.ex] = S_.kg;
            if (rp && !S_.reps) { S_.reps = String(at(it.reps, w)); rp.value = S_.reps; }
            if (rest && k < n - 1) startTimer(rest, "Recupero", null, "rest");
            else if (k < n - 1) toast(pick("set"));
          }
          afterCheck();
          if (S_.done && k === n - 1) restAfter(k);
        };
        rowsData.push({ S_, chk });
        tbl.appendChild(row);
      }
      body.appendChild(tbl);
      // dopo l'ultima serie parte subito il recupero prima dell'esercizio successivo (e tra le serie a tempo)
      function restAfter(k) {
        if (k < n - 1) { if (isT && rest) startTimer(rest, "Recupero", null, "rest"); return; }
        const nx = SESS(s).items[i + 1];
        if (!nx) return;
        const nm = nx.label || (EX[nx.ex] && EX[nx.ex].name) || "il prossimo esercizio";
        startTimer(rest || 30, "Recupero Â· poi " + nm, null, "rest");
      }
      function afterCheck() {
        save();
        const all = L.sets.slice(0, n).length === n && L.sets.slice(0, n).every((x) => x && x.done);
        if (all !== L.done) setDone(all, false);
      }
    }
    return card;
  }
  /* ---------- serie guidata dal coach (conta le ripetizioni a voce) ---------- */
  let coach = null;
  function stopCoach(finished) {
    if (!coach) return;
    clearTimeout(coach.t); const c = coach; coach = null;
    if ("speechSynthesis" in window && !finished) speechSynthesis.cancel();
    if (c.el) c.el.remove();
  }
  function coachSet(o) {
    stopCoach(); stopTimer();
    const per = o.tempo ? String(o.tempo).split("-").reduce((s, x) => s + (+x || 0), 0) : 4;
    const el = h(`<div class="coach"><div class="cc2"><small>${esc(o.name)} Â· serie ${o.set} di ${o.of}${o.side ? " (per lato)" : ""}</small>
      <div class="big" id="cn">3</div><div class="cm" id="cm">Preparatiâ€¦</div>
      <div class="pg-bar"><span id="cp" style="width:0"></span></div>
      <button class="btn ghost" id="cs">Ferma</button></div></div>`);
    document.body.appendChild(el);
    coach = { el, t: 0 };
    const $n = el.querySelector("#cn"), $m = el.querySelector("#cm"), $p = el.querySelector("#cp");
    el.querySelector("#cs").onclick = () => stopCoach();
    const name = (PROFILES[profile] || PROFILES.martina).name;
    const cues = {};
    cues[1] = "Controlla il movimento!";
    if (o.reps >= 6) cues[Math.round(o.reps / 2)] = "MetÃ  serie! Tieni il ritmo e respira.";
    if (o.reps >= 8) cues[o.reps - 3] = "Ultime tre, non mollare!";
    if (o.reps >= 4) cues[o.reps - 1] = "Ancora una! Spingi, dai!";
    cues[o.reps] = "Fatto! Che serie, " + name + "!";
    let count = 3;
    const countdown = () => {
      if (!coach) return;
      if (count > 0) { $n.textContent = String(count); say(["", "uno", "due", "tre"][count]); count--; coach.t = setTimeout(countdown, 1000); return; }
      $n.textContent = "VIA!"; $m.textContent = "Si parte, " + name + "!"; say("Via, " + name + "! Si parte.");
      coach.t = setTimeout(() => rep(0), 1400);
    };
    const rep = (done) => {
      if (!coach) return;
      const n = done + 1; $n.textContent = n + "/" + o.reps; $p.style.width = (n / o.reps) * 100 + "%";
      coach.t = setTimeout(() => {
        if (!coach) return;
        say(String(n) + (cues[n] ? ". " + cues[n] : ""));
        $m.textContent = cues[n] || "Respira e controlla";
        if (n >= o.reps) { coach.t = setTimeout(() => { const f = o.onDone; stopCoach(true); beep(); if (f) f(); }, 1800); return; }
        rep(n);
      }, per * 1000);
    };
    say("Pronto? Tre, due, uno."); $m.textContent = "Posizionati: " + (o.tempo ? "tempo " + o.tempo : "ritmo controllato");
    coach.t = setTimeout(countdown, 1200);
  }

  /* ---------- cardio guidato: timer a intervalli con voce ---------- */
  let run = null;
  const RUNLBL = { warm: "Riscaldamento", run: "CORRI", hard: "CORRI VELOCE", easy: "CORRI PIANO", walk: "CAMMINA", cool: "Defaticamento" };
  const fmt2 = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  function stopRun(finished) {
    if (!run) return;
    clearInterval(run.tick); const r = run; run = null;
    try { if (r.wake && r.wake.release) r.wake.release(); } catch (e) {}
    if (r.el) r.el.remove();
    if (!finished && "speechSynthesis" in window) speechSynthesis.cancel();
  }
  async function takeWake(r) { try { if (navigator.wakeLock && !document.hidden) r.wake = await navigator.wakeLock.request("screen"); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && run) takeWake(run); });

  function cardioRun(o) {
    stopRun(); stopTimer(); stopCoach();
    const segs = o.segs, total = segs.reduce((a, s) => a + s.s, 0), name = (PROFILES[profile] || PROFILES.martina).name;
    const el = h(`<div class="coach run"><div class="cc2"><small>${esc(o.name)}</small>
      <div class="phase-l" id="rp">â€¦</div><div class="big" id="rt2">00:00</div>
      <div class="cm" id="rnx"></div><div class="pg-bar"><span id="rpg" style="width:0"></span></div>
      <div class="rmeta" id="rmeta"></div>
      <div class="rbtns"><button class="btn ghost" id="rpause">Pausa</button><button class="btn ghost" id="rstop">Ferma</button></div></div></div>`);
    document.body.appendChild(el);
    run = { el, i: -1, segEnd: 0, paused: false, remain: 0, doneBefore: 0, f: {} };
    takeWake(run);
    const $ = (s) => el.querySelector(s);
    const typeCls = (t) => (t === "run" || t === "hard" ? "go" : t === "easy" ? "easy" : "rest");
    function begin(i) {
      run.i = i; run.f = {};
      const sg = segs[i]; run.segEnd = Date.now() + sg.s * 1000;
      el.className = "coach run t-" + typeCls(sg.t);
      $("#rp").textContent = RUNLBL[sg.t] || sg.l;
      const nx = segs[i + 1]; $("#rnx").textContent = sg.l + (nx ? "  Â·  poi: " + (RUNLBL[nx.t] || nx.l).toLowerCase() + " " + fm(nx.s) : "  Â·  ultimo tratto!");
      $("#rmeta").textContent = "Tratto " + (i + 1) + " di " + segs.length;
      beep();
      let m;
      if (sg.t === "warm") m = "Riscaldamento: " + sg.l.toLowerCase() + ". Parti con calma, " + name + ".";
      else if (sg.t === "cool") m = "Defaticamento: cammina piano e lascia scendere i battiti. Hai fatto un ottimo lavoro!";
      else m = pick(sg.t);
      say(m);
    }
    function finish() {
      const f = o.onDone; stopRun(true); beep();
      if (f) f();
    }
    begin(0);
    run.tick = setInterval(() => {
      if (!run || run.paused) return;
      const left = Math.ceil((run.segEnd - Date.now()) / 1000), sg = segs[run.i];
      if (left <= 0) { run.doneBefore += sg.s; if (run.i >= segs.length - 1) { finish(); return; } begin(run.i + 1); return; }
      $("#rt2").textContent = fmt2(left);
      const el2 = run.doneBefore + (sg.s - left);
      $("#rpg").style.width = Math.min(100, (el2 / total) * 100) + "%";
      if (sg.t !== "walk" && sg.t !== "warm" && sg.t !== "cool" && sg.s >= 240) {
        if (left === Math.round(sg.s / 2) && !run.f.half) { run.f.half = 1; say(pick("runHalf")); }
      }
      if (sg.s >= 90 && left === 30 && !run.f.t30) { run.f.t30 = 1; say("Trenta secondi."); }
      if (left === 3 && !run.f.cd) { run.f.cd = 1; say("Tre, due, uno."); }
    }, 250);
    $("#rpause").onclick = () => {
      if (!run) return;
      if (!run.paused) { run.paused = true; run.remain = run.segEnd - Date.now(); $("#rpause").textContent = "Riprendi"; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
      else { run.paused = false; run.segEnd = Date.now() + run.remain; $("#rpause").textContent = "Pausa"; }
    };
    $("#rstop").onclick = () => { if (confirm("Fermare l'allenamento? I progressi di oggi non vengono segnati.")) stopRun(); };
  }

  function tempoText(t) {
    const p = String(t).split("-");
    return `${p[0]} secondi in discesa, ${p[1]} di pausa in basso, ${p[2]} in salita.`;
  }

  /* ---------- sincronizzazione (schermata) ---------- */
  function renderSync() {
    clearAnims(); stopTimer();
    const P = PROFILES[profile];
    $app.innerHTML = `<header class="bar-top"><a class="back" href="#/">${IC.back} Indietro</a><h1>Sincronizzazione</h1><p>Profilo di ${P.name}</p></header>
      <div class="tip"><b>Come funziona</b><p>Inserisci lo stesso codice su tutti i telefoni. I progressi di Martina e Lorenzo restano separati, ma ognuno ritrova i propri su ogni telefono su cui inserisce il codice. Il codice Ã¨ privato: non condividerlo con altri.</p></div>
      ${syncReady() ? `<div class="tip"><b>Codice di sincronizzazione</b>
        <input id="code" class="codein" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="almeno 8 caratteri (lettere e numeri)" value="${esc(syncCode)}">
        <button class="btn" id="savecode">Salva e sincronizza</button>
        <button class="btn ghost" id="gen">Genera un codice casuale</button>
        <p id="smsg" class="muted"></p></div>` : `<div class="tip"><b>Non ancora attiva</b><p>La sincronizzazione online non Ã¨ ancora configurata.</p></div>`}
      <div class="foot">Versione ${VERSION}</div>`;
    const inp = $app.querySelector("#code"); if (!inp) return;
    const msg = $app.querySelector("#smsg");
    $app.querySelector("#gen").onclick = () => {
      const c = Array.from(crypto.getRandomValues(new Uint8Array(10))).map((n) => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("");
      inp.value = c; msg.textContent = "Annota questo codice: ti servirÃ  sull'altro telefono.";
    };
    $app.querySelector("#savecode").onclick = async () => {
      const c = inp.value.trim().toLowerCase();
      if (!/^[a-z0-9]{8,40}$/.test(c)) { msg.textContent = "Il codice deve avere almeno 8 caratteri, solo lettere e numeri."; return; }
      setSyncCode(c); msg.textContent = "Sincronizzoâ€¦"; await pull();
      msg.textContent = syncStatus === "ok" ? "Fatto: i dati sono sincronizzati." : "Non riesco a collegarmi. Controlla la connessione e riprova.";
    };
  }

  /* ---------- routing ---------- */
  function route(keepScroll) {
    const hash = location.hash;
    const top = () => { if (keepScroll !== true) window.scrollTo(0, 0); };
    if (hash === "#/profili" || !profile || !chosen) { renderPicker(); top(); return; }
    if (hash === "#/sync") { renderSync(); top(); return; }
    if (hash === "#/salute") { renderHealth(); top(); return; }
    if (hash === "#/guida") { renderGuide(); top(); return; }
    const dm = hash.match(/^#\/diario(?:\/(\d)\/([A-D]))?$/);
    if (dm) { if (PROFILES[profile].diary) { renderDiary(dm[1] ? +dm[1] : 0, dm[2] || ""); top(); } else { location.hash = "#/"; } return; }
    const m = hash.match(/^#\/w\/(\d)\/([A-D])$/);
    if (m) renderWorkout(+m[1], m[2]); else renderHome();
    top();
  }
  window.addEventListener("hashchange", () => route());
  route();
  pull();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
    // ricarica una volta sola quando un nuovo service worker prende il controllo
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded || !navigator.serviceWorker.controller) return; reloaded = true;
      if (!document.querySelector("input:focus")) location.reload();
    });
  }
})();
