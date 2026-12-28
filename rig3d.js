/* ============================================================
   Rig 3D: personaggio tridimensionale (three.js) che esegue gli esercizi.
   Usa gli stessi movimenti calibrati di rig.js (cinematica inversa),
   sollevati in 3D. Se WebGL non e' disponibile resta il rig 2D.
   ============================================================ */
(function (global) {
  "use strict";
  const Rig = global.Rig;
  if (!Rig || !Rig._i) return;
  const I = Rig._i, X = Rig._X;
  const SRC = document.currentScript && document.currentScript.src;
  const old = { mount: Rig.mount, thumb: Rig.thumb, stopAll: Rig.stopAll };

  function hasGL() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
  global.__rig3d = "start";
  if (!hasGL()) { global.__rig3d = "nogl"; return; }

  let T = null, failed = false, renderer = null, env = null, who = "f";
  const waiting = [];
  const S = 0.0085;                 // metri per unita' del rig 2D
  const LAT_H = 0.088, LAT_S = 0.192;   // distanza laterale anche / spalle (vista di profilo)
  const mats = {};
  const live = new Set();
  let raf = 0;

  /* ---------- caricamento libreria ---------- */
  import(new URL("vendor/three.module.min.js", SRC || location.href).href).then((m) => {
    T = m; try { setup(); global.__rig3d = "ready"; } catch (e) { failed = true; global.__rig3d = "setup:" + e.message; } waiting.splice(0).forEach((f) => f());
  }).catch((e) => { failed = true; global.__rig3d = "import:" + (e && e.message); waiting.splice(0).forEach((f) => f()); });

  Rig.setWho = ((orig) => (w) => { orig(w); who = w === "m" ? "m" : "f"; })(Rig.setWho);

  function setup() {
    UP = new T.Vector3(0, 1, 0);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    // ambiente morbido (riflessi/illuminazione realistica)
    const es = new T.Scene();
    const sky = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
    const pos = sky.geometry.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) { const y = (pos.getY(i) + 10) / 20; const c = new T.Color().setHSL(0.6, 0.25, 0.25 + 0.65 * y); col.push(c.r, c.g, c.b); }
    sky.geometry.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    es.add(sky);
    const warm = new T.Mesh(new T.SphereGeometry(1.6, 12, 8), new T.MeshBasicMaterial({ color: 0xfff2e0 })); warm.position.set(4, 5, 4); es.add(warm);
    const pm = new T.PMREMGenerator(renderer); env = pm.fromScene(es, 0.04).texture; pm.dispose();
    Rig.setWho(who);
  }
  const whenReady = (f) => { if (T) f(); else if (failed) f(); else waiting.push(f); };

  /* ---------- materiali ---------- */
  function cssColor(name, fb) { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fb; }
  function materials() {
    const c1 = cssColor("--c1", "#ff4d8d"), c2 = cssColor("--c2", "#ff8a5b"), k = who + c1 + c2;
    if (mats[k]) return mats[k];
    const f = who === "f";
    const std = (color, rough, metal, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal || 0, envMapIntensity: 0.55, polygonOffset: true, polygonOffsetFactor: 0.5, polygonOffsetUnits: 0.5 }, extra || {}));
    const m = {
      skin: std(f ? 0xf0c3a0 : 0xe0ac86, 0.58), skin2: std(f ? 0xdca682 : 0xcb9670, 0.62),
      hair: std(f ? 0xf0c850 : 0x34261e, 0.42, 0.05), hair2: std(f ? 0xd39a1c : 0x241812, 0.5),
      pants: std(f ? 0x232a49 : 0x3b4260, f ? 0.5 : 0.75), top: std(new T.Color(c1), 0.62), top2: std(new T.Color(c2), 0.6),
      shoe: std(0xf6f6fa, 0.5), sole: std(0xc9ccdf, 0.8), dark: std(0x262631, 0.45, 0.35), steel: std(0xb9bccd, 0.3, 0.8),
      white: std(0xffffff, 0.3), pupil: std(0x1d1d28, 0.3), lip: std(f ? 0xc4605f : 0xb86a62, 0.5),
      bench: std(0x30343f, 0.6), pad: std(0x3f4560, 0.7), sofa: std(0x7d2b4b, 0.9), wood: std(0xb98550, 0.7), wood2: std(0xd6a46a, 0.7), mat: std(0x6f58c9, 0.9), band: std(0xe0457b, 0.8),
      glow: new T.MeshBasicMaterial({ color: 0xff3d5a, transparent: true, opacity: 0.4, depthTest: false, depthWrite: false })
    };
    return (mats[k] = m);
  }
  const BGS = {
    wall: { top: "#f1f3fa", bot: "#cfd7ec", floor: 0x7fa6dc },
    gym: { top: "#4c526c", bot: "#262936", floor: 0x1d1f29 },
    home: { top: "#f6f1e9", bot: "#ddd2c4", floor: 0xcfc4b5 }
  };
  const bgTex = {};
  function bgTexture(name) {
    if (bgTex[name]) return bgTex[name];
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, BGS[name].top); gr.addColorStop(1, BGS[name].bot); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (bgTex[name] = t);
  }

  /* ---------- geometrie condivise (arti a profilo muscolare) ---------- */
  const geos = {};
  function prof(points) { return (t) => { for (let i = 0; i < points.length - 1; i++) { const a = points[i], b = points[i + 1]; if (t <= b[0]) { const u = (t - a[0]) / (b[0] - a[0]); const s = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * s; } } return points[points.length - 1][1]; }; }
  const PROFS = {
    thigh: prof([[0, 0.092], [0.22, 0.1], [0.55, 0.083], [0.85, 0.064], [1, 0.057]]),
    shank: prof([[0, 0.057], [0.22, 0.066], [0.5, 0.054], [0.85, 0.039], [1, 0.033]]),
    upper: prof([[0, 0.05], [0.35, 0.053], [0.75, 0.042], [1, 0.037]]),
    fore: prof([[0, 0.037], [0.28, 0.042], [0.8, 0.03], [1, 0.025]]),
    neck: prof([[0, 0.05], [1, 0.042]])
  };
  function limbGeo(name) {
    if (geos[name]) return geos[name];
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new T.Vector2(PROFS[name](t), t)); }
    return (geos[name] = new T.LatheGeometry(pts, 22));
  }
  const sph = () => geos.sph || (geos.sph = new T.SphereGeometry(1, 20, 14));
  const box = () => geos.box || (geos.box = new T.BoxGeometry(1, 1, 1));
  const cyl = () => geos.cyl || (geos.cyl = new T.CylinderGeometry(1, 1, 1, 22));
  const rbox = () => geos.rbox || (geos.rbox = new T.BoxGeometry(1, 1, 1, 1, 1, 1));

  /* ---------- sezione del busto (loft di ellissi) ---------- */
  const TS = [0, 0.15, 0.3, 0.5, 0.72, 0.9, 1];
  const TB = {
    f: { b: [13, 11.5, 10.5, 12, 14, 12, 8], f: [12.5, 10.5, 10.5, 13.5, 18.5, 12, 8], w: [17, 15, 12.5, 15, 18, 22, 12] },
    m: { b: [14, 13, 13, 15, 17.5, 14.5, 10], f: [13.5, 12.5, 13, 15.5, 18.5, 14.5, 10], w: [17.5, 16, 15, 18.5, 21.5, 24, 13] }
  };
  function interp(arr, s) { for (let i = 0; i < TS.length - 1; i++) if (s <= TS[i + 1]) { const u = (s - TS[i]) / (TS[i + 1] - TS[i]); return arr[i] + (arr[i + 1] - arr[i]) * u; } return arr[arr.length - 1]; }

  function makeTorso(mat, s0, s1, grow) {
    const R = 10, SEG = 22, rows = R + 3;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(rows * (SEG + 1) * 3), 3));
    const idx = [];
    for (let r = 0; r < rows - 1; r++) for (let j = 0; j < SEG; j++) { const a = r * (SEG + 1) + j, b = a + 1, c = a + SEG + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    geo.setIndex(idx);
    const dmat = mat.clone(); dmat.side = T.DoubleSide;
    const mesh = new T.Mesh(geo, dmat); mesh.castShadow = true; mesh.frustumCulled = false;
    mesh.userData.update = (F) => {
      const p = geo.attributes.position.array, TBw = TB[who];
      let o = 0;
      for (let r = 0; r < rows; r++) {
        let s, k = 1;
        if (r === 0) { s = s0; k = 0.45; } else if (r === rows - 1) { s = s1; k = 0.4; } else s = s0 + ((s1 - s0) * (r - 1)) / (R);
        const sr = Math.min(1, Math.max(0, s));
        const c = F.axisPt(sr), w = (interp(TBw.w, sr) * S * 1.1 + grow) * k, rf = (interp(TBw.f, sr) * S * 1.22 + grow) * k, rb = (interp(TBw.b, sr) * S * 1.22 + grow) * k;
        // le due estremita' si chiudono leggermente oltre il bordo
        const off = r === 0 ? -0.02 : r === rows - 1 ? 0.02 : 0;
        for (let j = 0; j <= SEG; j++) {
          const th = (j / SEG) * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th);
          const depth = sn >= 0 ? rf : rb;
          p[o++] = c.x + F.lat.x * cs * w + F.fwd.x * sn * depth + F.axis.x * off;
          p[o++] = c.y + F.lat.y * cs * w + F.fwd.y * sn * depth + F.axis.y * off;
          p[o++] = c.z + F.lat.z * cs * w + F.fwd.z * sn * depth + F.axis.z * off;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    };
    return mesh;
  }

  /* ---------- testa ---------- */
  function makeHead(m) {
    const g = new T.Group();
    const add = (geo, mat, px, py, pz, sx, sy, sz, cast) => { const me = new T.Mesh(geo, mat); me.position.set(px, py, pz); me.scale.set(sx, sy, sz); me.castShadow = cast !== false; g.add(me); return me; };
    add(sph(), m.skin, 0, 0, 0, 0.077, 0.096, 0.093);                 // cranio
    add(sph(), m.skin, 0, -0.058, 0.03, 0.056, 0.052, 0.062);         // mandibola
    add(sph(), m.skin, 0, -0.012, 0.094, 0.011, 0.024, 0.02);         // naso
    add(sph(), m.skin2, 0, -0.027, 0.099, 0.012, 0.007, 0.01);        // punta del naso
    [-1, 1].forEach((s) => {
      add(sph(), m.white, s * 0.029, 0.013, 0.084, 0.0125, 0.0085, 0.007, false);
      add(sph(), m.pupil, s * 0.029, 0.013, 0.0895, 0.0058, 0.0058, 0.004, false);
      add(box(), m.hair2, s * 0.03, 0.033, 0.088, 0.03, 0.0062, 0.007, false).rotation.z = s * -0.09;   // sopracciglio
      add(sph(), m.skin2, s * 0.0765, -0.002, -0.004, 0.008, 0.023, 0.015);                          // orecchio
    });
    add(sph(), m.lip, 0, -0.047, 0.086, 0.021, 0.0065, 0.011, false);   // labbra
    if (who === "f") {
      const cap = new T.Mesh(new T.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), m.hair);
      cap.scale.set(0.083, 0.1, 0.099); cap.position.set(0, 0.006, -0.006); cap.castShadow = true; g.add(cap);
      add(sph(), m.hair, 0, 0.088, 0.046, 0.075, 0.03, 0.05).rotation.x = -0.45;           // ciuffo
      add(sph(), m.hair, 0, -0.012, -0.05, 0.075, 0.085, 0.052);                           // volume dietro
      [-1, 1].forEach((s) => add(sph(), m.hair, s * 0.073, 0.03, 0.03, 0.014, 0.05, 0.04));  // ciocche laterali
    } else {
      const cap = new T.Mesh(new T.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), m.hair);
      cap.scale.set(0.082, 0.097, 0.097); cap.position.set(0, 0.012, -0.004); cap.castShadow = true; g.add(cap);
      add(sph(), m.hair, 0, 0.07, 0.07, 0.07, 0.022, 0.03).rotation.x = -0.2;
      [-1, 1].forEach((s) => add(box(), m.hair2, s * 0.071, 0.02, 0.03, 0.008, 0.045, 0.04));
    }
    return g;
  }

  /* ---------- scarpa ---------- */
  function makeShoe(m) {
    const g = new T.Group();
    const up = new T.Mesh(sph(), m.shoe); up.scale.set(0.046, 0.037, 0.112); up.position.set(0, -0.026, 0.055); up.castShadow = true; g.add(up);
    const toe = new T.Mesh(sph(), m.shoe); toe.scale.set(0.044, 0.03, 0.05); toe.position.set(0, -0.034, 0.118); g.add(toe);
    const so = new T.Mesh(box(), m.sole); so.scale.set(0.088, 0.02, 0.246); so.position.set(0, -0.058, 0.06); so.castShadow = true; g.add(so);
    const st = new T.Mesh(box(), m.top); st.scale.set(0.094, 0.01, 0.1); st.position.set(0, -0.034, 0.045); g.add(st);
    return g;
  }

  /* ---------- attrezzi e ambiente ---------- */
  function buildProps(cfg, m, mapper) {
    const g = new T.Group(); const fx = mapper.fx;
    const X3 = (x) => (x - 120) * S * fx;
    (cfg.props || []).forEach((o) => {
      if (o.t === "bench") {
        const w = o.w * S, h = (o.h || 14) * S, top = (270 - o.y) * S, cx = X3(o.x + o.w / 2);
        const pad = new T.Mesh(box(), m.pad); pad.scale.set(w, h, 0.32); pad.position.set(cx, top - h / 2, 0); pad.castShadow = pad.receiveShadow = true; g.add(pad);
        [-1, 1].forEach((s) => { const l = new T.Mesh(box(), m.bench); l.scale.set(0.05, top - h, 0.28); l.position.set(cx + s * (w / 2 - 0.07), (top - h) / 2, 0); l.castShadow = true; g.add(l); });
      } else if (o.t === "sofa") {
        const w = o.w * S, top = (270 - o.y) * S - 0.07, cx = X3(o.x + o.w / 2);
        const b = new T.Mesh(box(), m.sofa); b.scale.set(w, top, 0.6); b.position.set(cx, top / 2, 0); b.castShadow = b.receiveShadow = true; g.add(b);
      } else if (o.t === "chair") {
        const top = (270 - o.y) * S, cx = X3(o.x);
        const back = new T.Mesh(box(), m.bench); back.scale.set(0.04, top, 0.36); back.position.set(cx, top / 2, 0); back.castShadow = true; g.add(back);
        const seat = new T.Mesh(box(), m.bench); seat.scale.set(0.3, 0.035, 0.36); seat.position.set(cx - fx * 0.13, top - 0.5, 0); g.add(seat);
      } else if (o.t === "mat") {
        const w = o.w * S, cx = X3(o.x + o.w / 2);
        const mt = new T.Mesh(box(), m.mat); mt.scale.set(w, 0.016, 0.78); mt.position.set(cx, 0.008, 0); mt.receiveShadow = true; g.add(mt);
      }
    });
    if (cfg.bg === "wall") {
      const wb = new T.Group(); wb.position.set(0, 0, -0.75);
      [-0.58, 0, 0.58].forEach((x) => { const r = new T.Mesh(box(), m.wood); r.scale.set(0.06, 2.35, 0.05); r.position.set(x, 1.175, 0); wb.add(r); });
      for (let y = 0.16; y < 2.3; y += 0.125) { const r = new T.Mesh(box(), m.wood2); r.scale.set(1.2, 0.028, 0.034); r.position.set(0, y, 0.03); wb.add(r); }
      g.add(wb);
    }
    return g;
  }
  function makeDumbbell(m, axis) {
    const g = new T.Group();
    const h = new T.Mesh(cyl(), m.steel); h.scale.set(0.014, 0.17, 0.014); g.add(h);
    [-1, 1].forEach((s) => { const p = new T.Mesh(cyl(), m.dark); p.scale.set(0.082, 0.034, 0.082); p.position.y = s * 0.075; p.castShadow = true; g.add(p); const q = new T.Mesh(cyl(), m.dark); q.scale.set(0.058, 0.03, 0.058); q.position.y = s * 0.105; g.add(q); });
    const wrap = new T.Group(); wrap.add(g);
    if (axis === "z") g.rotation.x = Math.PI / 2; else if (axis === "x") g.rotation.z = Math.PI / 2;
    return wrap;
  }

  /* ---------- figura ---------- */
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let UP = null;
  function buildFigure(cfg) {
    const m = materials(), f = who === "f";
    const root = new T.Group(), F = { m, parts: {} };
    const ms = (geo, mat, cast) => { const me = new T.Mesh(geo, mat); me.castShadow = cast !== false; me.frustumCulled = false; root.add(me); return me; };
    const legMat = f ? m.pants : m.skin;
    const k = (r) => (f ? 0.92 : 1.02) * r;
    F.thigh = [0, 1].map(() => ms(limbGeo("thigh"), legMat));
    F.shank = [0, 1].map(() => ms(limbGeo("shank"), legMat));
    F.upper = [0, 1].map(() => ms(limbGeo("upper"), m.skin));
    F.fore = [0, 1].map(() => ms(limbGeo("fore"), m.skin));
    F.kneeS = [0, 1].map(() => ms(sph(), legMat)); F.hipS = [0, 1].map(() => ms(sph(), f ? m.pants : m.pants));
    F.ankS = [0, 1].map(() => ms(sph(), legMat)); F.shS = [0, 1].map(() => ms(sph(), f ? m.skin : m.top));
    F.elbS = [0, 1].map(() => ms(sph(), m.skin)); F.hand = [0, 1].map(() => ms(sph(), m.skin));
    F.thumb = [0, 1].map(() => ms(sph(), m.skin));
    if (!f) { F.shorts = [0, 1].map(() => ms(limbGeo("thigh"), m.pants)); F.sleeve = [0, 1].map(() => ms(limbGeo("upper"), m.top)); }
    F.neck = ms(limbGeo("neck"), m.skin2);
    F.shoe = [0, 1].map(() => { const s = makeShoe(m); root.add(s); return s; });
    F.torsoSkin = makeTorso(m.skin, 0, 1, 0); root.add(F.torsoSkin);
    if (f) { F.torsoPants = makeTorso(m.pants, 0, 0.24, 0.014); F.torsoTop = makeTorso(m.top, 0.5, 0.97, 0.015); root.add(F.torsoPants, F.torsoTop); }
    else { F.torsoTop = makeTorso(m.top, 0.1, 1, 0.016); F.torsoPants = makeTorso(m.pants, 0, 0.18, 0.016); root.add(F.torsoTop, F.torsoPants); }
    F.head = makeHead(m); F.head.scale.setScalar(1.2); root.add(F.head);
    if (f) {
      F.pony = []; for (let i = 0; i < 26; i++) { const s = new T.Mesh(sph(), m.hair); s.castShadow = true; root.add(s); F.pony.push(s); }
      F.tie = new T.Mesh(sph(), m.top); root.add(F.tie);
    }
    F.dbs = [];
    if (cfg.dbs === "both") { F.dbs.push(makeDumbbell(m, cfg.dbv ? "y" : "z"), makeDumbbell(m, cfg.dbv ? "y" : "z")); }
    else if (cfg.dbs === "near") F.dbs.push(makeDumbbell(m, cfg.dbv ? "y" : "z"));
    F.dbs.forEach((d) => root.add(d));
    if (cfg.band) { F.band = new T.Mesh(cyl(), m.band); root.add(F.band); }
    F.glows = []; for (let i = 0; i < 6; i++) { const gm = new T.Mesh(sph(), m.glow); gm.renderOrder = 10; gm.visible = false; root.add(gm); F.glows.push(gm); }
    F.k = k;
    return { root, F };
  }

  function seg(mesh, a, b, rScale) {
    const d = b.clone().sub(a), len = d.length() || 1e-4;
    mesh.position.copy(a); mesh.scale.set(rScale, len, rScale);
    mesh.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  }
  function ball(mesh, p, r) { mesh.position.copy(p); mesh.scale.setScalar(r); }

  function updateFigure(an, r, k) {
    const { F, cfg, mapper } = an, front = mapper.front, fx = mapper.fx, f = who === "f";
    const P = mapper.P, kr = F.k;
    const zH = front ? 0 : LAT_H, zS = front ? 0 : LAT_S;
    const hipC = P(r.hip, 0), shC = P(r.sh, 0);
    const hips = [P(r.hipN, zH), P(r.hipF, -zH)], shs = [P(r.shN, zS), P(r.shF, -zS)];
    const kn = [I.ik(r.hipN, r.akN, I.LEN.thigh, I.LEN.shank, r.kN), I.ik(r.hipF, r.akF, I.LEN.thigh, I.LEN.shank, r.kF)];
    const el = [I.ik(r.shN, r.wrN, I.LEN.ua, I.LEN.fa, r.eN), I.ik(r.shF, r.wrF, I.LEN.ua, I.LEN.fa, r.eF)];
    const zl = [zH, -zH], za = [zS, -zS];
    const knee = [P(kn[0].j, zl[0]), P(kn[1].j, zl[1])], ank = [P(kn[0].e, zl[0]), P(kn[1].e, zl[1])];
    const elb = [P(el[0].j, za[0]), P(el[1].j, za[1])], wr = [P(el[0].e, za[0]), P(el[1].e, za[1])];
    if (front) {
      // braccia che passano davanti al busto (es. incrociate): le porto davanti al petto invece che dentro al corpo,
      // mantenendo invariata la lunghezza dei segmenti
      const cx = hipC.x, yH = hipC.y, yS = shC.y;
      const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
      const inBody = (p) => { const dy = (p.y - yH) / Math.max(0.01, yS - yH); if (dy < -0.05 || dy > 1.08) return 0; const hw = 0.175; return smooth((hw + 0.01 - Math.abs(p.x - cx)) / 0.08) * smooth((dy + 0.05) / 0.2) * smooth((1.08 - dy) / 0.12); };
      const place = (from, to, L, zt) => {
        const dz = zt - from.z, dx = to.x - from.x, dy = to.y - from.y, n = Math.hypot(dx, dy);
        const t2 = Math.sqrt(Math.max(L * L - dz * dz, 1e-4)), k = n > 1e-5 ? t2 / n : 0;
        to.x = from.x + dx * k; to.y = from.y + dy * k; to.z = zt;
      };
      for (let i = 0; i < 2; i++) {
        const Z = i === 0 ? 0.25 : 0.31;
        const be = inBody(elb[i]), bw = inBody(wr[i]);
        const e0 = elb[i].clone(), w0 = wr[i].clone();
        if (be > 0) place(shs[i], elb[i], I.LEN.ua * S, Z * be);
        const zw = Math.max(Z * bw, elb[i].z * 0.9);
        if (bw > 0 || be > 0) place(elb[i], wr[i], I.LEN.fa * S, zw);
      }
    }

    // riferimento del busto
    const axisV = shC.clone().sub(hipC).normalize();
    const lean = r.lean * Math.PI / 180;
    let fwd, lat;
    if (front) { fwd = V(0, 0, 1); lat = V(1, 0, 0); }
    else { fwd = V(fx * Math.cos(lean) * r.face, -Math.sin(lean) * r.face, 0); lat = V(0, 0, 1); }
    const archV = front ? V(0, 0, 0) : V(fx * Math.cos(lean), -Math.sin(lean), 0).multiplyScalar(r.arch * S);
    const ctrl = hipC.clone().add(shC).multiplyScalar(0.5).add(archV);
    const frame = { axis: axisV, fwd, lat, axisPt: (s) => { const a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s; return hipC.clone().multiplyScalar(a).add(ctrl.clone().multiplyScalar(b)).add(shC.clone().multiplyScalar(c)); } };
    [F.torsoSkin, F.torsoPants, F.torsoTop].forEach((t) => t.userData.update(frame));

    // arti
    for (let i = 0; i < 2; i++) {
      seg(F.thigh[i], hips[i], knee[i], kr(1.1)); seg(F.shank[i], knee[i], ank[i], kr(1.1));
      seg(F.upper[i], shs[i], elb[i], f ? 1.1 : 1.16); seg(F.fore[i], elb[i], wr[i], f ? 1.1 : 1.15);
      ball(F.hipS[i], hips[i], kr(0.1)); ball(F.kneeS[i], knee[i], kr(0.064)); ball(F.ankS[i], ank[i], kr(0.038));
      ball(F.shS[i], shs[i], f ? 0.056 : 0.055); ball(F.elbS[i], elb[i], f ? 0.044 : 0.054);
      const fd = wr[i].clone().sub(elb[i]).normalize();
      F.hand[i].position.copy(wr[i]).addScaledVector(fd, 0.04); F.hand[i].scale.set(0.03, 0.05, 0.022); F.hand[i].quaternion.setFromUnitVectors(UP, fd);
      F.thumb[i].position.copy(wr[i]).addScaledVector(fd, 0.03).addScaledVector(V(0, 0, i ? -1 : 1), front ? 0 : 0.02); F.thumb[i].scale.setScalar(0.012);
      if (!f) {
        const mid = hips[i].clone().lerp(knee[i], 0.64); seg(F.shorts[i], hips[i], mid, 1.14);
        const mid2 = shs[i].clone().lerp(elb[i], 0.36); seg(F.sleeve[i], shs[i], mid2, 1.12);
      }
      // scarpa
      const ang = (i === 0 ? r.fN : r.fF) * Math.PI / 180;
      let dir;
      if (front) dir = V((i === 0 ? 1 : -1) * 0.07, 0, 1).normalize(); else dir = V(fx * Math.cos(ang), -Math.sin(ang), 0).normalize();
      const side = new T.Vector3().crossVectors(UP, dir).normalize(); if (!isFinite(side.x)) side.set(1, 0, 0);
      const upv = new T.Vector3().crossVectors(dir, side).normalize();
      const sh = F.shoe[i]; sh.position.copy(ank[i]);
      sh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, upv, dir));
    }
    // collo e testa
    const ha = (r.lean + r.nod) * Math.PI / 180;
    const up = V(fx * Math.sin(ha), Math.cos(ha), 0), hf = front ? V(0, 0, 1) : V(fx * Math.cos(ha) * r.face, -Math.sin(ha) * r.face, 0);
    const hc = shC.clone().addScaledVector(up, 0.215);
    seg(F.neck, shC.clone().addScaledVector(up, -0.03), shC.clone().addScaledVector(up, 0.14), 1.12);
    F.head.position.copy(hc);
    const right = new T.Vector3().crossVectors(up, hf).normalize();
    F.head.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, up.clone(), hf.clone()));
    if (f) {
      const b0 = hc.clone().addScaledVector(hf, -0.1).addScaledVector(up, 0.025);
      const b2 = b0.clone().addScaledVector(hf, -0.1); b2.y = Math.max(0.06, b2.y - 0.2);
      const bc = b0.clone().addScaledVector(hf, -0.15); bc.y -= 0.03;
      F.pony.forEach((s, j) => { const t = j / (F.pony.length - 1), a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; s.position.set(a * b0.x + b * bc.x + c * b2.x, a * b0.y + b * bc.y + c * b2.y, a * b0.z + b * bc.z + c * b2.z); const q = 0.04 - 0.02 * t; s.scale.set(q, q * 1.1, q * 1.45); });
      F.tie.position.copy(F.pony[0].position).lerp(F.pony[1].position, 0.4); F.tie.scale.setScalar(0.03);
    }
    // manubri
    F.dbs.forEach((d, j) => {
      let p = wr[j] || wr[0];
      if (cfg.dbv) p = wr[0].clone().lerp(wr[1], 0.5);
      d.position.copy(p).addScaledVector(wr[j === 0 ? 0 : 1].clone().sub(elb[j === 0 ? 0 : 1]).normalize(), cfg.dbv ? 0.0 : 0.02);
    });
    if (F.band) { const a = ank[0].clone().add(V(0, 0.1, 0)), b = ank[1].clone().add(V(0, 0.1, 0)); F.band.position.copy(a); const d = b.clone().sub(a), l = d.length() || 0.01; F.band.scale.set(0.012, l, 0.012); F.band.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); }

    // muscoli evidenziati
    const tags = cfg.m || []; let gi = 0;
    const g = (p, sx, sy, sz, along) => { if (gi >= F.glows.length) return; const gm = F.glows[gi++]; gm.visible = true; gm.position.copy(p); gm.scale.set(sx * 0.75, sy * 0.8, sz * 0.75); if (along) gm.quaternion.setFromUnitVectors(UP, along); else gm.quaternion.identity(); gm.material.opacity = 0.1 + 0.3 * k; };
    F.glows.forEach((x) => { x.visible = false; });
    const bk = fwd.clone().multiplyScalar(-1);
    tags.forEach((t) => {
      if (t === "glutei") [0, 1].forEach((i) => g(hips[i].clone().addScaledVector(bk, 0.07), 0.075, 0.075, 0.075));
      else if (t === "quadricipiti" || t === "femorali") {
        const dir = (t === "quadricipiti" ? 1 : -1);
        [0].forEach((i) => { const a = hips[i], b = knee[i], mid = a.clone().lerp(b, 0.5); const out = mid.clone().sub(a.clone().lerp(ank[i], 0.5)).normalize(); const along = b.clone().sub(a).normalize(); g(mid.addScaledVector(out, 0.04 * dir), 0.058, 0.17, 0.058, along); });
      } else if (t === "polpacci") { const mid = knee[0].clone().lerp(ank[0], 0.4); g(mid.addScaledVector(bk, 0.03), 0.05, 0.12, 0.05, ank[0].clone().sub(knee[0]).normalize()); }
      else if (t === "petto") [-1, 1].forEach((s) => g(frame.axisPt(0.74).addScaledVector(fwd, 0.07).addScaledVector(lat, s * 0.07), 0.07, 0.06, 0.05));
      else if (t === "schiena") [-1, 1].forEach((s) => g(frame.axisPt(0.64).addScaledVector(bk, 0.07).addScaledVector(lat, s * 0.08), 0.08, 0.1, 0.05));
      else if (t === "spalle") [0, 1].forEach((i) => g(shs[i], 0.065, 0.065, 0.065));
      else if (t === "addome") g(frame.axisPt(0.35).addScaledVector(fwd, 0.08), 0.1, 0.1, 0.05);
      else if (t === "bicipiti" || t === "tricipiti") [0, 1].forEach((i) => g(shs[i].clone().lerp(elb[i], 0.5), 0.045, 0.11, 0.045, elb[i].clone().sub(shs[i]).normalize()));
    });
  }

  /* ---------- scena/camera di una dimostrazione ---------- */
  function makeAnim(id, forThumb) {
    const cfg = I.prep(id); if (!cfg) return null;
    const front = cfg.view === "front", fx = cfg.flip ? -1 : 1;
    const mapper = { front, fx, P: (p, z) => V((p[0] - 120) * S * fx, (270 - p[1]) * S, z) };
    const scene = new T.Scene(); scene.background = bgTexture(cfg.bg || "home"); scene.environment = env;
    const m = materials();
    const floor = new T.Mesh(new T.CircleGeometry(4.5, 48), new T.MeshStandardMaterial({ color: BGS[cfg.bg || "home"].floor, roughness: 0.85, envMapIntensity: 0.3 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const sh = new T.Mesh(new T.CircleGeometry(4.5, 32), new T.ShadowMaterial({ opacity: 0.3 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.002; sh.receiveShadow = true; scene.add(sh);
    scene.add(new T.HemisphereLight(0xffffff, 0x8f95b0, 0.55));
    const key = new T.DirectionalLight(0xfff4e6, 2.2); key.position.set(1.8, 3.4, 2.6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -1.8; key.shadow.camera.right = 1.8; key.shadow.camera.top = 2.2; key.shadow.camera.bottom = -1.2; key.shadow.camera.far = 9; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    scene.add(key);
    const fill = new T.DirectionalLight(0xb8c8ff, 0.7); fill.position.set(-2.4, 1.6, 1.6); scene.add(fill);
    const rim = new T.DirectionalLight(0xffd6e8, 0.9); rim.position.set(-1.2, 2.2, -2.6); scene.add(rim);
    scene.add(buildProps(cfg, m, mapper));
    const fig = buildFigure(cfg); scene.add(fig.root);

    const e = I.extent(cfg);
    const c3 = mapper.P([(e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2 + 8], 0);
    const sizeW = (e.x1 - e.x0) * S + 0.6, sizeH = (e.y1 - e.y0) * S + 0.75;
    const asp = Math.max(0.8, Math.min(1.4, (e.x1 - e.x0 + 60) / (e.y1 - e.y0 + 60)));
    const cam = new T.PerspectiveCamera(30, asp, 0.1, 40);
    return { id, cfg, mapper, scene, cam, fig: fig.root, F: fig.F, c3, sizeW, sizeH, asp, az: front ? 0.42 : 0.62, el: 0.16, drag: 0, dragEl: 0, t0: performance.now() };
  }
  function placeCamera(an, aspect, now) {
    const vfov = an.cam.fov * Math.PI / 180;
    const needH = an.sizeH, needW = an.sizeW;
    const dH = (needH / 2) / Math.tan(vfov / 2), hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect), dW = (needW / 2) / Math.tan(hfov / 2);
    const d = Math.max(dH, dW) * 1.0 + 0.15;
    const sway = an.dragged ? 0 : Math.sin(now / 2400) * 0.18;
    const az = an.az + an.drag + sway, el = an.el + an.dragEl;
    an.cam.aspect = aspect;
    an.cam.position.set(an.c3.x + Math.sin(az) * Math.cos(el) * d, an.c3.y + Math.sin(el) * d + 0.05, an.c3.z + Math.cos(az) * Math.cos(el) * d);
    an.cam.lookAt(an.c3.x, an.c3.y, an.c3.z); an.cam.updateProjectionMatrix();
  }
  function renderTo(an, ctx2d, w, h, now, still) {
    const cfg = an.cfg, sp = I.sample(cfg, still ? null : now);
    updateFigure(an, sp.r, sp.k);
    placeCamera(an, w / h, now);
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    renderer.render(an.scene, an.cam);
    ctx2d.drawImage(renderer.domElement, 0, 0, w, h);
    return sp;
  }
  function dispose(an) {
    an.scene.traverse((o) => { if (o.geometry && !Object.values(geos).includes(o.geometry)) o.geometry.dispose(); });
    an.scene.clear();
  }

  /* ---------- API: mount ---------- */
  function mount3d(container, id) {
    const cfg = I.prep(id);
    const e = I.extent(cfg);
    const asp = Math.max(0.8, Math.min(1.4, (e.x1 - e.x0 + 60) / (e.y1 - e.y0 + 60)));
    container.style.aspectRatio = String(asp);
    const canvas = document.createElement("canvas"); canvas.className = "r3d"; canvas.style.touchAction = "pan-y";
    container.appendChild(canvas);
    const cap = document.createElement("div"); cap.className = "cap"; cap.textContent = (cfg.c && cfg.c[0]) || ""; container.appendChild(cap);
    const hint = document.createElement("div"); hint.className = "rot3d"; hint.textContent = "↻ trascina per ruotare"; container.appendChild(hint);
    const a = { id, canvas, cap, capTxt: cap.textContent, vis: false, an: null, el: canvas, dead: false };
    whenReady(() => {
      if (a.dead) return;
      if (failed) { old.mount(container, id); canvas.remove(); hint.remove(); return; }
      a.an = makeAnim(id); a.ctx = canvas.getContext("2d");
      let down = null;
      canvas.addEventListener("pointerdown", (ev) => { down = { x: ev.clientX, y: ev.clientY, d: a.an.drag, de: a.an.dragEl }; a.an.dragged = true; hint.style.opacity = "0"; canvas.setPointerCapture(ev.pointerId); });
      canvas.addEventListener("pointermove", (ev) => { if (!down) return; a.an.drag = down.d + (ev.clientX - down.x) * 0.012; a.an.dragEl = Math.max(-0.2, Math.min(0.5, down.de + (ev.clientY - down.y) * 0.004)); });
      const up = () => { down = null; };
      canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
      live.add(a);
      if ("IntersectionObserver" in global) io.observe(canvas); else a.vis = true;
      canvas._a = a;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    return a;
  }
  const io = "IntersectionObserver" in global ? new IntersectionObserver((es) => es.forEach((en) => { const a = en.target._a; if (a) a.vis = en.isIntersecting; }), { threshold: 0.05 }) : null;
  let lastT = 0, quality = 2, frames = 0, tAcc = 0;
  function loop(now) {
    raf = 0;
    if (now - lastT >= 28) {
      lastT = now;
      live.forEach((a) => {
        if (!a.vis || !a.an) return;
        const dpr = Math.min(global.devicePixelRatio || 1, quality), r = a.canvas.getBoundingClientRect();
        const w = Math.max(160, Math.round(r.width * dpr)), h = Math.max(160, Math.round(r.height * dpr));
        if (a.canvas.width !== w || a.canvas.height !== h) { a.canvas.width = w; a.canvas.height = h; }
        const tt = performance.now();
        const sp = renderTo(a.an, a.ctx, w, h, global.__rigT != null ? global.__rigT : now, false);
        tAcc += performance.now() - tt; if (++frames >= 40) { if (tAcc / frames > 30 && quality > 0.8) quality = Math.max(0.8, quality - 0.4); frames = 0; tAcc = 0; }
        const t = (a.an.cfg.c && a.an.cfg.c[sp.idx]) || "";
        if (a.capTxt !== t) { a.capTxt = t; a.cap.textContent = t; }
      });
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  function stopAll3d() {
    live.forEach((a) => { a.dead = true; if (io) io.unobserve(a.canvas); if (a.an) dispose(a.an); });
    live.clear();
    old.stopAll();
  }

  /* ---------- API: miniature (render statico in immagine) ---------- */
  const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
  const thumbCache = {};
  function thumb3d(id) {
    if (failed) return old.thumb(id);
    return `<img class="r3t" data-id="${id}" alt="" src="${BLANK}">`;
  }
  let fillT = 0;
  function fillThumbs() {
    fillT = 0;
    const imgs = document.querySelectorAll("img.r3t[data-id]");
    if (!imgs.length) return;
    if (failed) { imgs.forEach((im) => { im.outerHTML = old.thumb(im.dataset.id); }); return; }
    if (!T) return;
    const c1 = cssColor("--c1", ""), key0 = who + c1;
    let budget = 3, more = false;
    imgs.forEach((im) => {
      if (im.dataset.done === key0) return;
      if (!thumbCache[key0 + im.dataset.id] && budget <= 0) { more = true; return; }
      const id = im.dataset.id, ck = key0 + id;
      if (!thumbCache[ck]) {
        const an = makeAnim(id); if (!an) return;
        an.az = 0.5; an.el = 0.1; an.dragged = true;
        const cv = document.createElement("canvas"); cv.width = cv.height = 192; const cx = cv.getContext("2d");
        renderTo(an, cx, 192, 192, 0, true);
        thumbCache[ck] = cv.toDataURL("image/jpeg", 0.88);
        dispose(an); budget--;
      }
      im.src = thumbCache[ck]; im.dataset.done = key0;
    });
    if (more) schedule();
  }
  const schedule = () => { if (!fillT) fillT = setTimeout(() => whenReady(fillThumbs), 30); };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

  Rig.mount = mount3d; Rig.thumb = thumb3d; Rig.stopAll = stopAll3d;
  Rig.refreshThumbs = () => { Object.keys(thumbCache).forEach((k) => delete thumbCache[k]); document.querySelectorAll("img.r3t").forEach((i) => { delete i.dataset.done; }); schedule(); };
})(window);
