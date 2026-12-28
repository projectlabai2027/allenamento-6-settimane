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
  const BASE = { face: 1, hip: [120, 160], lean: 0, nod: 0, arch: 0, lN: [122, 262], lF: [118, 262], kN: -1, kF: -1, aNr: [0, 64], aFr: [0, 64], eN: 1, eF: 1, fN: 0, fF: 0 };
  const B = (o) => Object.assign({}, BASE, o || {});
  const BF = (o) => Object.assign({}, BASE, { lN: [132, 262], lF: [108, 262], kN: -1, kF: 1, aNr: [6, 64], aFr: [-6, 64], eN: -1, eF: 1 }, o || {});

  /* piede a terra (caviglia vicino al pavimento): scarpa piatta, mai inclinata */
  const flat = (a, ank) => (ank[1] >= 256 && Math.abs(a) <= 35 ? 0 : a);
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
      fN: flat(p.fN, p.lN || [0, hipN[1] + p.lNr[1]]), fF: flat(p.fF, p.lF || [0, hipF[1] + p.lFr[1]]), kN: p.kN, kF: p.kF, eN: p.eN, eF: p.eF, face: p.face
    };
  }
  function mix(a, b, t) {
    const o = {};
    for (const k in a) {
      const va = a[k], vb = b[k];
      if (Array.isArray(va)) o[k] = va.map((x, i) => x + (vb[i] - x) * t);
      else if (typeof va === "number" && (k === "kN" || k === "kF" || k === "eN" || k === "eF" || k === "face")) o[k] = va;
      else if (typeof va === "number") o[k] = va + (vb - va) * t;
      else o[k] = va;
    }
    return o;
  }

  /* ---------- disegno (figura realistica) ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a) => { const d = Math.hypot(a[0], a[1]) || 1; return [a[0] / d, a[1] / d]; };
  const lerpN = (a, b, t) => a + (b - a) * t;
  const ln = (p, q, w, col, op) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-width="${w}" stroke-linecap="round" style="stroke:${col}"${op ? ` opacity="${op}"` : ""}/>`;
  const circ = (p, r, col) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" style="fill:${col}"/>`;

  const PL = {
    f: { skin: "#f1c4a0", skin2: "#dca682", skin3: "#c98f6c", hair: "#f4d05a", hair2: "#d9a21f", hair3: "#fbe596", top: "var(--c1)", top2: "var(--c2)", pants: "#232a49", pants2: "#191f38", shoe: "#fafafc", shoe2: "#d9dbe6", lip: "#c4605f" },
    m: { skin: "#e2b08a", skin2: "#cf9a72", skin3: "#bb865f", hair: "#3a2a22", hair2: "#261b16", hair3: "#5a443a", top: "var(--c1)", top2: "var(--c2)", pants: "#3b4260", pants2: "#2b3149", shoe: "#f2f2f6", shoe2: "#d2d4e0", lip: "#b86a62" }
  };

  function smoothPath(pts) {
    const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = "M " + P(m(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) d += " Q " + P(pts[i]) + " " + P(m(pts[i], pts[(i + 1) % n]));
    return d + " Z";
  }
  const shape = (pts, col, extra) => `<path d="${smoothPath(pts)}" style="fill:${col}"${extra || ""}/>`;

  function taper(p, q, r1, r2, col, hl) {
    const u = unit(sub(q, p)), n = [-u[1], u[0]];
    const A = add(p, mul(n, r1)), B = add(q, mul(n, r2)), C = sub(q, mul(n, r2)), D = sub(p, mul(n, r1));
    let s = `<path d="M ${P(A)} L ${P(B)} L ${P(C)} L ${P(D)} Z" style="fill:${col}"/>` + circ(p, r1, col) + circ(q, r2, col);
    if (hl) {
      let hn = n; if (hn[1] > 0.15 || (Math.abs(hn[1]) <= 0.15 && hn[0] > 0)) hn = mul(n, -1);
      s += `<line x1="${f1(p[0] + hn[0] * r1 * 0.45)}" y1="${f1(p[1] + hn[1] * r1 * 0.45)}" x2="${f1(q[0] + hn[0] * r2 * 0.45)}" y2="${f1(q[1] + hn[1] * r2 * 0.45)}" stroke-width="${f1(Math.max(1.6, r2 * 0.5))}" stroke-linecap="round" stroke="#fff" opacity=".2"/>`;
    }
    return s;
  }

  /* ---- scarpa ---- */
  function shoeSVG(a, ang, pal, far) {
    const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), dir = [c, s], nr = [-s, c];
    const heel = add(a, add(mul(dir, -6.5), mul(nr, 1.5))), toe = add(a, add(mul(dir, 21), mul(nr, 2)));
    const upper = far ? pal.shoe2 : pal.shoe;
    let o = taper(heel, toe, 6, 4.3, upper, false);
    o += ln(add(heel, mul(nr, 5.3)), add(toe, mul(nr, 4.5)), 3.6, far ? "#a9acc0" : "#c9cce0");
    o += ln(add(a, add(mul(dir, 1), mul(nr, -1))), add(a, add(mul(dir, 11), mul(nr, 1.5))), 2.2, "var(--c1)");
    o += ln(add(a, add(mul(dir, 6), mul(nr, -3.5))), add(a, add(mul(dir, 13), mul(nr, -1.5))), 1.1, "#9ea2b8");
    return o;
  }

  function dumbbell(p, kind) {
    if (kind === "front") return `<rect x="${f1(p[0] - 13)}" y="${f1(p[1] - 9)}" width="7" height="18" rx="2.5" fill="#262631"/><rect x="${f1(p[0] + 6)}" y="${f1(p[1] - 9)}" width="7" height="18" rx="2.5" fill="#262631"/><rect x="${f1(p[0] - 7)}" y="${f1(p[1] - 2)}" width="14" height="4" rx="1.5" fill="#a5a7b8"/>`;
    return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="9.6" fill="#262631"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6.6" fill="#33333f"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3" fill="#a5a7b8"/>`;
  }

  function propsSVG(list) {
    let s = "";
    (list || []).forEach((o) => {
      if (o.t === "bench") {
        const h = o.h || 14;
        s += `<rect x="${o.x + 8}" y="${o.y + h - 2}" width="8" height="${FLOOR - o.y - h + 2}" rx="2" fill="#262935"/><rect x="${o.x + o.w - 16}" y="${o.y + h - 2}" width="8" height="${FLOOR - o.y - h + 2}" rx="2" fill="#262935"/>`;
        s += `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${h}" rx="6" fill="#3c4157"/><rect x="${o.x + 4}" y="${o.y + 2}" width="${o.w - 8}" height="3.4" rx="1.7" fill="#6d7497"/>`;
      } else if (o.t === "sofa") {
        s += `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${FLOOR - o.y}" rx="14" fill="#7d2b4b"/><rect x="${o.x}" y="${o.y}" width="${o.w}" height="11" rx="5.5" fill="#9b4066"/>`;
      } else if (o.t === "chair") {
        s += `<rect x="${o.x}" y="${o.y}" width="9" height="${FLOOR - o.y}" rx="3" fill="#2f3342"/><rect x="${o.x - 26}" y="${o.y + 52}" width="35" height="8" rx="3" fill="#2f3342"/><rect x="${o.x - 26}" y="${o.y + 52}" width="6" height="${FLOOR - o.y - 52}" rx="2" fill="#2f3342"/>`;
      } else if (o.t === "mat") {
        s += `<rect x="${o.x}" y="${FLOOR - 3}" width="${o.w}" height="7" rx="3.5" fill="#6f58c9"/><rect x="${o.x + 3}" y="${FLOOR - 3}" width="${o.w - 6}" height="2" rx="1" fill="#9a88e6" opacity=".8"/>`;
      }
    });
    return s;
  }
  function wallBars() {
    let s = `<rect x="52" y="40" width="136" height="230" fill="#dfe2ec"/>`;
    s += `<rect x="52" y="40" width="7" height="230" fill="#b98550"/><rect x="181" y="40" width="7" height="230" fill="#b98550"/><rect x="116" y="40" width="7" height="230" fill="#b98550"/>`;
    for (let y = 52; y < 270; y += 15) s += `<rect x="52" y="${y}" width="136" height="4" rx="2" fill="#d6a46a"/><rect x="52" y="${y}" width="136" height="1.5" rx=".7" fill="#ecc592"/>`;
    return s;
  }

  /* ---- raggi corpo (in funzione della posizione 0..1 lungo il busto) ---- */
  const TS = [0, 0.15, 0.3, 0.5, 0.72, 0.9, 1];
  const TB = {
    f: { b: [13, 11.5, 10.5, 12, 14, 12, 8], f: [12.5, 10.5, 10.5, 13.5, 18.5, 12, 8], bf: [17, 15, 12.5, 15, 18, 22, 12], },
    m: { b: [14, 13, 13, 15, 17.5, 14.5, 10], f: [13.5, 12.5, 13, 15.5, 18.5, 14.5, 10], bf: [17.5, 16, 15, 18.5, 21.5, 24, 13] }
  };
  function interp(arr, s) {
    for (let i = 0; i < TS.length - 1; i++) if (s <= TS[i + 1]) return lerpN(arr[i], arr[i + 1], (s - TS[i]) / (TS[i + 1] - TS[i]));
    return arr[arr.length - 1];
  }
  function axisPt(r, s) {
    const n = [Math.cos(r.lean * RAD), Math.sin(r.lean * RAD)];
    const ctrl = [(r.hip[0] + r.sh[0]) / 2 + n[0] * r.arch, (r.hip[1] + r.sh[1]) / 2 + n[1] * r.arch];
    const a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s;
    return [a * r.hip[0] + b * ctrl[0] + c * r.sh[0], a * r.hip[1] + b * ctrl[1] + c * r.sh[1]];
  }
  function bodyPoly(r, who, view, s0, s1, face, grow) {
    const n = [Math.cos(r.lean * RAD), Math.sin(r.lean * RAD)], T = TB[who], g = grow || 0;
    const sts = []; const k = 5; for (let i = 0; i <= k; i++) sts.push(s0 + ((s1 - s0) * i) / k);
    const A = [], Bk = [];
    sts.forEach((s) => {
      const c = axisPt(r, s);
      if (view === "front") { const w = interp(T.bf, s) + g; A.push(add(c, mul([n[0], n[1]], w))); Bk.push(sub(c, mul(n, w))); }
      else { const fr = interp(T.f, s) + g, bk = interp(T.b, s) + g; A.push(add(c, mul(n, face * fr))); Bk.push(sub(c, mul(n, face * bk))); }
    });
    return A.concat(Bk.reverse());
  }

  /* ---- testa ---- */
  function headSide(c, ang, face, who, pal) {
    const a = ang * RAD, hd = [Math.sin(a), -Math.cos(a)], fc = mul([Math.cos(a), Math.sin(a)], face);
    const p = (x, y) => add(c, add(mul(fc, x), mul(hd, y)));
    let s = "";
    if (who === "f") {
      const t0 = p(-12, 4), ctrl = [p(-26, 8)[0], Math.min(p(-26, 8)[1] + 6, FLOOR - 7)], t1 = [p(-24, -4)[0], Math.min(p(-24, -4)[1] + 20, FLOOR - 5)];
      s += `<path d="M ${P(t0)} Q ${P(ctrl)} ${P(t1)}" fill="none" stroke-width="10" stroke-linecap="round" style="stroke:${pal.hair2}"/>`;
      s += `<path d="M ${P(p(-13, 3))} Q ${P([p(-25, 7)[0] + 1, Math.min(p(-25, 7)[1] + 6, FLOOR - 8)])} ${P([p(-23, -3)[0] + 1, Math.min(p(-23, -3)[1] + 18, FLOOR - 6)])}" fill="none" stroke-width="2.6" stroke-linecap="round" style="stroke:${pal.hair3}" opacity=".7"/>`;
      s += circ(p(-8, -2), 6.4, "var(--c1)");   // elastico
    }
    s += circ(p(-2.5, 1.5), 15, who === "f" ? pal.hair2 : pal.hair2);
    s += circ(c, 13.6, pal.skin);
    s += `<ellipse cx="${f1(p(5, -9.5)[0])}" cy="${f1(p(5, -9.5)[1])}" rx="7.4" ry="5.8" style="fill:${pal.skin}"/>`;   // mandibola
    s += `<path d="M ${P(p(12.5, 4.5))} L ${P(p(18, -1.6))} L ${P(p(13.2, -3.8))} Z" style="fill:${pal.skin}"/>`;   // naso
    s += `<ellipse cx="${f1(p(-3.2, -0.5)[0])}" cy="${f1(p(-3.2, -0.5)[1])}" rx="2.5" ry="3.6" style="fill:${pal.skin2}"/>`;   // orecchio
    s += `<line x1="${f1(p(11.2, -7)[0])}" y1="${f1(p(11.2, -7)[1])}" x2="${f1(p(13.6, -7.1)[0])}" y2="${f1(p(13.6, -7.1)[1])}" stroke-width="1.7" stroke-linecap="round" style="stroke:${pal.lip}"/>`;
    s += `<ellipse cx="${f1(p(7.6, 2.4)[0])}" cy="${f1(p(7.6, 2.4)[1])}" rx="2.7" ry="1.8" fill="#fff"/>` + circ(p(8.3, 2.4), 1.15, "#2a2a35");
    s += `<line x1="${f1(p(5, 6.2)[0])}" y1="${f1(p(5, 6.2)[1])}" x2="${f1(p(10.5, 5.6)[0])}" y2="${f1(p(10.5, 5.6)[1])}" stroke-width="1.6" stroke-linecap="round" style="stroke:${pal.hair2}"/>`;
    // capelli
    const hp = who === "f"
      ? [p(13, 6.5), p(9, 13.5), p(0, 15.8), p(-10, 11.5), p(-15.5, 0), p(-12, -8), p(-6.5, -3.5), p(-2, 4), p(6, 8.2)]
      : [p(13, 5.5), p(9, 11.8), p(0, 14.8), p(-10, 10.5), p(-14.5, 0), p(-11, -5), p(-4, 3.5), p(5, 6.8)];
    s += shape(hp, pal.hair);
    s += `<path d="M ${P(p(10, 9.5))} Q ${P(p(2, 14))} ${P(p(-6, 10))}" fill="none" stroke-width="1.8" stroke-linecap="round" style="stroke:${pal.hair3}" opacity=".7"/>`;
    return s;
  }
  function headFront(c, ang, who, pal) {
    const a = ang * RAD, hd = [Math.sin(a), -Math.cos(a)], rt = [Math.cos(a), Math.sin(a)];
    const p = (x, y) => add(c, add(mul(rt, x), mul(hd, y)));
    let s = "";
    if (who === "f") {
      s += `<ellipse cx="${f1(p(0, 1)[0])}" cy="${f1(p(0, 1)[1])}" rx="19.5" ry="21" style="fill:${pal.hair2}"/>`;
      s += `<path d="M ${P(p(-18, 2))} L ${P(p(-21, -22))} Q ${P(p(-16, -28))} ${P(p(-11, -22))} L ${P(p(-9, 2))} Z" style="fill:${pal.hair}"/><path d="M ${P(p(18, 2))} L ${P(p(21, -22))} Q ${P(p(16, -28))} ${P(p(11, -22))} L ${P(p(9, 2))} Z" style="fill:${pal.hair}"/>`;
    } else s += circ(p(0, 1), 16.5, pal.hair2);
    s += `<ellipse cx="${f1(p(-12.7, -1)[0])}" cy="${f1(p(-12.7, -1)[1])}" rx="2.3" ry="3.4" style="fill:${pal.skin2}"/><ellipse cx="${f1(p(12.7, -1)[0])}" cy="${f1(p(12.7, -1)[1])}" rx="2.3" ry="3.4" style="fill:${pal.skin2}"/>`;
    s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="12.6" ry="15" style="fill:${pal.skin}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})"/>`;
    s += `<ellipse cx="${f1(p(-5, 1.8)[0])}" cy="${f1(p(-5, 1.8)[1])}" rx="2.5" ry="1.8" fill="#fff"/><ellipse cx="${f1(p(5, 1.8)[0])}" cy="${f1(p(5, 1.8)[1])}" rx="2.5" ry="1.8" fill="#fff"/>` + circ(p(-5, 1.8), 1.1, "#2a2a35") + circ(p(5, 1.8), 1.1, "#2a2a35");
    s += `<line x1="${f1(p(-8, 5.6)[0])}" y1="${f1(p(-8, 5.6)[1])}" x2="${f1(p(-2.5, 5.9)[0])}" y2="${f1(p(-2.5, 5.9)[1])}" stroke-width="1.5" stroke-linecap="round" style="stroke:${pal.hair2}"/><line x1="${f1(p(8, 5.6)[0])}" y1="${f1(p(8, 5.6)[1])}" x2="${f1(p(2.5, 5.9)[0])}" y2="${f1(p(2.5, 5.9)[1])}" stroke-width="1.5" stroke-linecap="round" style="stroke:${pal.hair2}"/>`;
    s += `<path d="M ${P(p(0, 1.2))} L ${P(p(1.6, -3.4))} L ${P(p(-0.2, -3.8))}" fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="stroke:${pal.skin3}"/>`;
    s += `<path d="M ${P(p(-3.6, -8))} Q ${P(p(0, -6.2))} ${P(p(3.6, -8))}" fill="none" stroke-width="1.7" stroke-linecap="round" style="stroke:${pal.lip}"/>`;
    const fr = who === "f"
      ? [p(-14, 3), p(-10, 12), p(0, 16.5), p(10, 12), p(14, 3), p(10, 7.5), p(0, 9), p(-10, 7.5)]
      : [p(-14, 2), p(-10, 11), p(0, 15.2), p(10, 11), p(14, 2), p(10, 6), p(0, 8), p(-10, 6)];
    s += shape(fr, pal.hair);
    return s;
  }

  /* ---- muscoli evidenziati ---- */
  function muscleSpot(tag, r, view, kN, knJ, who) {
    const n = [Math.cos(r.lean * RAD), Math.sin(r.lean * RAD)], u = [Math.sin(r.lean * RAD), -Math.cos(r.lean * RAD)], fc = r.face;
    const back = mul(n, -fc), frontv = mul(n, fc);
    const at = (s, off) => add(axisPt(r, s), mul(frontv, off));
    if (view === "front") {
      if (tag === "petto") return [at(0.74, 0), 17, 9];
      if (tag === "spalle") return null;
      if (tag === "addome") return [at(0.36, 0), 11, 12];
      if (tag === "schiena") return [at(0.62, 0), 16, 12];
      if (tag === "glutei" || tag === "quadricipiti" || tag === "femorali") return [mid(r.hipN, knJ[0]), 7, 14];
      return null;
    }
    if (tag === "glutei") return [add(r.hip, add(mul(back, 7), mul(u, 2))), 12, 12];
    if (tag === "quadricipiti") { const k = knJ[0]; const m0 = mid(r.hip, k); const dir = unit(sub(k, r.hip)); const nn = [-dir[1], dir[0]]; const side = (nn[0] * (k[0] - mid(r.hip, r.akN)[0]) + nn[1] * (k[1] - mid(r.hip, r.akN)[1])) > 0 ? 1 : -1; return [add(m0, mul(nn, 5 * side)), 8, 17]; }
    if (tag === "femorali") { const k = knJ[0]; const m0 = mid(r.hip, k); const dir = unit(sub(k, r.hip)); const nn = [-dir[1], dir[0]]; const side = (nn[0] * (k[0] - mid(r.hip, r.akN)[0]) + nn[1] * (k[1] - mid(r.hip, r.akN)[1])) > 0 ? -1 : 1; return [add(m0, mul(nn, 5 * side)), 7.5, 17]; }
    if (tag === "polpacci") return [mid(knJ[0], r.akN), 7, 12];
    if (tag === "petto") return [at(0.74, 9), 11, 10];
    if (tag === "schiena") return [add(axisPt(r, 0.62), mul(back, 9)), 13, 14];
    if (tag === "spalle") return [r.sh, 11, 11];
    if (tag === "addome") return [at(0.34, 8), 10, 12];
    if (tag === "bicipiti" || tag === "tricipiti") return [mid(r.shN, knJ[1]), 6.5, 11];
    return null;
  }
  function glowSVG(tags, r, view, kN, elbowN, k) {
    if (!tags || !tags.length) return "";
    let s = "";
    tags.forEach((t) => {
      const sp = muscleSpot(t, r, view, kN, [kN, elbowN], null);
      if (!sp) return;
      const ang = Math.atan2(r.hip[1] - r.sh[1], r.hip[0] - r.sh[0]) / RAD;
      const tr = `rotate(${f1(ang + 90)} ${f1(sp[0][0])} ${f1(sp[0][1])})`;
      s += `<ellipse cx="${f1(sp[0][0])}" cy="${f1(sp[0][1])}" rx="${f1(sp[1] * 1.45)}" ry="${f1(sp[2] * 1.4)}" fill="#ff3d5a" opacity="${f1(0.05 + 0.14 * k)}" transform="${tr}"/>`;
      s += `<ellipse cx="${f1(sp[0][0])}" cy="${f1(sp[0][1])}" rx="${sp[1]}" ry="${sp[2]}" fill="#ff3d5a" opacity="${f1(0.08 + 0.3 * k)}" transform="${tr}"/>`;
    });
    return s;
  }

  /* ---- figura ---- */
  function figure(r, cfg, who, glow) {
    const pal = PL[who], front = cfg.view === "front", fc = r.face;
    let s = "";
    const kF = ik(r.hipF, r.akF, LEN.thigh, LEN.shank, r.kF), kN = ik(r.hipN, r.akN, LEN.thigh, LEN.shank, r.kN);
    const eF = ik(r.shF, r.wrF, LEN.ua, LEN.fa, r.eF), eN = ik(r.shN, r.wrN, LEN.ua, LEN.fa, r.eN);
    const female = who === "f";

    const leg = (hp, k, far, side) => {
      const sk = far ? pal.skin2 : pal.skin, pc = far ? pal.pants2 : pal.pants;
      let o = "";
      const knee = k.j, ank = k.e, kd = unit(sub(ank, knee)), back = unit(sub(mid(hp, ank), knee));
      const bulge = add(add(knee, mul(sub(ank, knee), 0.3)), mul(back, 3.4));
      if (female) {
        o += taper(hp, knee, front ? 11.5 : 12.4, 8.4, pc, true);
        o += taper(knee, ank, 8.2, 4.9, pc, true);
        o += `<ellipse cx="${f1(bulge[0])}" cy="${f1(bulge[1])}" rx="6.8" ry="10.5" transform="rotate(${f1(Math.atan2(kd[1], kd[0]) / RAD - 90)} ${f1(bulge[0])} ${f1(bulge[1])})" style="fill:${pc}"/>`;
        o += ln(add(hp, mul(back, -3)), mid(hp, knee), 1.6, "#fff", 0.07);
      } else {
        o += taper(hp, knee, front ? 11.8 : 12.6, 8.4, sk, true);
        o += taper(knee, ank, 7.8, 4.6, sk, true);
        o += `<ellipse cx="${f1(bulge[0])}" cy="${f1(bulge[1])}" rx="6.6" ry="10" transform="rotate(${f1(Math.atan2(kd[1], kd[0]) / RAD - 90)} ${f1(bulge[0])} ${f1(bulge[1])})" style="fill:${sk}"/>`;
        o += taper(hp, lerp2(hp, knee, 0.66), 13.4, 12, pc, true);   // pantaloncini
        o += circ(knee, 0.01, sk);
        o += `<path d="M ${P(add(lerp2(hp, knee, 0.66), mul(unit([-(knee[1] - hp[1]), knee[0] - hp[0]]), 12.2)))} L ${P(sub(lerp2(hp, knee, 0.66), mul(unit([-(knee[1] - hp[1]), knee[0] - hp[0]]), 12.2)))}" stroke-width="1.4" style="stroke:${far ? "#222838" : "#2b3149"}" opacity=".6"/>`;
      }
      return o;
    };
    const arm = (sp, k, far) => {
      const sk = far ? pal.skin2 : pal.skin, tc = far ? pal.top2 : pal.top;
      let o = taper(sp, k.j, 7, 5.6, sk, true) + taper(k.j, k.e, 5.4, 3.9, sk, true);
      o += circ(k.e, 4.3, sk);
      const u = unit(sub(k.e, k.j));
      o += `<ellipse cx="${f1(k.e[0] + u[0] * 4)}" cy="${f1(k.e[1] + u[1] * 4)}" rx="3.2" ry="4.6" transform="rotate(${f1(Math.atan2(u[1], u[0]) / RAD - 90)} ${f1(k.e[0] + u[0] * 4)} ${f1(k.e[1] + u[1] * 4)})" style="fill:${sk}"/>`;
      if (!female) o += taper(sp, lerp2(sp, k.j, 0.5), 8.6, 7.8, tc, true);   // manica t-shirt
      else o += circ(sp, 7.2, sk);
      return o;
    };
    const dumbF = cfg.dbs === "both" ? dumbbell(eF.e, front ? "front" : "side") : "";
    const dumbN = cfg.dbs === "both" || cfg.dbs === "near" ? dumbbell(eN.e, front ? "front" : "side") : "";

    const torso = () => {
      let o = "";
      o += shape(bodyPoly(r, who, cfg.view, 0, 1, fc), pal.skin);
      if (female) {
        o += shape(bodyPoly(r, who, cfg.view, 0, 0.22, fc, 0.5), pal.pants);                // leggings a vita alta
        o += shape(bodyPoly(r, who, cfg.view, 0.5, 0.97, fc, 0.6), pal.top);                // top sportivo
        o += `<path d="${smoothPath(bodyPoly(r, who, cfg.view, 0.5, 0.58, fc, 0.7))}" style="fill:${pal.top2}" opacity=".55"/>`;
      } else {
        o += shape(bodyPoly(r, who, cfg.view, 0.1, 1, fc, 0.6), pal.top);                   // maglietta
        o += shape(bodyPoly(r, who, cfg.view, 0, 0.17, fc, 0.5), pal.pants);                // pantaloncini
      }
      o += circ(r.hip, female ? 12.6 : 13.2, pal.pants);
      return o;
    };
    const ha = r.lean + r.nod, hd = [Math.sin(ha * RAD), -Math.cos(ha * RAD)];
    const hc = [r.sh[0] + hd[0] * 28, r.sh[1] + hd[1] * 28];
    const neck = taper(add(r.sh, mul(hd, -3)), add(r.sh, mul(hd, 17)), 6.4, 5.4, pal.skin2, false) + taper(add(r.sh, mul(hd, -2)), add(r.sh, mul(hd, 16)), 5.3, 4.6, pal.skin, false);

    if (!front) {
      s += arm(r.shF, eF, true) + dumbF;
      s += leg(r.hipF, kF, true) + shoeSVG(kF.e, r.fF, pal, true);
      s += neck + torso();
      s += headSide(hc, ha, fc, who, pal);
      s += leg(r.hipN, kN, false) + shoeSVG(kN.e, r.fN, pal, false);
      s += arm(r.shN, eN, false);
      s += glowSVG(glow && glow.tags, r, "side", kN.j, eN.j, glow ? glow.k : 0);
      s += dumbN;
    } else {
      s += leg(r.hipF, kF, true) + `<ellipse cx="${f1(kF.e[0] - 3)}" cy="${f1(kF.e[1] + 4)}" rx="10.5" ry="5.6" style="fill:${pal.shoe2}"/>`;
      s += leg(r.hipN, kN, false) + `<ellipse cx="${f1(kN.e[0] + 3)}" cy="${f1(kN.e[1] + 4)}" rx="10.5" ry="5.6" style="fill:${pal.shoe}"/>`;
      s += neck + torso();
      s += headFront(hc, ha, who, pal);
      s += arm(r.shF, eF, true) + dumbF + arm(r.shN, eN, false);
      s += glowSVG(glow && glow.tags, r, "front", kN.j, eN.j, glow ? glow.k : 0);
      s += dumbN;
    }
    return s;
  }

  function frameSVG(r, cfg, who, glow) {
    const bg = BG[cfg.bg || "home"];
    let s = `<rect width="240" height="300" style="fill:${bg.wall}"/><rect y="${FLOOR - 1}" width="240" height="31" style="fill:${bg.floor}"/>`;
    if (cfg.bg === "wall") s += wallBars();
    s += `<ellipse cx="${f1(r.hip[0])}" cy="${FLOOR + 2}" rx="${cfg.view === "front" ? 40 : 62}" ry="5" fill="#000" opacity=".12"/>`;
    s += `<g${cfg.flip ? ' transform="translate(240,0) scale(-1,1)"' : ""}>${propsSVG(cfg.props)}`;
    if (cfg.band) s += ln([r.akF[0], r.akF[1] - 8], [r.akN[0], r.akN[1] - 8], 4, "#e0457b");
    s += figure(r, cfg, who, glow) + "</g>";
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

  /* ---------- muscoli e didascalie (come un trainer che spiega) ---------- */
  const MUSCLE_NAMES = { glutei: "Glutei", quadricipiti: "Quadricipiti", femorali: "Femorali", petto: "Petto", schiena: "Dorsali (schiena)", spalle: "Spalle", bicipiti: "Bicipiti", tricipiti: "Tricipiti", addome: "Addome", polpacci: "Polpacci" };
  const META = {
    calci: { m: ["femorali", "quadricipiti"], c: ["Porta la gamba tesa avanti, busto fermo", "Lascia andare la gamba indietro con controllo"] },
    gatto: { m: ["schiena", "addome"], c: ["Inarca la schiena verso l'alto, mento al petto", "Scendi con il bacino e alza lo sguardo"] },
    seduta: { m: ["glutei"], c: ["Lascia cadere le ginocchia da un lato", "Ora dall'altro lato, busto alto"] },
    squat: { m: ["quadricipiti", "glutei"], c: ["In piedi, petto aperto", "Scendi in profondità, talloni a terra"] },
    affondo_basso: { m: ["quadricipiti", "glutei"], c: ["Affondo basso, bacino stabile", "Ruota il busto e apri il braccio verso l'alto"] },
    crunch: { m: ["addome"], c: ["Mani sulle cosce, schiena a terra", "Solleva testa e spalle, scivola con le mani"] },
    spalle: { m: ["spalle"], c: ["Braccia incrociate, gomiti bassi", "Alza i gomiti e ruota le spalle"] },
    apertura: { m: ["spalle"], c: ["Braccia lungo i fianchi", "Apri a T, scapole indietro", "Sali a Y sopra la testa", "Torna a T con controllo"] },
    wall: { m: ["spalle"], c: ["Gomiti e mani vicini al muro", "Fai scivolare le braccia verso l'alto"] },
    swing: { m: ["spalle", "petto"], c: ["Incrocia le braccia davanti al petto", "Apri le braccia, petto aperto"] },
    wgs: { m: ["glutei", "quadricipiti"], c: ["Affondo lungo, mani a terra", "Ruota il busto e porta il braccio verso l'alto"] },
    bridge: { m: ["glutei", "femorali"], c: ["Piedi a terra, braccia lungo i fianchi", "Spingi sui talloni, alza il bacino e stringi i glutei"] },
    kas: { m: ["glutei", "femorali"], c: ["Schiena sul divano, manubrio sul bacino", "Spingi i fianchi in alto fino a busto parallelo"] },
    plank: { m: ["addome", "spalle"], c: ["Corpo in linea retta, sguardo a terra", "Addome e glutei contratti, respira"] },
    rem_panca: { m: ["schiena", "bicipiti"], c: ["Schiena piatta, braccio disteso", "Tira il gomito indietro verso il fianco"] },
    stacchi_a: { m: ["glutei", "femorali"], c: ["In piedi, peso sulla gamba d'appoggio", "Bacino indietro, gamba libera come contrappeso"] },
    press: { m: ["spalle", "tricipiti"], c: ["Manubri alle spalle, addome contratto", "Spingi sopra la testa, braccia distese"] },
    kick: { m: ["glutei"], c: ["Piede vicino a terra, bacino fermo", "Estendi la gamba indietro e stringi il gluteo"] },
    rem_gym: { m: ["schiena", "bicipiti"], c: ["Busto inclinato, schiena neutra", "Tira i gomiti indietro, scapole unite"] },
    stacchi_b: { m: ["femorali", "glutei"], c: ["In piedi, ginocchia morbide", "Bacino indietro, schiena piatta, discesa lenta"] },
    affondi: { m: ["quadricipiti", "glutei"], c: ["Passo lungo, busto eretto", "Scendi in verticale, ginocchio vicino a terra"] },
    french: { m: ["tricipiti"], c: ["Manubrio sopra la testa, gomito fermo", "Piega il gomito, manubrio dietro la nuca"] },
    alzate: { m: ["spalle"], c: ["Manubri lungo i fianchi", "Alza le braccia fino alle spalle, gomiti morbidi"] },
    deadbug: { m: ["addome"], c: ["Braccia al soffitto, ginocchia a 90°", "Allunga braccio e gamba opposti, lombare a terra"] },
    goblet: { m: ["quadricipiti", "glutei"], c: ["Manubrio al petto, petto alto", "Scendi in profondità, ginocchia in linea con i piedi"] },
    benchpress: { m: ["petto", "tricipiti"], c: ["Manubri al petto, scapole strette", "Spingi in alto fino a distendere le braccia"] },
    curl: { m: ["bicipiti"], c: ["Braccia distese lungo i fianchi", "Fletti il gomito senza slancio", "Scendi lentamente", "Ora l'altro braccio"] },
    bulgaro: { m: ["quadricipiti", "glutei"], c: ["Piede dietro sulla panca, busto leggermente avanti", "Scendi in verticale, ginocchio in linea con il piede"] },
    pushup: { m: ["petto", "tricipiti"], c: ["Corpo in linea retta, mani sotto le spalle", "Scendi con il petto, gomiti a 45°"] },
    hipthrust: { m: ["glutei", "femorali"], c: ["Spalle sulla panca, manubrio sul bacino", "Spingi i fianchi e stringi i glutei in alto"] }
  };
  Object.keys(META).forEach((id) => { if (X[id]) { X[id].m = META[id].m; X[id].c = META[id].c; } });
  // posizioni sdraiate/a pancia in su: il davanti del corpo guarda verso l'alto
  ["crunch", "bridge", "kas", "benchpress", "hipthrust", "deadbug", "gatto"].forEach((id) => X[id].keys.forEach((k) => { k.face = -1; }));

  /* ---------- motore di animazione ---------- */
  let WHO = "f";
  const live = new Set();
  let raf = 0, lastT = 0;

  function prep(id) {
    const cfg = X[id]; if (!cfg) return null;
    if (!cfg._r) { cfg.id = id; cfg._r = cfg.keys.map((k) => resolve(k, cfg.view)); }
    return cfg;
  }
  /* Tempi di una ripetizione (ms per ciascun passaggio tra pose): discesa controllata + risalita.
     Gli esercizi con i pesi seguono il tempo 2-0-2 del piano di Lorenzo (2 s in discesa, 2 s in salita); la mobilita' ha un ritmo piu' lento e fluido. */
  const TEMPO = {
    stacchi_a: [2000, 2000], stacchi_b: [2000, 2000], affondi: [2000, 2000], squat: [2000, 2000], goblet: [2000, 2000], bulgaro: [2000, 2000], kas: [2000, 2000], bridge: [2000, 2000], hipthrust: [2000, 2000], press: [2000, 2000], rem_panca: [2000, 2000], rem_gym: [2000, 2000], french: [2000, 2000], alzate: [2000, 2000], kick: [2000, 2000], benchpress: [2000, 2000], curl: [2000, 2000], pushup: [2000, 2000], deadbug: [2000, 2000],
    plank: [3000, 3000], gatto: [2200, 2200]
  };
  function durs(cfg) {
    if (cfg._d) return cfg._d;
    const n = cfg._r.length, t = TEMPO[cfg.id];
    let d;
    if (t && n === 2) d = t;
    else { const b = Math.max(cfg.ms || 900, 1300); d = new Array(n).fill(b); }
    return (cfg._d = d);
  }
  const hermite = (a0, a1, a2, a3, t) => 0.5 * ((2 * a1) + (-a0 + a2) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t * t + (-a0 + 3 * a1 - 3 * a2 + a3) * t * t * t);
  function mix4(p0, a, b, p3, t) {
    const o = {};
    for (const k in a) {
      const va = a[k], vb = b[k];
      if (Array.isArray(va)) o[k] = va.map((x, i) => hermite(p0[k][i], x, vb[i], p3[k][i], t));
      else if (typeof va === "number" && (k === "kN" || k === "kF" || k === "eN" || k === "eF" || k === "face")) o[k] = va;
      else if (typeof va === "number") o[k] = hermite(p0[k], va, vb, p3[k], t);
      else o[k] = va;
    }
    return o;
  }
  function sample(cfg, tm) {
    const n = cfg._r.length, d = durs(cfg);
    if (tm == null) return { r: cfg._r[0], idx: 0, k: 0.25 };
    const tot = d.reduce((x, y) => x + y, 0), T0 = tm % tot;
    let i = 0, acc = 0; while (i < n - 1 && T0 >= acc + d[i]) { acc += d[i]; i++; }
    const fr = (T0 - acc) / d[i], nx = (i + 1) % n, pk = cfg.peak == null ? 1 : cfg.peak;
    // pausa breve alle pose estreme, poi movimento continuo da una posa all'altra
    const h = 0.08, u = Math.min(1, Math.max(0, (fr - h) / (1 - 2 * h))), e = ease(u);
    let rr;
    if (n === 2) rr = mix(cfg._r[i], cfg._r[nx], e);
    else rr = mix4(cfg._r[(i + n - 1) % n], cfg._r[i], cfg._r[nx], cfg._r[(i + 2) % n], u);
    return { r: rr, idx: nx, k: lerpN(i === pk ? 1 : 0, nx === pk ? 1 : 0, e) };
  }
  function svgFor(id, tm) {
    const cfg = prep(id); if (!cfg) return "";
    const sp = sample(cfg, tm);
    return frameSVG(sp.r, cfg, WHO, { tags: cfg.m, k: sp.k });
  }
  function loop(now) {
    raf = 0;
    if (now - lastT >= 30) {
      lastT = now;
      live.forEach((a) => {
        if (!a.vis) return;
        const cfg = prep(a.id), sp = sample(cfg, now);
        a.g.innerHTML = frameSVG(sp.r, cfg, WHO, { tags: cfg.m, k: sp.k });
        const t = (cfg.c && cfg.c[sp.idx]) || "";
        if (a.capTxt !== t) { a.capTxt = t; if (a.cap) a.cap.textContent = t; }
      });
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  const io = "IntersectionObserver" in global ? new IntersectionObserver((es) => es.forEach((e) => { const a = e.target._rig; if (a) a.vis = e.isIntersecting; }), { threshold: 0.05 }) : null;

  function extent(cfg) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    cfg._r.forEach((q) => {
      const hd = [Math.sin((q.lean + q.nod) * RAD), -Math.cos((q.lean + q.nod) * RAD)];
      const pts = [q.hip, q.sh, q.shN, q.shF, q.wrN, q.wrF, q.akN, q.akF,
        ik(q.hipN, q.akN, LEN.thigh, LEN.shank, q.kN).j, ik(q.hipF, q.akF, LEN.thigh, LEN.shank, q.kF).j,
        [q.sh[0] + hd[0] * 30, q.sh[1] + hd[1] * 30]];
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

  function mount(container, id) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    const cfg = prep(id);
    let asp = 0.8;
    if (cfg) { const e = extent(cfg); asp = Math.max(0.8, Math.min(1.4, (e.x1 - e.x0 + 60) / (e.y1 - e.y0 + 60))); }
    svg.setAttribute("viewBox", cfg ? viewBox(cfg, asp, 200) : "0 0 240 300"); svg.setAttribute("class", "rig");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    container.style.aspectRatio = String(asp);
    const g = document.createElementNS(NS, "g"); svg.appendChild(g);
    g.innerHTML = svgFor(id, null);
    container.appendChild(svg);
    const cap = document.createElement("div"); cap.className = "cap";
    cap.textContent = (cfg && cfg.c && cfg.c[0]) || "";
    container.appendChild(cap);
    const a = { id, g, cap, capTxt: cap.textContent, vis: true, el: svg };
    svg._rig = a; live.add(a);
    if (io) { a.vis = false; io.observe(svg); }
    if (!raf) raf = requestAnimationFrame(loop);
    return a;
  }
  function stopAll() { live.forEach((a) => { if (io) io.unobserve(a.el); }); live.clear(); }
  function thumb(id) {
    const cfg = prep(id); if (!cfg) return "";
    return `<svg viewBox="${viewBox(cfg, 1, 170)}" class="rig" preserveAspectRatio="xMidYMid slice">${svgFor(id, null)}</svg>`;
  }
  const muscles = (id) => ((X[id] && X[id].m) || []).map((t) => MUSCLE_NAMES[t] || t);

  X.goblet.dbv = true;
  global.Rig = { _i: { prep, sample, ik, LEN, extent, ease }, mount, stopAll, thumb, muscles, has: (id) => !!X[id], ids: () => Object.keys(X), setWho: (w) => { WHO = w === "m" ? "m" : "f"; }, svgFor, _X: X };
})(window);
