/* ============================================================
   App allenamento 6 settimane — PWA vanilla JS
   ============================================================ */
(function () {
  "use strict";

  const $app = document.getElementById("app");
  const $rest = document.getElementById("rest");
  const STORE = "wk6.v1";

  /* ---------- stato persistente ---------- */
  let state = load();
  function load() {
    try { return Object.assign({ logs: {}, lastKg: {}, week: 1 }, JSON.parse(localStorage.getItem(STORE) || "{}")); }
    catch (e) { return { logs: {}, lastKg: {}, week: 1 }; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  const key = (w, s, i) => "w" + w + s + i;
  const log = (w, s, i) => state.logs[key(w, s, i)] || (state.logs[key(w, s, i)] = { sets: [], done: false });

  /* ---------- helper ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  let intervals = [];
  function clearAnims() { intervals.forEach(clearInterval); intervals = []; }

  /* ---------- animazione da fotogrammi ---------- */
  function alzateSVG() {
    return `<svg class="alz" viewBox="0 0 200 260" aria-label="Alzate laterali">
      <circle cx="100" cy="42" r="20" fill="#d9d9e3"/>
      <rect x="82" y="66" width="36" height="84" rx="14" fill="#8e8ea6"/>
      <rect x="84" y="148" width="14" height="86" rx="7" fill="#6c6c86"/>
      <rect x="102" y="148" width="14" height="86" rx="7" fill="#6c6c86"/>
      <g class="arm l" style="transform-origin:86px 78px"><rect x="78" y="76" width="10" height="70" rx="5" fill="#ff4d8d"/><rect x="68" y="140" width="28" height="12" rx="5" fill="#33334a"/></g>
      <g class="arm r" style="transform-origin:114px 78px"><rect x="112" y="76" width="10" height="70" rx="5" fill="#ff4d8d"/><rect x="104" y="140" width="28" height="12" rx="5" fill="#33334a"/></g>
    </svg>`;
  }
  function animEl(id) {
    const e = EX[id];
    const box = h(`<div class="anim"></div>`);
    if (e.svg === "alzate") { box.innerHTML = alzateSVG(); box.classList.add("svg"); return box; }
    if (e.frames) {
      const v = document.createElement("video");
      v.src = "vid/" + id + ".mp4"; v.poster = "img/" + id + "_1.jpg";
      v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.preload = "auto";
      v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.setAttribute("aria-label", e.name);
      v.addEventListener("canplay", () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
      v.addEventListener("click", () => { v.paused ? v.play() : v.pause(); });
      box.appendChild(v);
      return box;
    }
    const imgs = [];
    for (let i = 1; i <= e.frames; i++) {
      const im = new Image(); im.src = "img/" + id + "_" + i + ".jpg"; im.alt = e.name; im.decoding = "async";
      if (i > 1) im.classList.add("off");
      box.appendChild(im); imgs.push(im);
    }
    if (imgs.length > 1) {
      // ping-pong: 1,2,3,2,1,2,...
      const seq = []; for (let i = 0; i < imgs.length; i++) seq.push(i); for (let i = imgs.length - 2; i > 0; i--) seq.push(i);
      let p = 0;
      intervals.push(setInterval(() => {
        p = (p + 1) % seq.length;
        imgs.forEach((im, k) => im.classList.toggle("off", k !== seq[p]));
      }, 650));
    }
    return box;
  }

  /* ---------- timer recupero / conto alla rovescia ---------- */
  let timer = null; // {end, label, onEnd}
  let tick = null;
  function beep() {
    try {
      const A = window.AudioContext || window.webkitAudioContext; const c = new A();
      [0, 0.25, 0.5].forEach((d) => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.2; o.start(c.currentTime + d); o.stop(c.currentTime + d + 0.15); });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  function startTimer(secs, label, onEnd) {
    timer = { end: Date.now() + secs * 1000, label, onEnd };
    clearInterval(tick); tick = setInterval(renderTimer, 250); renderTimer();
  }
  function stopTimer() { timer = null; clearInterval(tick); $rest.classList.remove("on"); $rest.innerHTML = ""; }
  function renderTimer() {
    if (!timer) return;
    const left = Math.ceil((timer.end - Date.now()) / 1000);
    if (left <= 0) { const cb = timer.onEnd; stopTimer(); beep(); if (cb) cb(); return; }
    if (!$rest.classList.contains("on")) {
      $rest.classList.add("on");
      $rest.innerHTML = `<div><b id="rl"></b><span id="rt"></span></div><div class="rb"><button data-a="p15">+15s</button><button data-a="skip">Salta</button></div>`;
    }
    $rest.querySelector("#rl").textContent = timer.label;
    $rest.querySelector("#rt").textContent = mmss(left);
  }
  $rest.addEventListener("click", (ev) => {
    const a = ev.target.dataset.a; if (!a || !timer) return;
    if (a === "p15") timer.end += 15000; else stopTimer();
  });

  /* ---------- schermate ---------- */
  function itemCount(s) { return SESSIONS[s].items.length; }
  function doneCount(w, s) {
    let n = 0; SESSIONS[s].items.forEach((_, i) => { if ((state.logs[key(w, s, i)] || {}).done) n++; }); return n;
  }

  function renderHome() {
    clearAnims(); stopTimer();
    const w = state.week;
    const total = 6 * 2 * 1;
    let sessDone = 0;
    for (let k = 1; k <= 6; k++) ["A", "B"].forEach((s) => { if (doneCount(k, s) === itemCount(s)) sessDone++; });
    const pills = [1, 2, 3, 4, 5, 6].map((k) => {
      const a = doneCount(k, "A") === itemCount("A"), b = doneCount(k, "B") === itemCount("B");
      return `<button class="pill ${k === w ? "sel" : ""}" data-w="${k}">${k}<i class="${a && b ? "ok" : a || b ? "half" : ""}"></i></button>`;
    }).join("");
    const card = (s) => {
      const d = doneCount(w, s), n = itemCount(s), pct = Math.round((d / n) * 100);
      return `<a class="card sess" href="#/w/${w}/${s}">
        <div class="badge">${s}</div>
        <div class="grow"><h3>${SESSIONS[s].title}</h3><p>${SESSIONS[s].sub} · ${n} esercizi</p>
        <div class="bar"><span style="width:${pct}%"></span></div></div>
        <div class="chev">${d === n ? "✓" : d + "/" + n}</div></a>`;
    };
    $app.innerHTML = `
      <header class="top"><h1>Piano 6 settimane</h1><p>2 allenamenti a settimana · ${sessDone}/${total} completati</p></header>
      <div class="pills">${pills}</div>
      <section class="note"><b>Settimana ${w}</b><p>${WEEK_NOTES[w]}</p></section>
      ${card("A")}${card("B")}
      <section class="note small"><b>Come progredire</b>
        <p>Quando completi tutte le serie al massimo delle ripetizioni previste con tecnica pulita, aumenta il carico di 1–2 kg. I kg che inserisci vengono ricordati per la volta successiva.</p></section>
      <div class="foot"><button class="link" id="reset">Azzera tutti i dati</button></div>`;
    $app.querySelector(".pills").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; state.week = +b.dataset.w; save(); renderHome();
    });
    $app.querySelector("#reset").onclick = () => { if (confirm("Cancellare tutti i progressi e i carichi salvati?")) { state = { logs: {}, lastKg: {}, week: 1 }; save(); renderHome(); } };
  }

  function renderWorkout(w, s) {
    clearAnims(); stopTimer();
    const S = SESSIONS[s];
    $app.innerHTML = `
      <header class="top bar-top"><a class="back" href="#/">‹ Piano</a>
        <h1>${S.title} · Settimana ${w}</h1><p>${S.sub}</p>
        <div class="bar big"><span id="gp"></span></div></header>
      <div id="list"></div>`;
    const list = $app.querySelector("#list");
    S.items.forEach((it, i) => list.appendChild(itemCard(w, s, i, it)));
    updateProgress(w, s);
  }

  function updateProgress(w, s) {
    const d = doneCount(w, s), n = itemCount(s);
    const g = $app.querySelector("#gp"); if (g) g.style.width = (d / n) * 100 + "%";
  }

  function itemCard(w, s, i, it) {
    const L = log(w, s, i);
    const name = it.kind === "mob" || it.kind === "warmup" ? it.label : EX[it.ex].name;
    const alt = it.ex ? EX[it.ex].alt : "";
    let summary = "";
    if (it.kind === "mob") summary = mmss(it.secs) + " min";
    else if (it.kind === "warmup") summary = "1–2 serie leggere";
    else if (it.kind === "time") summary = it.secs[w - 1] + " sec";
    else summary = `${it.sets[w - 1]} × ${it.reps[w - 1]}` + (it.rest ? " · rec " + mmss(it.rest) : "");

    const card = h(`<article class="card ex ${L.done ? "done" : ""}">
      <button class="head" aria-expanded="false">
        <span class="num">${i + 1}</span>
        <span class="grow"><b>${esc(name)}</b>${alt ? `<em>${esc(alt)}</em>` : ""}<small>${summary}${it.assumed ? " · da verificare" : ""}</small></span>
        <span class="tick">${L.done ? "✓" : "›"}</span>
      </button>
      <div class="body" hidden></div></article>`);
    const body = card.querySelector(".body"), head = card.querySelector(".head");
    let built = false;
    head.onclick = () => {
      const open = body.hidden; body.hidden = !open; head.setAttribute("aria-expanded", open);
      card.classList.toggle("open", open);
      if (open && !built) { build(); built = true; }
    };

    function setDone(v) {
      L.done = v; save(); card.classList.toggle("done", v);
      card.querySelector(".tick").textContent = v ? "✓" : "›";
      updateProgress(w, s);
    }

    function build() {
      if (it.kind === "mob") buildMob(); else if (it.kind === "warmup") buildWarmup(); else buildReps();
    }

    function doneButton() {
      const b = h(`<button class="btn ${L.done ? "ghost" : ""}">${L.done ? "Segna come da fare" : "Segna come fatto"}</button>`);
      b.onclick = () => { setDone(!L.done); b.textContent = L.done ? "Segna come da fare" : "Segna come fatto"; b.classList.toggle("ghost", L.done); };
      return b;
    }

    function buildMob() {
      if (it.note) body.appendChild(h(`<p class="muted">${esc(it.note)}</p>`));
      const tb = h(`<button class="btn">▶ Avvia timer ${mmss(it.secs)}</button>`);
      tb.onclick = () => startTimer(it.secs, "Mobilità", () => {});
      body.appendChild(tb);
      it.list.forEach((id, k) => {
        const e = EX[id];
        const sub = h(`<div class="sub"><h4>${k + 1}. ${esc(e.name)} <em>${esc(e.alt)}</em></h4>
          <div class="media"></div><p>${esc(e.how)}</p>
          <ul>${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="chip">⏱ ${e.secs}s</div></div>`);
        sub.querySelector(".media").appendChild(animEl(id));
        body.appendChild(sub);
      });
      body.appendChild(doneButton());
    }

    function buildWarmup() {
      body.appendChild(h(`<p class="muted">${esc(it.note)}</p>`));
      const e = EX[it.target];
      body.appendChild(h(`<p class="muted"><b>Esercizio di riferimento:</b> ${esc(e.name)}</p>`));
      const m = h(`<div class="media"></div>`); m.appendChild(animEl(it.target)); body.appendChild(m);
      body.appendChild(doneButton());
    }

    function buildReps() {
      const e = EX[it.ex];
      const m = h(`<div class="media"></div>`); m.appendChild(animEl(it.ex)); body.appendChild(m);
      body.appendChild(h(`<p class="how">${esc(e.how)}</p>`));
      body.appendChild(h(`<ul class="tips">${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`));
      if (it.note) body.appendChild(h(`<p class="muted">${esc(it.note)}</p>`));
      if (it.assumed) body.appendChild(h(`<p class="muted">Nel video questo esercizio non era visibile: è un'ipotesi.</p>`));
      const n = it.sets[w - 1];
      const tbl = h(`<div class="sets"><div class="sr hd"><span>Serie</span><span>${it.kind === "time" ? "Tempo" : "Rip."}</span><span>Kg</span><span>${it.kind === "time" ? "" : "Fatte"}</span><span></span></div></div>`);
      for (let k = 0; k < n; k++) {
        const S_ = L.sets[k] || (L.sets[k] = { kg: "", reps: "", done: false });
        const target = it.kind === "time" ? it.secs[w - 1] + "s" : it.reps[w - 1];
        const kgPh = state.lastKg[it.ex] || "kg";
        const row = h(`<div class="sr"><span class="sn">${k + 1}</span><span class="tg">${target}</span>
          <input inputmode="decimal" class="kg" placeholder="${esc(kgPh)}" value="${esc(S_.kg)}" aria-label="Kg serie ${k + 1}">
          ${it.kind === "time" ? `<button class="go">▶</button>` : `<input inputmode="numeric" class="rp" placeholder="${target}" value="${esc(S_.reps)}" aria-label="Ripetizioni serie ${k + 1}">`}
          <button class="chk ${S_.done ? "on" : ""}" aria-label="Serie ${k + 1} completata">✓</button></div>`);
        const kg = row.querySelector(".kg"), rp = row.querySelector(".rp"), chk = row.querySelector(".chk"), go = row.querySelector(".go");
        kg.oninput = () => { S_.kg = kg.value; save(); };
        if (rp) rp.oninput = () => { S_.reps = rp.value; save(); };
        if (go) go.onclick = () => startTimer(it.secs[w - 1], e.name, () => { S_.done = true; chk.classList.add("on"); afterCheck(); });
        chk.onclick = () => {
          S_.done = !S_.done; chk.classList.toggle("on", S_.done);
          if (S_.done) {
            if (S_.kg) state.lastKg[it.ex] = S_.kg;
            if (rp && !S_.reps) { S_.reps = String(it.reps[w - 1]); rp.value = S_.reps; }
            if (it.rest && k < n - 1) startTimer(it.rest, "Recupero", null);
          }
          afterCheck();
        };
        tbl.appendChild(row);
      }
      body.appendChild(tbl);
      function afterCheck() {
        save();
        const all = L.sets.slice(0, n).length === n && L.sets.slice(0, n).every((x) => x && x.done);
        if (all !== L.done) setDone(all); else save();
      }
    }
    return card;
  }

  /* ---------- routing ---------- */
  function route() {
    const m = location.hash.match(/^#\/w\/(\d)\/([AB])$/);
    if (m) renderWorkout(+m[1], m[2]); else renderHome();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
