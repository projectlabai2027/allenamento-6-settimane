/* ============================================================
   Rig: figura umana animata (SVG) con cinematica inversa a 2 segmenti.
   Rifà i movimenti degli esercizi senza usare riprese reali.
   Coordinate: viewBox 240x300, pavimento a y=270, si guarda verso +x.
   ============================================================ */
(function (global) {
  "use strict";
  const LEN = { torso: 66, thigh: 52, shank: 50, ua: 34, fa: 32 };
  const SX = 22, HX = 11, FLOOR = 270, RAD = Math.PI / 180;

  const PAL = {
    f: { skin: "#f3c9a6", skin2: "#e2b18c", hair: "#f6d24f", hair2: "#e0a92a", pants: "#2a3050", pants2: "#1f2440", shoe: "#fafafc" },
    m: { skin: "#e6b890", skin2: "#d3a07a", hair: "#3b2b23", hair2: "#2a1e18", pants: "#444c68", pants2: "#363d56", shoe: "#f3f3f6" }
  };
  const BG = {
    wall: { wall: "#eceef5", floor: "#86aee0" },
    gym: { wall: "#3a3f54", floor: "#272a38" },
    home: { wall: "#f1ece4", floor: "#d2c8bb" }
  };

  /* ---------- geometria ---------- */
  function ik(o, t, l1, l2, s) {
    const dx = t[0] - o[0], dy = t[1] - o[1];
    let d = Math.hypot(dx, dy);
    d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(l1 + l2 - 0.05, d));
    const base = Math.atan2(dy, dx);
    const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const a = base + s * A;
    return { j: [o[0] + l1 * Math.cos(a), o[1] + l1 * Math.sin(a)], e: [o[0] + d * Math.cos(base), o[1] + d * Math.sin(base)] };
  }
  const f1 = (n) => Math.round(n * 10) / 10;
  const P = (p) => f1(p[0]) + "," + f1(p[1]);
  const ease = (t) => t * t * (3 - 2 * t);

  /* ---------- posa base e risoluzione ---------- */
  const BASE = { hip: [120, 160], lean: 0, nod: 0, arch: 0, lN: [122, 262], lF: [118, 262], kN: -1, kF: -1, aNr: [0, 64], aFr: [0, 64], eN: 1, eF: 1, fN: 0, fF: 0 };
  const B = (o) => Object.assign({}, BASE, o || {});
  const BF = (o) => Object.assign({}, BASE, { lN: [132, 262], lF: [108, 262], kN: -1, kF: 1, aNr: [6, 64], aFr: [-6, 64], eN: -1, eF: 1 }, o || {});

  function resolve(p, view) {
    const lean = p.lean * RAD, u = [Math.sin(lean), -Math.cos(lean)];
    const sh = [p.hip[0] + LEN.torso * u[0], p.hip[1] + LEN.torso * u[1]];
    const front = view === "front";
    const shN = front ? [sh[0] + SX, sh[1]] : sh, shF = front ? [sh[0] - SX, sh[1]] : sh;
    const hipN = front ? [p.hip[0] + HX, p.hip[1]] : p.hip, hipF = front ? [p.hip[0] - HX, p.hip[1]] : p.hip;
    return {
      hip: p.hip, lean: p.lean, nod: p.nod, arch: p.arch, sh, shN, shF, hipN, hipF,
      wrN: p.aN || [shN[0] + p.aNr[0], shN[1] + p.aNr[1]], wrF: p.aF || [shF[0] + p.aFr[0], shF[1] + p.aFr[1]],
      akN: p.lN || [hipN[0] + p.lNr[0], hipN[1] + p.lNr[1]], akF: p.lF || [hipF[0] + p.lFr[0], hipF[1] + p.lFr[1]],
      fN: p.fN, fF: p.fF, kN: p.kN, kF: p.kF, eN: p.eN, eF: p.eF
    };
  }
  function mix(a, b, t) {
    const o = {};
    for (const k in a) {
      const va = a[k], vb = b[k];
      if (Array.isArray(va)) o[k] = va.map((x, i) => x + (vb[i] - x) * t);
      else if (typeof va === "number" && (k === "kN" || k === "kF" || k === "eN" || k === "eF")) o[k] = va;
      else if (typeof va === "number") o[k] = va + (vb - va) * t;
      else o[k] = va;
    }
    return o;
  }

  /* ---------- disegno ---------- */
  const ln = (p, q, w, col, op) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-width="${w}" stroke-linecap="round" style="stroke:${col}"${op ? ` opacity="${op}"` : ""}/>`;
  const circ = (p, r, col) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" style="fill:${col}"/>`;

  function shoe(a, ang, pal, far) {
    const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD);
    const h = [a[0] - 5 * c, a[1] - 5 * s + 3], t = [a[0] + 20 * c, a[1] + 20 * s + 3];
    return ln(h, t, 9, pal.shoe, far ? 0.88 : 0) + ln([h[0], h[1] + 4], [t[0], t[1] + 4], 2, "#b8bccc", far ? 0.8 : 0);
  }
  function db(p, kind) {
    if (kind === "front") return `<rect x="${f1(p[0] - 13)}" y="${f1(p[1] - 9)}" width="7" height="18" rx="2.5" fill="#2c2c38"/><rect x="${f1(p[0] + 6)}" y="${f1(p[1] - 9)}" width="7" height="18" rx="2.5" fill="#2c2c38"/><rect x="${f1(p[0] - 7)}" y="${f1(p[1] - 2)}" width="14" height="4" fill="#9a9ab0"/>`;
    return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="9.5" fill="#2c2c38"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.6" fill="#9a9ab0"/>`;
  }

  function propsSVG(list) {
    let s = "";
    (list || []).forEach((o) => {
      if (o.t === "bench") {
        const h = o.h || 14;
        s += `<rect x="${o.x + 8}" y="${o.y + h - 2}" width="8" height="${FLOOR - o.y - h + 2}" rx="2" fill="#30333f"/><rect x="${o.x + o.w - 16}" y="${o.y + h - 2}" width="8" height="${FLOOR - o.y - h + 2}" rx="2" fill="#30333f"/>`;
        s += `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${h}" rx="6" fill="#4a5066"/><rect x="${o.x + 4}" y="${o.y + 2}" width="${o.w - 8}" height="3" rx="1.5" fill="#6a7190"/>`;
      } else if (o.t === "sofa") {
        s += `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${FLOOR - o.y}" rx="14" fill="#8c3254"/><rect x="${o.x}" y="${o.y}" width="${o.w}" height="10" rx="5" fill="#a64468"/>`;
      } else if (o.t === "chair") {
        s += `<rect x="${o.x}" y="${o.y}" width="9" height="${FLOOR - o.y}" rx="3" fill="#3a3d4d"/><rect x="${o.x - 26}" y="${o.y + 52}" width="35" height="8" rx="3" fill="#3a3d4d"/><rect x="${o.x - 26}" y="${o.y + 52}" width="6" height="${FLOOR - o.y - 52}" rx="2" fill="#3a3d4d"/>`;
      } else if (o.t === "mat") {
        s += `<rect x="${o.x}" y="${FLOOR - 3}" width="${o.w}" height="6" rx="3" fill="#6f58c9"/>`;
      }
    });
    return s;
  }

  function wallBars() {
    let s = `<rect x="52" y="40" width="136" height="230" fill="#e2e5ee"/>`;
    s += `<rect x="52" y="40" width="7" height="230" fill="#c99a63"/><rect x="181" y="40" width="7" height="230" fill="#c99a63"/><rect x="116" y="40" width="7" height="230" fill="#c99a63"/>`;
    for (let y = 52; y < 270; y += 15) s += `<rect x="52" y="${y}" width="136" height="4" rx="2" fill="#d9ad76"/>`;
    return s;
  }

  function head(c, dirAng, who, view, pal) {
    const a = dirAng * RAD, hd = [Math.sin(a), -Math.cos(a)], fc = [Math.cos(a), Math.sin(a)];
    let s = "";
    if (view === "front") {
      if (who === "f") s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + 2)}" rx="19" ry="21" style="fill:${pal.hair}"/><rect x="${f1(c[0] - 21)}" y="${f1(c[1] - 2)}" width="10" height="46" rx="5" style="fill:${pal.hair}"/><rect x="${f1(c[0] + 11)}" y="${f1(c[1] - 2)}" width="10" height="46" rx="5" style="fill:${pal.hair}"/>`;
      else s += `<circle cx="${f1(c[0])}" cy="${f1(c[1] - 2)}" r="17.5" style="fill:${pal.hair}"/>`;
      s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + 1)}" rx="14" ry="15.5" style="fill:${pal.skin}"/>`;
      s += `<path d="M ${f1(c[0] - 15)} ${f1(c[1] - 3)} Q ${f1(c[0])} ${f1(c[1] - 24)} ${f1(c[0] + 15)} ${f1(c[1] - 3)} Q ${f1(c[0])} ${f1(c[1] - 10)} ${f1(c[0] - 15)} ${f1(c[1] - 3)} Z" style="fill:${pal.hair}"/>`;
      s += circ([c[0] - 5, c[1] + 1], 1.7, "#2a2a35") + circ([c[0] + 5, c[1] + 1], 1.7, "#2a2a35");
      return s;
    }
    // profilo
    const back = [c[0] - fc[0] * 4 + hd[0] * 2, c[1] - fc[1] * 4 + hd[1] * 2];
    if (who === "f") {
      const t0 = [c[0] - fc[0] * 13 + hd[0] * 4, c[1] - fc[1] * 13 + hd[1] * 4];
      const t1 = [c[0] - fc[0] * 31 + hd[0] * 2, c[1] - fc[1] * 31 + 20];
      const ctrl = [c[0] - fc[0] * 28 + hd[0] * 12, c[1] - fc[1] * 28 + hd[1] * 12];
      s += `<path d="M ${P(t0)} Q ${P(ctrl)} ${P(t1)}" fill="none" stroke-width="9" stroke-linecap="round" style="stroke:${pal.hair2}"/>`;
    }
    s += circ(back, 16.5, who === "f" ? pal.hair : pal.hair2);
    s += circ([c[0] + fc[0] * 2, c[1] + fc[1] * 2], 14.6, pal.skin);
    s += circ([c[0] + fc[0] * 6.5 - hd[0] * 1, c[1] + fc[1] * 6.5 - hd[1] * 1], 1.7, "#2a2a35");
    // frangia
    s += `<path d="M ${P([c[0] - fc[0] * 12 + hd[0] * 6, c[1] - fc[1] * 12 + hd[1] * 6])} Q ${P([c[0] + hd[0] * 19, c[1] + hd[1] * 19])} ${P([c[0] + fc[0] * 12 + hd[0] * 7, c[1] + fc[1] * 12 + hd[1] * 7])}" fill="none" stroke-width="5" stroke-linecap="round" style="stroke:${who === "f" ? pal.hair : pal.hair2}"/>`;
    return s;
  }

  function figure(r, cfg, who) {
    const pal = PAL[who], front = cfg.view === "front";
    let s = "";
    const topCol = "var(--c1)";
    // gambe
    const kF = ik(r.hipF, r.akF, LEN.thigh, LEN.shank, r.kF), kN = ik(r.hipN, r.akN, LEN.thigh, LEN.shank, r.kN);
    const eF = ik(r.shF, r.wrF, LEN.ua, LEN.fa, r.eF), eN = ik(r.shN, r.wrN, LEN.ua, LEN.fa, r.eN);
    const leg = (hp, k, far) => ln(hp, k.j, 17, far ? pal.pants2 : pal.pants) + ln(k.j, k.e, 13.5, far ? pal.pants2 : pal.pants);
    const arm = (sp, k, far) => ln(sp, k.j, 10.5, far ? pal.skin2 : pal.skin) + ln(k.j, k.e, 8.5, far ? pal.skin2 : pal.skin) + circ(k.e, 5, far ? pal.skin2 : pal.skin);
    const dbF = cfg.dbs === "both" ? db(eF.e, front ? "front" : "side") : "";
    const dbN = cfg.dbs === "both" || cfg.dbs === "near" ? db(eN.e, front ? "front" : "side") : "";

    if (!front) {
      const hair = who;
      s += arm(r.shF, eF, true) + dbF;
      s += leg(r.hipF, kF, true) + shoe(kF.e, r.fF, pal, true);
      // busto
      const nx = Math.cos(r.lean * RAD), ny = Math.sin(r.lean * RAD);
      const mid = [(r.hip[0] + r.sh[0]) / 2 + nx * r.arch, (r.hip[1] + r.sh[1]) / 2 + ny * r.arch];
      s += `<path d="M ${P(r.hip)} Q ${P(mid)} ${P(r.sh)}" fill="none" stroke-width="31" stroke-linecap="round" style="stroke:${topCol}"/>`;
      s += circ(r.hip, 13, pal.pants);
      const ha = r.lean + r.nod, hd = [Math.sin(ha * RAD), -Math.cos(ha * RAD)];
      const hc = [r.sh[0] + hd[0] * 27, r.sh[1] + hd[1] * 27];
      s += ln(r.sh, [r.sh[0] + hd[0] * 14, r.sh[1] + hd[1] * 14], 9, pal.skin);
      s += head(hc, ha, hair, "side", pal);
      s += leg(r.hipN, kN, false) + shoe(kN.e, r.fN, pal, false);
      s += arm(r.shN, eN, false) + dbN;
    } else {
      s += leg(r.hipF, kF, true) + shoe2(kF.e, -1, pal) + leg(r.hipN, kN, false) + shoe2(kN.e, 1, pal);
      s += `<line x1="${f1(r.hip[0])}" y1="${f1(r.hip[1])}" x2="${f1(r.sh[0])}" y2="${f1(r.sh[1])}" stroke-width="40" stroke-linecap="round" style="stroke:${topCol}"/>`;
      s += `<rect x="${f1(r.hip[0] - 22)}" y="${f1(r.hip[1] - 6)}" width="44" height="22" rx="10" style="fill:${pal.pants}"/>`;
      const ha = r.lean + r.nod, hd = [Math.sin(ha * RAD), -Math.cos(ha * RAD)];
      const hc = [r.sh[0] + hd[0] * 27, r.sh[1] + hd[1] * 27];
      s += ln(r.sh, [r.sh[0] + hd[0] * 14, r.sh[1] + hd[1] * 14], 11, pal.skin);
      s += head(hc, ha, who, "front", pal);
      s += circ(r.shF, 10, topCol) + circ(r.shN, 10, topCol);
      s += arm(r.shF, eF, false) + dbF + arm(r.shN, eN, false) + dbN;
    }
    return s;
  }
  function shoe2(a, side, pal) {
    return `<ellipse cx="${f1(a[0] + side * 3)}" cy="${f1(a[1] + 4)}" rx="10" ry="5.5" style="fill:${pal.shoe}"/>`;
  }

  function frameSVG(r, cfg, who) {
    const bg = BG[cfg.bg || "home"];
    let s = `<rect width="240" height="300" style="fill:${bg.wall}"/><rect y="${FLOOR - 1}" width="240" height="31" style="fill:${bg.floor}"/>`;
    if (cfg.bg === "wall") s += wallBars();
    s += `<g${cfg.flip ? ' transform="translate(240,0) scale(-1,1)"' : ""}>${propsSVG(cfg.props)}`;
    if (cfg.band) {
      const kN = r.akN, kF = r.akF;
      s += ln([kF[0], kF[1] - 8], [kN[0], kN[1] - 8], 4, "#e0457b");
    }
    s += figure(r, cfg, who) + "</g>";
    return s;
  }

  /* ---------- libreria esercizi ---------- */
  const X = {};
  const T = (a) => a; // segnaposto
  const stand = (o) => B(o);

  /* ---- riscaldamento: mobilità lower ---- */
  X.calci = { view: "side", bg: "wall", ms: 700, keys: [
    B({ lN: [217, 186], fN: 20, aNr: [-8, 54], aFr: [-8, 54] }),
    B({ lN: [88, 254], fN: 22, aNr: [-8, 54], aFr: [-8, 54] })] };
  const QUAD = { hip: [172, 200], lean: -90, lN: [222, 258], lF: [218, 258], kN: 1, kF: 1, aN: [108, 262], aF: [102, 262], eN: -1, eF: -1, fN: 0, fF: 0 };
  X.gatto = { view: "side", bg: "wall", ms: 1200, keys: [
    B(Object.assign({}, QUAD, { arch: 16, nod: -38 })),
    B(Object.assign({}, QUAD, { arch: -14, nod: 32 }))] };
  X.seduta = { view: "side", bg: "wall", ms: 900, keys: [
    B({ hip: [105, 252], lean: 8, lN: [152, 262], lF: [182, 262], aN: [88, 262], aF: [84, 262], eN: 1, eF: 1 }),
    B({ hip: [105, 252], lean: 8, lN: [186, 262], lF: [150, 262], aN: [88, 262], aF: [84, 262], eN: 1, eF: 1 })] };
  X.squat = { view: "side", bg: "wall", ms: 900, keys: [
    B({ aNr: [30, 18], aFr: [30, 18] }),
    B({ hip: [98, 228], lean: 28, lN: [128, 262], lF: [122, 262], aNr: [30, 20], aFr: [30, 20] })] };
  X.affondo_basso = { view: "side", bg: "wall", ms: 1000, keys: [
    B({ hip: [112, 205], lean: 0, lN: [168, 262], lF: [48, 262], kF: -1, fF: 70, aNr: [34, 12], aFr: [34, 12] }),
    B({ hip: [112, 205], lean: 6, lN: [168, 262], lF: [48, 262], kF: -1, fF: 70, aNr: [-8, -62], aFr: [34, 14] })] };
  X.crunch = { view: "side", bg: "wall", ms: 900, props: [{ t: "mat", x: 20, w: 200 }], keys: [
    B({ hip: [100, 255], lean: 90, nod: 0, lN: [60, 262], lF: [66, 262], kN: 1, kF: 1, aN: [118, 238], aF: [112, 240], eN: -1, eF: -1 }),
    B({ hip: [100, 255], lean: 72, nod: -8, lN: [60, 262], lF: [66, 262], kN: 1, kF: 1, aN: [108, 228], aF: [102, 230], eN: -1, eF: -1 })] };

  /* ---- riscaldamento: mobilità upper ---- */
  X.spalle = { view: "side", bg: "wall", ms: 800, keys: [
    B({ aNr: [10, 6], aFr: [12, 6], eN: 1, eF: 1 }),
    B({ aNr: [10, -4], aFr: [12, -4], eN: -1, eF: -1 })] };
  X.apertura = { view: "front", bg: "wall", ms: 900, keys: [
    BF({ aNr: [4, 64], aFr: [-4, 64] }),
    BF({ aNr: [66, 0], aFr: [-66, 0], eN: 1, eF: -1 }),
    BF({ aNr: [40, -56], aFr: [-40, -56], eN: 1, eF: -1 }),
    BF({ aNr: [66, 0], aFr: [-66, 0], eN: 1, eF: -1 })] };
  X.wall = { view: "front", bg: "wall", ms: 900, keys: [
    BF({ aNr: [38, -50], aFr: [-38, -50], eN: 1, eF: -1 }),
    BF({ aNr: [14, -64], aFr: [-14, -64], eN: 1, eF: -1 })] };
  X.swing = { view: "front", bg: "wall", ms: 800, keys: [
    BF({ aNr: [-34, 14], aFr: [34, 14], eN: 1, eF: -1 }),
    BF({ aNr: [66, -6], aFr: [-66, -6], eN: 1, eF: -1 })] };
  X.wgs = { view: "side", bg: "wall", ms: 1100, keys: [
    B({ hip: [105, 225], lean: 62, nod: -12, lN: [172, 262], lF: [14, 250], kF: -1, fF: 60, aN: [168, 262], aF: [152, 262], eN: 1, eF: 1 }),
    B({ hip: [105, 222], lean: 50, nod: -4, lN: [172, 262], lF: [14, 248], kF: -1, fF: 60, aN: [150, 112], aF: [152, 262], eN: 1, eF: 1 })] };

  /* ---- esercizi principali (Martina) ---- */
  X.bridge = { view: "side", bg: "gym", ms: 1000, props: [{ t: "mat", x: 20, w: 200 }], keys: [
    B({ hip: [100, 255], lean: 90, nod: 0, lN: [62, 262], lF: [66, 262], kN: 1, kF: 1, aN: [124, 262], aF: [118, 262], eN: 1, eF: 1 }),
    B({ hip: [108, 212], lean: 130, nod: -40, lN: [62, 262], lF: [66, 262], kN: 1, kF: 1, aN: [124, 262], aF: [118, 262], eN: 1, eF: 1 })] };
  X.kas = { view: "side", bg: "home", ms: 1000, props: [{ t: "sofa", x: 160, w: 70, y: 212 }], dbs: "near", keys: [
    B({ hip: [112, 250], lean: 55, nod: -25, lN: [70, 262], lF: [76, 262], kN: 1, kF: 1, aN: [116, 236], aF: [112, 238], eN: -1, eF: -1 }),
    B({ hip: [108, 206], lean: 90, nod: -20, lN: [70, 262], lF: [76, 262], kN: 1, kF: 1, aN: [112, 190], aF: [108, 192], eN: -1, eF: -1 })] };
  X.plank = { view: "side", bg: "home", ms: 1400, props: [{ t: "mat", x: 10, w: 220 }], keys: [
    B({ hip: [118, 232], lean: 84, nod: -4, lN: [26, 258], lF: [30, 258], kN: -1, kF: -1, aN: [196, 262], aF: [190, 262], eN: 1, eF: 1, fN: 70, fF: 70 }),
    B({ hip: [118, 229], lean: 83, nod: -4, lN: [26, 258], lF: [30, 258], kN: -1, kF: -1, aN: [196, 262], aF: [190, 262], eN: 1, eF: 1, fN: 70, fF: 70 })] };
  X.rem_panca = { view: "side", bg: "gym", ms: 900, props: [{ t: "bench", x: 40, w: 125, y: 214 }], dbs: "near", keys: [
    B({ hip: [82, 172], lean: 80, nod: -18, lN: [44, 262], lF: [46, 210], kN: -1, kF: -1, aN: [150, 222], aF: [150, 210], eN: 1, eF: 1, fN: 30 }),
    B({ hip: [82, 172], lean: 80, nod: -18, lN: [44, 262], lF: [46, 210], kN: -1, kF: -1, aN: [124, 168], aF: [150, 210], eN: 1, eF: 1, fN: 30 })] };
  X.stacchi_a = { view: "side", bg: "home", ms: 1100, dbs: "near", keys: [
    B({ hip: [126, 160], lean: 0, lN: [128, 262], lF: [124, 262], aNr: [4, 64], aFr: [4, 64] }),
    B({ hip: [130, 172], lean: 72, lN: [128, 262], lF: [32, 182], kF: -1, aNr: [2, 66], aFr: [2, 66], fF: 30 })] };
  X.press = { view: "side", bg: "gym", ms: 900, dbs: "both", keys: [
    B({ aNr: [16, -10], aFr: [14, -10], eN: 1, eF: 1 }),
    B({ aNr: [4, -64], aFr: [2, -64], eN: 1, eF: 1 })] };
  X.kick = { view: "side", bg: "home", ms: 800, props: [{ t: "chair", x: 190, y: 160 }], band: true, keys: [
    B({ hip: [104, 170], lean: 55, nod: -15, lN: [108, 262], lF: [100, 262], aN: [190, 168], aF: [186, 170], eN: 1, eF: 1 }),
    B({ hip: [104, 170], lean: 55, nod: -15, lN: [26, 226], lF: [100, 262], aN: [190, 168], aF: [186, 170], eN: 1, eF: 1, fN: 40 })] };
  X.rem_gym = { view: "side", bg: "gym", ms: 900, dbs: "both", keys: [
    B({ hip: [105, 172], lean: 62, nod: -14, lN: [120, 262], lF: [114, 262], aNr: [8, 66], aFr: [6, 66], eN: 1, eF: 1 }),
    B({ hip: [105, 172], lean: 62, nod: -14, lN: [120, 262], lF: [114, 262], aNr: [-16, 24], aFr: [-18, 26], eN: 1, eF: 1 })] };
  X.stacchi_b = { view: "side", bg: "gym", ms: 1100, dbs: "both", keys: [
    B({ aNr: [4, 64], aFr: [2, 64] }),
    B({ hip: [98, 170], lean: 70, lN: [128, 262], lF: [124, 262], aNr: [4, 66], aFr: [2, 66] })] };
  X.affondi = { view: "side", bg: "gym", ms: 1000, dbs: "both", keys: [
    B({ hip: [110, 168], lean: 0, lN: [150, 262], lF: [70, 260], fF: 50, aNr: [4, 64], aFr: [2, 64] }),
    B({ hip: [110, 226], lean: 0, lN: [150, 262], lF: [70, 260], fF: 50, aNr: [4, 64], aFr: [2, 64] })] };
  X.french = { view: "side", bg: "gym", ms: 900, props: [{ t: "bench", x: 62, w: 110, y: 238, h: 14 }], dbs: "near", keys: [
    B({ hip: [112, 225], lean: 0, lN: [170, 262], lF: [162, 262], aN: [112, 126], aF: [150, 214], eN: 1, eF: 1 }),
    B({ hip: [112, 225], lean: 0, nod: 0, lN: [170, 262], lF: [162, 262], aN: [104, 142], aF: [150, 214], eN: -1, eF: 1 })] };

  /* ---- alzate laterali ---- */
  X.alzate = { view: "front", bg: "home", ms: 1000, dbs: "both", keys: [
    BF({ aNr: [8, 64], aFr: [-8, 64] }),
    BF({ aNr: [64, -6], aFr: [-64, -6] })] };

  /* ---- esercizi aggiuntivi (piano di Lorenzo) ---- */
  X.deadbug = { view: "side", bg: "home", ms: 1000, props: [{ t: "mat", x: 10, w: 220 }], keys: [
    B({ hip: [100, 255], lean: 90, lN: [128, 205], lF: [128, 205], kN: 1, kF: 1, aN: [172, 192], aF: [172, 192], eN: 1, eF: 1, nod: 0 }),
    B({ hip: [100, 255], lean: 90, lN: [128, 205], lF: [26, 256], kN: 1, kF: 1, aN: [172, 192], aF: [236, 258], eN: 1, eF: 1, nod: 0 })] };
  X.goblet = { view: "side", bg: "gym", ms: 1000, dbs: "near", keys: [
    B({ aNr: [28, 16], aFr: [28, 16] }),
    B({ hip: [98, 228], lean: 28, lN: [128, 262], lF: [122, 262], aNr: [28, 18], aFr: [28, 18] })] };
  X.benchpress = { view: "side", bg: "gym", ms: 1000, dbs: "both", props: [{ t: "bench", x: 40, w: 170, y: 236, h: 16 }], keys: [
    B({ hip: [100, 224], lean: 90, nod: 0, lN: [72, 262], lF: [80, 262], kN: 1, kF: 1, aNr: [-2, -34], aFr: [-2, -34], eN: 1, eF: 1 }),
    B({ hip: [100, 224], lean: 90, nod: 0, lN: [72, 262], lF: [80, 262], kN: 1, kF: 1, aNr: [0, -64], aFr: [0, -64], eN: 1, eF: 1 })] };
  X.curl = { view: "side", bg: "gym", ms: 800, dbs: "both", keys: [
    B({ aNr: [2, 64], aFr: [2, 64], eN: 1, eF: 1 }),
    B({ aNr: [26, 18], aFr: [2, 64], eN: 1, eF: 1 }),
    B({ aNr: [2, 64], aFr: [2, 64], eN: 1, eF: 1 }),
    B({ aNr: [2, 64], aFr: [26, 18], eN: 1, eF: 1 })] };
  X.bulgaro = { view: "side", bg: "gym", ms: 1100, dbs: "both", props: [{ t: "bench", x: 8, w: 76, y: 220, h: 14 }], keys: [
    B({ hip: [122, 166], lean: 0, lN: [162, 262], lF: [64, 214], kN: -1, kF: -1, fF: 80, aNr: [4, 64], aFr: [2, 64] }),
    B({ hip: [122, 214], lean: 6, lN: [162, 262], lF: [64, 214], kN: -1, kF: -1, fF: 80, aNr: [4, 64], aFr: [2, 64] })] };
  X.pushup = { view: "side", bg: "gym", ms: 1000, props: [{ t: "bench", x: -2, w: 50, y: 222, h: 16 }], keys: [
    B({ hip: [112, 203], lean: 88, nod: -4, lN: [10, 210], lF: [10, 210], kN: -1, kF: -1, aN: [178, 262], aF: [172, 262], eN: 1, eF: 1, fN: 80, fF: 80 }),
    B({ hip: [114, 228], lean: 98, nod: -6, lN: [10, 210], lF: [10, 210], kN: -1, kF: -1, aN: [178, 262], aF: [172, 262], eN: 1, eF: 1, fN: 80, fF: 80 })] };
  X.hipthrust = { view: "side", bg: "gym", ms: 1000, dbs: "near", props: [{ t: "bench", x: 150, w: 86, y: 218, h: 16 }], keys: [
    B({ hip: [121, 248], lean: 55, nod: -22, lN: [76, 262], lF: [82, 262], kN: 1, kF: 1, aN: [126, 232], aF: [120, 234], eN: -1, eF: -1 }),
    B({ hip: [112, 204], lean: 90, nod: -22, lN: [76, 262], lF: [82, 262], kN: 1, kF: 1, aN: [118, 188], aF: [112, 190], eN: -1, eF: -1 })] };

  /* ---------- motore di animazione ---------- */
  let WHO = "f";
  const live = new Set();
  let raf = 0;

  function prep(id) {
    const cfg = X[id]; if (!cfg) return null;
    if (!cfg._r) cfg._r = cfg.keys.map((k) => resolve(k, cfg.view));
    return cfg;
  }
  function svgFor(id, tm) {
    const cfg = prep(id); if (!cfg) return "";
    const n = cfg._r.length, ms = cfg.ms || 900;
    let r;
    if (tm == null) r = cfg._r[0];
    else {
      const T0 = tm % (n * ms), i = Math.floor(T0 / ms), fr = (T0 % ms) / ms;
      r = mix(cfg._r[i], cfg._r[(i + 1) % n], ease(Math.min(1, fr / 0.8)));
    }
    return frameSVG(r, cfg, WHO);
  }
  function loop(now) {
    raf = 0;
    live.forEach((a) => { if (a.vis) a.g.innerHTML = svgFor(a.id, now); });
    if (live.size) raf = requestAnimationFrame(loop);
  }
  const io = "IntersectionObserver" in global ? new IntersectionObserver((es) => es.forEach((e) => { const a = e.target._rig; if (a) a.vis = e.isIntersecting; }), { threshold: 0.05 }) : null;

  function mount(container, id) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    const cfg = prep(id);
    let asp = 0.8;
    if (cfg) { const e = extent(cfg); asp = Math.max(0.8, Math.min(1.4, (e.x1 - e.x0 + 60) / (e.y1 - e.y0 + 60))); }
    svg.setAttribute("viewBox", cfg ? viewBox(cfg, asp, 200) : "0 0 240 300"); svg.setAttribute("class", "rig");
    container.style.aspectRatio = String(asp);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    const g = document.createElementNS(NS, "g"); svg.appendChild(g);
    g.innerHTML = svgFor(id, null);
    container.appendChild(svg);
    const a = { id, g, vis: true, el: svg };
    svg._rig = a; live.add(a);
    if (io) { a.vis = false; io.observe(svg); }
    if (!raf) raf = requestAnimationFrame(loop);
    return a;
  }
  function stopAll() { live.forEach((a) => { if (io) io.unobserve(a.el); }); live.clear(); }
  function extent(cfg) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    cfg._r.forEach((q) => {
      const hd = [Math.sin((q.lean + q.nod) * RAD), -Math.cos((q.lean + q.nod) * RAD)];
      const pts = [q.hip, q.sh, q.shN, q.shF, q.wrN, q.wrF, q.akN, q.akF,
        ik(q.hipN, q.akN, LEN.thigh, LEN.shank, q.kN).j, ik(q.hipF, q.akF, LEN.thigh, LEN.shank, q.kF).j,
        [q.sh[0] + hd[0] * 27, q.sh[1] + hd[1] * 27]];
      pts.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    });
    (cfg.props || []).forEach((o) => { if (o.t === "bench" || o.t === "sofa" || o.t === "chair") { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x + (o.w || 10)); y0 = Math.min(y0, o.y); } });
    y1 = Math.max(y1, 266);
    return { x0, y0, x1, y1 };
  }
  function viewBox(cfg, aspect, minW) {
    const e = extent(cfg), pad = 30;
    let w = e.x1 - e.x0 + 2 * pad, h = e.y1 - e.y0 + 2 * pad;
    if (w / h < aspect) w = h * aspect; else h = w / aspect;
    if (w < minW) { w = minW; h = w / aspect; }
    if (w > 240) { w = 240; h = w / aspect; }
    if (h > 300) { h = 300; w = h * aspect; }
    const cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
    const x = Math.max(0, Math.min(240 - w, cx - w / 2)), y = Math.max(0, Math.min(300 - h, cy - h / 2));
    return [x, y, w, h].map(f1).join(" ");
  }
  function thumb(id) {
    const cfg = prep(id); if (!cfg) return "";
    return `<svg viewBox="${viewBox(cfg, 1, 170)}" class="rig" preserveAspectRatio="xMidYMid slice">${svgFor(id, null)}</svg>`;
  }

  global.Rig = { mount, stopAll, thumb, has: (id) => !!X[id], ids: () => Object.keys(X), setWho: (w) => { WHO = w === "m" ? "m" : "f"; }, svgFor, _X: X };
})(window);
