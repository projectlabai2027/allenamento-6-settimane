/* ============================================================
   Video degli esercizi: dimostrazioni di coach veri su YouTube,
   incorporate con il player ufficiale (nessun video e' copiato qui).
   Stessa API usata in precedenza dal rig 2D/3D.
   ============================================================ */
(function (global) {
  "use strict";
  const R3 = global.Rig;   // rig 3D (rig.js + rig3d.js), usato per il profilo di Lorenzo
  const TAL = "The Active Life";
  const V = {
    calci: { yt: "UezSaXf9mtI", by: TAL, t: "Front Leg Swing" },
    gatto: { yt: "4NfUhqnfwqE", by: TAL, t: "Cat Camel" },
    seduta: { yt: "m51AZSXMvEA", by: TAL, t: "90 90 Hip Switch" },
    squat: { yt: "t5wQtvHAjEg", by: TAL, t: "Squat Prying" },
    affondo_basso: { yt: "BqY3vLJUxr8", by: TAL, t: "Half Kneeling Thoracic Rotation" },
    crunch: { yt: "n3qrvJ_d6yE", by: TAL, t: "Curl Up" },
    spalle: { yt: "eY_fHyJKIdU", by: TAL, t: "Shoulder CARs" },
    apertura: { yt: "QdGTI4Lshg4", by: TAL, t: "Prone Y T W" },
    wall: { yt: "Rz9_io_eLpw", by: TAL, t: "Wall Angels" },
    swing: { yt: "AsMMF3YWIIM", by: "Live Lean TV", t: "Standing Cross Body Arm Swings" },
    wgs: { yt: "pO3KPQ5fzJ0", by: TAL, t: "World's Greatest Stretch" },
    bridge: { yt: "_J7caatQovU", by: TAL, t: "Glute Bridge" },
    kas: { yt: "6UqXj53fOro", by: TAL, t: "Hip Thrust" },
    plank: { yt: "bfF8XbmvXd0", by: TAL, t: "Front Plank On Elbows" },
    rem_panca: { yt: "X-3g-63IRJk", by: TAL, t: "One Arm Bent Over Row" },
    stacchi_a: { yt: "lI8-igvsnVQ", by: TAL, t: "Dumbbell Single Leg RDL" },
    press: { yt: "eGKkSbnPUiY", by: "Travis Tarrant", t: "DB Shoulder Press" },
    kick: { yt: "pdP0uJXvc44", by: "OPEX Fitness", t: "Standing Banded Kickback" },
    rem_gym: { yt: "ww7gJe0zn1o", by: "Travis Tarrant", t: "DB Bent-Over Row" },
    stacchi_b: { yt: "19ZXnsRQ2q8", by: TAL, t: "Dual Dumbbell RDL" },
    affondi: { yt: "DbwkN9oUKvE", by: TAL, t: "Split Squat" },
    french: { yt: "axFsxHx-ARw", by: "Travis Tarrant", t: "1 Arm DB Overhead Extension" },
    alzate: { yt: "tx7HZBUH2hE", by: "Travis Tarrant", t: "Lateral Raises" },
    deadbug: { yt: "AHOFOyQyY7w", by: TAL, t: "Alternating Dead Bug" },
    goblet: { yt: "DfHFm8uSbe0", by: TAL, t: "Goblet Squat" },
    benchpress: { yt: "nEZnpsfUnDk", by: "Travis Tarrant", t: "Dumbbell Chest Press" },
    curl: { yt: "TjzDJ2lp2g8", by: TAL, t: "Dumbbell Bicep Curls" },
    bulgaro: { yt: "Fmjj7wFJWRE", by: TAL, t: "Bulgarian Split Squat with Dumbbells" },
    pushup: { yt: "QBlYp-EwHlo", by: "PureGym", t: "Decline Push Up" },
    hipthrust: { yt: "6UqXj53fOro", by: TAL, t: "Hip Thrust" }
  };
  /* Clip locali tagliate dal video della scheda della coach (solo profilo di Martina): id -> [larghezza, altezza] */
  const CLIPS = {
    gatto: [360, 524], seduta: [360, 524], squat: [360, 524], affondo_basso: [360, 524], crunch: [360, 524], calci: [360, 524],
    wgs: [360, 524], spalle: [360, 524], braccia: [360, 524], apertura: [360, 524], wall: [360, 524], swing: [360, 524],
    bridge: [360, 162], plank: [360, 290], kas: [360, 412], rem_panca: [360, 202], stacchi_a: [360, 572], press: [360, 644], kick: [360, 394],
    rem_gym: [360, 600], stacchi_b: [320, 570], alzate: [360, 600], affondi: [360, 600], french: [360, 644]
  };
  /* per il profilo maschile alcuni esercizi hanno una variante diversa */
  const V_M = { french: { yt: "cRfvarn2jfU", by: "Travis Tarrant", t: "DB Overhead Extension" } };

  const MUS = {
    calci: ["femorali", "quadricipiti"], gatto: ["schiena", "addome"], seduta: ["glutei"], squat: ["quadricipiti", "glutei"],
    affondo_basso: ["quadricipiti", "glutei"], crunch: ["addome"], spalle: ["spalle"], apertura: ["spalle", "schiena"], wall: ["spalle", "schiena"],
    swing: ["spalle", "petto"], wgs: ["glutei", "quadricipiti"], bridge: ["glutei", "femorali"], kas: ["glutei", "femorali"], plank: ["addome", "spalle"],
    rem_panca: ["schiena", "bicipiti"], stacchi_a: ["glutei", "femorali"], press: ["spalle", "tricipiti"], kick: ["glutei"], rem_gym: ["schiena", "bicipiti"],
    stacchi_b: ["femorali", "glutei"], affondi: ["quadricipiti", "glutei"], french: ["tricipiti"], alzate: ["spalle"], deadbug: ["addome"],
    goblet: ["quadricipiti", "glutei"], benchpress: ["petto", "tricipiti"], curl: ["bicipiti"], bulgaro: ["quadricipiti", "glutei"], pushup: ["petto", "tricipiti"],
    hipthrust: ["glutei", "femorali"], braccia: ["spalle"]
  };
  const NAMES = { glutei: "Glutei", quadricipiti: "Quadricipiti", femorali: "Femorali", petto: "Petto", schiena: "Dorsali (schiena)", spalle: "Spalle", bicipiti: "Bicipiti", tricipiti: "Tricipiti", addome: "Addome", polpacci: "Polpacci" };

  let male = false;
  const info = (id) => (male && V_M[id]) || V[id];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function embedSrc(yt) {
    return "https://www.youtube-nocookie.com/embed/" + yt + "?autoplay=1&mute=1&loop=1&playlist=" + yt +
      "&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&controls=1&hl=it";
  }
  function playIframe(container, d) {
    container.textContent = "";
    const f = document.createElement("iframe");
    f.src = embedSrc(d.yt); f.title = d.t; f.loading = "lazy";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    container.appendChild(f);
  }
  function mountClip(container, id) {
    const [w, h] = CLIPS[id], ar = w / h;
    container.style.aspectRatio = String(ar);
    container.style.width = ar >= 1 ? "100%" : "min(100%, calc(62vh * " + ar.toFixed(3) + "))";
    const vd = document.createElement("video");
    vd.src = "clips/" + id + ".mp4"; vd.poster = "clips/" + id + ".jpg";
    vd.muted = true; vd.loop = true; vd.playsInline = true; vd.preload = "auto";
    vd.setAttribute("muted", ""); vd.setAttribute("playsinline", ""); vd.setAttribute("webkit-playsinline", "");
    vd.setAttribute("aria-label", "Video dell'esercizio");
    vd.addEventListener("click", () => { if (vd.paused) vd.play().catch(() => {}); else vd.pause(); });
    container.appendChild(vd);
    if ("IntersectionObserver" in global) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) vd.play().catch(() => {}); else vd.pause(); }), { threshold: 0.25 });
      io.observe(vd);
    } else vd.play().catch(() => {});
  }
  function mount(container, id, o) {
    if (!male && CLIPS[id]) { mountClip(container, id); return {}; }
    if (R3 && R3.has(id)) return R3.mount(container, id, o);
    const d = info(id);
    container.style.aspectRatio = "16 / 9";
    if (!d) { container.innerHTML = '<div class="novid">Video non disponibile</div>'; return {}; }
    if (o && o.lite) {
      const b = document.createElement("button"); b.className = "ytl"; b.type = "button";
      b.style.backgroundImage = "url(https://i.ytimg.com/vi/" + d.yt + "/hqdefault.jpg)";
      b.setAttribute("aria-label", "Riproduci il video: " + d.t);
      b.innerHTML = '<span class="ytp"></span><span class="ytc">Tocca per vedere l’esercizio</span>';
      b.onclick = () => playIframe(container, d);
      container.appendChild(b);
    } else playIframe(container, d);
    return {};
  }

  global.Rig = {
    mount,
    stopAll() { if (R3) R3.stopAll(); },
    setWho(w) { male = w === "m"; if (R3) R3.setWho(w); },
    thumb(id) { if (!male && CLIPS[id]) return '<img class="vt" loading="lazy" alt="" src="clips/' + id + '.jpg">'; if (R3 && R3.has(id)) return R3.thumb(id); const d = info(id); return d ? '<img class="vt" loading="lazy" alt="" src="https://i.ytimg.com/vi/' + d.yt + '/mqdefault.jpg">' : ""; },
    needsNet(id) { return !(!male && CLIPS[id]) && !(R3 && R3.has(id)); },
    credit(id) { if (!male && CLIPS[id]) return "Video dalla <b>scheda della tua coach</b>"; if (R3 && R3.has(id)) return ""; const d = info(id); return d ? "Video: <b>" + esc(d.by) + "</b> · “" + esc(d.t) + "” (YouTube)" : ""; },
    muscles(id) { if (male && R3 && R3.has(id)) return R3.muscles(id); return (MUS[id] || []).map((t) => NAMES[t] || t); },
    has: (id) => !!V[id] || !!CLIPS[id] || !!(R3 && R3.has(id)), ids: () => Object.keys(V), clipIds: () => Object.keys(CLIPS)
  };
})(window);
