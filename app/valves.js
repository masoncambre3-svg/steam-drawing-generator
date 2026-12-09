// Gate, globe and control valves drawn from standard dimension tables, not traced (Mason, 2026-12-09: "our TI sheets do
// a poor job at showing size and I don't want to go through every single configuration and size").
// Each size and end connection is built when it is first used, like the fittings. Lengths along the pipe are standards:
//   flanged gate and globe: ASME B16.10 face to face, raised face (Class 150 and 300)
//   flanged control valve: ANSI/ISA-75.08.01 face to face (Class 150 and 300)
//   screwed and socket weld control valve: ANSI/ISA-75.08.03 face to face, short pattern
//   screwed and socket weld gate and globe (Class 800 forged, API 602): no standard, typical catalogue lengths
//   flanges: ASME B16.5 (OD, thickness, raised face, bolt circle)
// Heights, handwheels and actuators are not standardised: typical catalogue values, and the panel says so.
// Drawn in elevation, pipe horizontal, stem up. mm, y down. Origin on the centreline at the inlet face; ports at both faces.
// Each part is drawn filled and outlined in order (s.seq), so a part in front hides the outline of the part behind it.
(function () {
  const SMALL = ['1/2"', '3/4"', '1"', '1-1/4"', '1-1/2"', '2"'];
  const BIG = ['2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"', '12"'];
  const CVS = ['1/2"', '3/4"', '1"', '1-1/2"', '2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"', '12"'];
  const CVSM = CVS.slice(0, 5);
  const ALL = ['1/2"', '3/4"', '1"', '1-1/4"', '1-1/2"', '2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"', '12"'];
  const T = (keys, vals) => Object.fromEntries(keys.map((k, i) => [k, vals[i]]));

  // face to face, mm
  const FF = {
    GATE: { 150: T(BIG, [178, 191, 203, 229, 267, 292, 330, 356]), 300: T(BIG, [216, 241, 283, 305, 403, 419, 457, 502]) },
    GLOBE: { 150: T(BIG, [203, 216, 241, 292, 406, 495, 622, 698]), 300: T(BIG, [267, 292, 318, 356, 444, 559, 622, 711]) },
    CV: { 150: T(CVS, [184, 184, 184, 222, 254, 276, 298, 352, 451, 543, 673, 737]), 300: T(CVS, [190, 194, 197, 235, 267, 292, 318, 368, 473, 568, 708, 775]),
      800: T(CVSM, [170, 170, 197, 235, 267]) },
    FORGED: T(SMALL, [79, 92, 111, 120, 120, 140])
  };
  // typical height, centreline to top of stem with the valve open, and handwheel diameter, mm
  const HT = {
    GATE: { 800: [T(SMALL, [160, 166, 195, 226, 250, 285]), T(SMALL, [100, 100, 125, 160, 160, 180])],
      150: [T(BIG, [400, 450, 490, 590, 770, 965, 1180, 1380]), T(BIG, [200, 200, 230, 250, 300, 350, 450, 500])],
      300: [T(BIG, [420, 470, 520, 620, 810, 1010, 1230, 1440]), T(BIG, [200, 230, 250, 280, 350, 400, 460, 510])] },
    GLOBE: { 800: [T(SMALL, [152, 158, 185, 212, 235, 265]), T(SMALL, [100, 100, 125, 160, 160, 180])],
      150: [T(BIG, [360, 390, 420, 480, 590, 700, 820, 940]), T(BIG, [200, 200, 230, 250, 300, 350, 400, 450])],
      300: [T(BIG, [380, 410, 445, 510, 630, 750, 880, 1000]), T(BIG, [200, 230, 250, 280, 350, 400, 450, 500])] }
  };
  // control valve actuator, typical spring and diaphragm: casing diameter, centreline to top of the casing, mm
  const ACT = T(CVS, [[280, 520], [280, 520], [280, 540], [330, 600], [330, 630], [400, 700], [400, 740], [480, 850], [560, 1020], [640, 1200], [720, 1350], [720, 1450]]);
  // ASME B16.5 flanges, mm: OD, thickness (without the 1.6 raised face), raised face OD, bolt circle, bolt hole, bolts
  const FL = {
    150: { '1/2"': [89, 11.2, 35, 60.3, 15.9, 4], '3/4"': [98, 12.7, 43, 69.9, 15.9, 4], '1"': [108, 14.3, 51, 79.4, 15.9, 4], '1-1/2"': [127, 17.5, 73, 98.4, 15.9, 4],
      '2"': [152, 19.1, 92, 120.7, 19.1, 4], '2-1/2"': [178, 22.3, 105, 139.7, 19.1, 4], '3"': [191, 23.9, 127, 152.4, 19.1, 4], '4"': [229, 23.9, 157, 190.5, 19.1, 8],
      '6"': [279, 25.4, 216, 241.3, 22.2, 8], '8"': [343, 28.6, 270, 298.5, 22.2, 8], '10"': [406, 30.2, 324, 362.0, 25.4, 12], '12"': [483, 31.8, 381, 431.8, 25.4, 12] },
    300: { '1/2"': [95, 14.3, 35, 66.7, 15.9, 4], '3/4"': [117, 15.9, 43, 82.6, 19.1, 4], '1"': [124, 17.5, 51, 88.9, 19.1, 4], '1-1/2"': [156, 20.6, 73, 114.3, 22.2, 4],
      '2"': [165, 22.3, 92, 127.0, 19.1, 8], '2-1/2"': [191, 25.4, 105, 149.2, 22.2, 8], '3"': [210, 28.6, 127, 168.3, 22.2, 8], '4"': [254, 31.8, 157, 200.0, 22.2, 8],
      '6"': [318, 36.5, 216, 269.9, 22.2, 12], '8"': [381, 41.3, 270, 330.2, 25.4, 12], '10"': [444, 47.6, 324, 387.4, 28.6, 16], '12"': [521, 50.8, 381, 450.8, 31.8, 16] }
  };
  const OD = T(ALL, [21.3, 26.7, 33.4, 42.2, 48.3, 60.3, 73.0, 88.9, 114.3, 168.3, 219.1, 273.0, 323.8]);
  const NOMMM = s => s.replace('"', "").split("-").reduce((a, p) => a + (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p), 0) * 25.4;

  const ENDS_SMALL = ["NPT", "socket weld"], ENDS_FL = ["Class 150 RF", "Class 300 RF"];
  const cls = v => v === "Class 300 RF" ? 300 : v === "Class 150 RF" ? 150 : 800;

  // ------------------------------------------------------------ drawing helpers
  const PI = Math.PI, r2 = v => Math.round(v * 100) / 100;
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const arc = (cx, cy, rx, ry, a0, a1, n) => {
    n = n || Math.max(6, Math.ceil(Math.abs(a1 - a0) / (PI / 28)));
    const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return o;
  };
  // rectangle with rounded corners (radius per corner: top left, top right, bottom right, bottom left)
  function rrect(x0, y0, x1, y1, rr) {
    const [a, b, c, d] = Array.isArray(rr) ? rr : [rr, rr, rr, rr], o = [];
    const k = (cx, cy, r, a0) => r > 0.05 ? o.push(...arc(cx, cy, r, r, a0, a0 + PI / 2, 6)) : o.push([cx + r * Math.cos(a0), cy + r * Math.sin(a0)]);
    k(x0 + a, y0 + a, a, PI); k(x1 - b, y0 + b, b, -PI / 2); k(x1 - c, y1 - c, c, 0); k(x0 + d, y1 - d, d, PI / 2);
    return o;
  }
  const circle = (cx, cy, r) => arc(cx, cy, r, r, 0, 2 * PI, 28).slice(0, -1);
  const dp = (P, close = true) => "M" + P.map(p => `${r2(p[0])},${r2(p[1])}`).join("L") + (close ? "Z" : "");

  function B() { return { seq: [], thin: [], hidden: [], tube: [] }; }
  const add = (b, P, c) => b.seq.push([P, c || "m"]);
  // hex nut seen from the side, sitting on y (up = -1: on top of a surface at y; up = 1: hanging below it)
  function nut(b, cx, y, w, h, up, c) {
    const y1 = y + up * h, ch = Math.min(w * 0.12, h * 0.3);
    add(b, [[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, y1 - up * ch], [cx + w / 2 - ch, y1], [cx - w / 2 + ch, y1], [cx - w / 2, y1 - up * ch]], c);
    b.thin.push([[cx - w / 6, y], [cx - w / 6, y1]], [[cx + w / 6, y], [cx + w / 6, y1]]);
  }
  // stud with a nut on it, standing on a surface at y (up = -1) or hanging below (up = 1); the stud end shows past the nut
  function stud(b, cx, y, w, up, c) {
    const h = w * 0.78, sd = w * 0.55, past = w * 0.35;
    add(b, rect(cx - sd / 2, y, cx + sd / 2, y + up * (h + past)), c);
    nut(b, cx, y, w, h, up, c);
  }
  // stem thread marks on a run of stem
  function threads(b, cx, sd, ya, yb) {
    const p = Math.max(2, sd * 0.42), lo = Math.max(ya, yb), hi = Math.min(ya, yb);
    for (let y = lo - p * 0.6; y > hi + p * 0.3; y -= p) b.thin.push([[cx - sd / 2, y + p * 0.25], [cx + sd / 2, y - p * 0.25]]);
  }
  function flowArrow(cx, cy, L) {
    const h1 = L * 0.11, h2 = L * 0.26, hl = L * 0.36, x0 = cx - L / 2, x1 = cx + L / 2 - hl, x2 = cx + L / 2;
    return [[x0, cy - h1], [x1, cy - h1], [x1, cy - h2], [x2, cy], [x1, cy + h2], [x1, cy + h1], [x0, cy + h1]];
  }

  // ------------------------------------------------------------ ends
  // flanged end at x0 facing out (dir -1: inlet face at x0, flange runs to +x; dir 1: outlet face at x0, runs to -x)
  function flange(b, x0, dir, f, c) {
    const [D, t, rf, bc, hole, n] = f, rft = 1.6, xa = x0 - dir * rft, xb = xa - dir * t;
    add(b, rect(Math.min(x0, xa), -rf / 2, Math.max(x0, xa), rf / 2), c);                  // raised face
    add(b, rrect(Math.min(xa, xb), -D / 2, Math.max(xa, xb), D / 2, Math.min(2.5, t * 0.15)), c);
    const yh = bc / 2 * Math.cos(PI / n);                                                     // bolt holes straddle the centreline
    for (const s of [-1, 1]) for (const e of [-hole / 2, hole / 2]) b.hidden.push([[xa, s * yh + e], [xb, s * yh + e]]);
    return xb;                                                                               // back face of the flange
  }
  // screwed or socket weld end boss of a forged body: hex across flats E, length e
  function boss(b, x0, dir, E, e, c) {
    const x1 = x0 - dir * e, ch = E * 0.07, xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const P = dir < 0 ? [[xa, -E / 2 + ch], [xa + ch, -E / 2], [xb, -E / 2], [xb, E / 2], [xa + ch, E / 2], [xa, E / 2 - ch]]
      : [[xa, -E / 2], [xb - ch, -E / 2], [xb, -E / 2 + ch], [xb, E / 2 - ch], [xb - ch, E / 2], [xa, E / 2]];
    add(b, P, c);
    b.thin.push([[xa + (dir < 0 ? ch : 0), -E / 4], [xb - (dir > 0 ? ch : 0), -E / 4]], [[xa + (dir < 0 ? ch : 0), E / 4], [xb - (dir > 0 ? ch : 0), E / 4]]);
  }
  // globe-shaped body: an ellipse with a neck up to yTop, the neck nw wide
  function bulb(cx, cy, rx, ry, nw, yTop) {
    const h = Math.min(nw / 2, rx * 0.95), a = Math.asin(h / rx), t0 = -PI / 2 + a, t1 = 3 * PI / 2 - a;
    return [...arc(cx, cy, rx, ry, t0, t1, 64), [cx - h, yTop], [cx + h, yTop]];
  }

  // body neck from each end into the globe body: h0 half-height at the end, h1 where it meets the body (the body hides the middle).
  // Drawn before the body so the body covers it; without it the body sits clear of its ends (Mason, 2026-12-09: "floating").
  function endNeck(b, x0, x1, h0, h1, cx) {
    add(b, [[x0, -h0], [cx, -h1], [x1, -h0], [x1, h0], [cx, h1], [x0, h0]]);
  }

  // ------------------------------------------------------------ handwheel valves (gate, globe)
  // Body by end type, then bonnet, packing, gland, yoke, yoke sleeve, handwheel and rising stem (OS&Y).
  function handValve(kind, size, variant, o) {
    const c = cls(variant), forged = c === 800, od = OD[size], closed = o.pos === "closed", bc = closed ? "d" : "m";
    const L = forged ? FF.FORGED[size] : FF[kind][c][size];
    const [Hs, Ws] = HT[kind][c], H = Hs[size], W = Ws[size], cx = L / 2, b = B();
    const travel = kind === "GATE" ? NOMMM(size) * 0.95 : NOMMM(size) * 0.3 + 4;
    let ybt, nw, bfw, tbf, yBot, dims = {}, dl = {}, arrowAt = null, nutW;

    if (forged) {
      const E = 1.45 * od + 12, e = 0.21 * L;
      tbf = 0.1 * E + 2; nutW = Math.max(5, 0.16 * E);
      yBot = kind === "GATE" ? 0.6 * E : 0.64 * E;
      if (kind === "GATE") {
        ybt = -0.6 * E; bfw = Math.min(L - 2 * e + 0.1 * L, 0.72 * L); nw = bfw;
        add(b, rrect(e * 0.6, ybt, L - e * 0.6, yBot, [0, 0, 0.22 * E, 0.22 * E]), bc);
      } else {
        ybt = -0.7 * E; nw = 0.55 * E; bfw = Math.min(0.8 * L, nw + 3.2 * nutW);
        add(b, bulb(cx, 0.04 * E, 0.32 * L, yBot - 0.04 * E, nw, ybt), bc);
        arrowAt = [cx, 0.3 * E, 0.3 * L];
      }
      boss(b, 0, -1, E, e, bc); boss(b, L, 1, E, e, bc);
      dims = { "Face to face": L }; dl["Face to face"] = [[0, E / 2], [L, E / 2]];
      dims["End across flats (typical)"] = r2(E); dl["End across flats (typical)"] = [[0, -E / 2], [0, E / 2]];
      // bonnet flange bolted on the body; studs screwed into the body, nuts on top
      const ybf = ybt - tbf;
      add(b, rrect(cx - bfw / 2, ybf, cx + bfw / 2, ybt, 1), bc);
      for (const s of [-1, 1]) stud(b, cx + s * (bfw / 2 - nutW * 0.8), ybf, nutW, -1, bc);
      topWorks(b, { cx, y0: ybf, bnb: 0.46 * E, bnt: 0.38 * E, hb: kind === "GATE" ? 0.42 * E : 0.26 * E, sd: 0.16 * od + 8, W, H, travel, closed, kind, bc, dims, dl });
    } else {
      const f = FL[c][size], [D, tf] = f, a = 1.6 + tf, bw = L - 2 * a;
      const dh = Math.min(0.82 * D, 1.12 * od + 10), hl = Math.max(3, 0.08 * bw);
      tbf = 0.55 * tf + 3; nutW = Math.max(7, 0.035 * D + 6);
      if (kind === "GATE") {
        nw = Math.min(0.76 * bw, 1.1 * od + 40); bfw = nw + 3.4 * nutW; ybt = -(0.55 * D + 0.15 * od);
        yBot = Math.min(0.42 * D, dh / 2 + 0.06 * od + 5);
        const yS = -0.15 * od;                                                                  // sides go straight up to here, then in to the neck
        add(b, [[a, yS], [a, yBot - 0.3 * yBot], ...arc(a + 0.3 * yBot, yBot - 0.3 * yBot, 0.3 * yBot, 0.3 * yBot, PI, PI / 2, 8),
          ...arc(L - a - 0.3 * yBot, yBot - 0.3 * yBot, 0.3 * yBot, 0.3 * yBot, PI / 2, 0, 8), [L - a, yS], [cx + nw / 2, ybt], [cx - nw / 2, ybt]], bc);
      } else {
        const rx = Math.min(0.38 * L, 0.6 * D), ry = 0.47 * D;
        nw = Math.min(0.9 * rx, 0.8 * od + 40); bfw = nw + 3.4 * nutW; ybt = -(ry + 0.06 * D + 4); yBot = ry + 0.03 * D;
        add(b, bulb(cx, 0.03 * D, rx, ry, nw, ybt), bc);
        arrowAt = [cx, 0.25 * ry, Math.min(0.32 * L, 0.5 * rx)];
      }
      for (const [x0, dir] of [[a, 1], [L - a, -1]]) add(b, rect(Math.min(x0, x0 + dir * hl), -dh / 2, Math.max(x0, x0 + dir * hl), dh / 2), bc);   // hubs
      flange(b, 0, -1, f, bc); flange(b, L, 1, f, bc);
      dims = { "Face to face": L, "Flange OD": D }; dl["Face to face"] = [[0, D / 2], [L, D / 2]]; dl["Flange OD"] = [[0, -D / 2], [0, D / 2]];
      // body flange and bonnet flange, studs right through with nuts both sides
      const ybf = ybt - 2 * tbf;
      add(b, rrect(cx - bfw / 2, ybt - tbf, cx + bfw / 2, ybt, 1), bc);
      add(b, rrect(cx - bfw / 2, ybf, cx + bfw / 2, ybt - tbf, 1), bc);
      for (const s of [-1, 1]) { const x = cx + s * (bfw / 2 - nutW * 0.8); stud(b, x, ybf, nutW, -1, bc); nut(b, x, ybt, nutW, nutW * 0.78, 1, bc); }
      topWorks(b, { cx, y0: ybf, bnb: 0.6 * nw, bnt: 0.44 * nw, hb: kind === "GATE" ? 0.85 * od + 25 : 0.3 * od + 20,
        sd: 0.1 * od + 14, W, H, travel, closed, kind, bc, dims, dl });
    }
    return finish(b, { L, dims, dl, arrowAt });
  }

  // bonnet from y0 up, yoke, yoke sleeve, handwheel, stem. Fills dims with the height and handwheel.
  function topWorks(b, q) {
    const { cx, y0, bnb, bnt, hb, sd, W, H, travel, closed, bc } = q;
    const yBt = y0 - hb;                                                     // top of the bonnet
    const bcw = 1.45 * bnt, tc = Math.max(4, 0.09 * bcw + 1.5);              // yoke foot (collar) on the bonnet
    const pk = Math.max(1.9 * sd, 0.42 * bcw), hp = 0.5 * tc + 0.45 * sd;    // packing box
    const gw = 0.66 * bcw, tg = Math.max(3.5, 0.06 * bcw + 1.5);             // gland flange
    const yC = yBt - tc, yP = yC - hp, yG = yP - tg;
    const yhw = Math.max(2.5 * sd, 0.36 * bcw), yhh = Math.max(10, 0.05 * H);
    const hbw = Math.max(2.1 * sd, 0.2 * W), hh = Math.max(7, 0.1 * W), ht = Math.max(5, 0.07 * W);
    const nh = Math.max(4, 0.55 * sd), cap = Math.max(5, 0.5 * sd);
    // stem top at -H with the valve open: the handwheel nut sits travel + cap below it
    let yNut = -H + travel + cap;
    let yYb = yNut + nh + hh + yhh;                                           // yoke sleeve bottom
    const minWin = Math.max(0.6 * travel, 2.5 * sd) + (yP - yG);
    if (yYb > yG - minWin) { yYb = yG - minWin; yNut = yYb - yhh - hh - nh; }
    const yYt = yYb - yhh, yHub = yYt - hh, Hd = -(yNut - travel - cap), top = closed ? yNut - cap : yNut - travel - cap;
    // stem first: everything in front of it hides it
    add(b, [[cx - sd / 2, yC], [cx + sd / 2, yC], [cx + sd / 2, top + sd * 0.12], [cx + sd * 0.38, top], [cx - sd * 0.38, top], [cx - sd / 2, top + sd * 0.12]], "m");
    add(b, [[cx - bnb / 2, y0], [cx + bnb / 2, y0], [cx + bnt / 2, yBt], [cx - bnt / 2, yBt]], bc);            // bonnet
    add(b, rrect(cx - bcw / 2, yC, cx + bcw / 2, yBt, 1), "m");                                                 // yoke foot
    add(b, rect(cx - pk / 2, yP, cx + pk / 2, yC), "m");                                                       // packing box
    const gx = gw / 2 - Math.max(3, 0.13 * gw);
    for (const s of [-1, 1]) add(b, rect(cx + s * gx - 0.11 * tg - 1, yG - 0.9 * tg, cx + s * gx + 0.11 * tg + 1, yC), "m");   // gland studs
    add(b, rrect(cx - gw / 2, yG, cx + gw / 2, yP, 0.8), "m");                                                  // gland flange
    for (const s of [-1, 1]) nut(b, cx + s * gx, yG, Math.max(4, 1.05 * tg + 1.5), Math.max(3, 0.8 * tg), -1, "m");
    // yoke legs from the foot to the sleeve
    const lt = Math.max(3.5, 0.12 * bcw);
    for (const s of [-1, 1]) add(b, [[cx + s * bcw / 2, yC], [cx + s * (bcw / 2 - lt), yC], [cx + s * (yhw / 2 - lt * 0.85), yYb], [cx + s * yhw / 2, yYb]], "m");
    add(b, rrect(cx - yhw / 2, yYt, cx + yhw / 2, yYb, [1.5, 1.5, 0.5, 0.5]), "m");                             // yoke sleeve
    // handwheel, seen edge on: rim with round ends, hub, nut
    add(b, rrect(cx - W / 2 + ht * 0.4, yHub + hh / 2 - ht / 2, cx + W / 2 - ht * 0.4, yHub + hh / 2 + ht / 2, ht * 0.25), "m");
    for (const s of [-1, 1]) add(b, circle(cx + s * (W / 2 - ht * 0.62), yHub + hh / 2, ht * 0.68), "m");
    add(b, rrect(cx - hbw / 2, yHub, cx + hbw / 2, yYt, 1.2), "m");
    nut(b, cx, yHub, 1.7 * sd, nh, -1, "m");
    threads(b, cx, sd, Math.min(yG - sd * 0.3, yYb + travel * 0.8 + 2 * sd), yYb);
    threads(b, cx, sd, yNut - nh, top);
    q.dims["Height, open (typical)"] = r2(Hd); q.dl["Height, open (typical)"] = [[cx + W / 2, 0], [cx + W / 2, -Hd]];
    q.dims["Handwheel dia (typical)"] = W; q.dl["Handwheel dia (typical)"] = [[cx - W / 2, yHub + hh / 2], [cx + W / 2, yHub + hh / 2], [0, -1]];
    if (closed) q.dims["Height, closed (typical)"] = r2(-top), q.dl["Height, closed (typical)"] = [[cx - W / 2, 0], [cx - W / 2, top]];
  }

  // ------------------------------------------------------------ control valve (globe body, spring and diaphragm actuator)
  function controlValve(size, variant, o) {
    const c = cls(variant), od = OD[size], L = FF.CV[c][size], cx = L / 2, b = B(), [Dact, Hact] = ACT[size];
    let dims = {}, dl = {}, ybt, nw, rx, ry;
    if (c === 800) {
      const E = 1.45 * od + 12, e = 0.19 * L;
      rx = 0.3 * L; ry = Math.max(0.62 * E, 0.42 * rx); nw = Math.min(0.9 * rx, 0.7 * E); ybt = -(ry + 0.1 * E + 4);
      endNeck(b, e * 0.9, L - e * 0.9, 0.3 * E, Math.min(0.8 * ry, 0.38 * E), cx);       // bosses run into the body
      add(b, bulb(cx, 0.03 * ry, rx, ry, nw, ybt));
      boss(b, 0, -1, E, e); boss(b, L, 1, E, e);
      dims = { "Face to face": L, "End across flats (typical)": r2(E) };
      dl = { "Face to face": [[0, ry], [L, ry]], "End across flats (typical)": [[0, -E / 2], [0, E / 2]] };
    } else {
      const f = FL[c][size], [D, tf] = f, a = 1.6 + tf, dh = Math.min(0.82 * D, 1.12 * od + 10);
      rx = Math.min(0.36 * L, 0.62 * D); ry = 0.46 * D; nw = Math.min(0.9 * rx, 0.75 * od + 40); ybt = -(ry + 0.05 * D + 4);
      endNeck(b, a, L - a, dh / 2, Math.min(0.8 * ry, 0.62 * dh), cx);                  // flange necks flare into the body
      add(b, bulb(cx, 0.03 * D, rx, ry, nw, ybt));
      flange(b, 0, -1, f); flange(b, L, 1, f);
      dims = { "Face to face": L, "Flange OD": D }; dl = { "Face to face": [[0, D / 2], [L, D / 2]], "Flange OD": [[0, -D / 2], [0, D / 2]] };
    }
    // bonnet flange, bonnet, yoke nut
    const nutW = Math.max(6, 0.06 * nw + 4), tbf = Math.max(5, 0.05 * nw + 3), bfw = nw + 3 * nutW, ybf = ybt - tbf;
    const sd = Math.max(8, 0.03 * Dact + 3), bnt = Math.max(3 * sd, 0.42 * nw), hb = 0.3 * od + 0.12 * Dact;
    const yBt = ybf - hb, ynk = yBt - Math.max(6, 0.05 * Dact);              // yoke boss sits on the bonnet neck, held by the yoke nut
    // actuator from the top down: upper casing, flanges, lower casing; the yoke fills from the bonnet up to it
    const hwOn = !!o.hw, tcf = Math.max(4, 0.022 * Dact), uch = 0.2 * Dact, lch = 0.15 * Dact;
    const hwH = hwOn ? 0.22 * Dact : 0, yTop = -Hact - hwH;
    let yUf = -Hact + uch, yLf = yUf + 2 * tcf, yYt = yLf + lch;              // yoke top / bottom of the lower casing
    const minYoke = 0.42 * Dact;
    if (yYt > ynk - minYoke) { const d = yYt - (ynk - minYoke); yUf -= d; yLf -= d; yYt -= d; }
    const Htop = -(yUf - uch);
    const ywb = Math.max(1.9 * bnt, 0.4 * Dact), ywt = Math.max(0.34 * Dact, ywb * 0.8), lt = Math.max(5, 0.05 * Dact);
    // stem and stem connector behind the yoke legs
    add(b, rect(cx - sd / 2, yYt + 2, cx + sd / 2, yBt + 2));
    const ysc = (yYt + ynk) / 2;
    add(b, rrect(cx - 1.4 * sd, ysc - 0.9 * sd, cx + 1.4 * sd, ysc + 0.9 * sd, 1));
    b.thin.push([[cx - 1.4 * sd, ysc], [cx + 1.4 * sd, ysc]]);
    add(b, [[cx - (bnt + 0.25 * nw) / 2, ybf], [cx + (bnt + 0.25 * nw) / 2, ybf], [cx + bnt / 2, yBt], [cx - bnt / 2, yBt]]);   // bonnet
    add(b, rrect(cx - bfw / 2, ybf, cx + bfw / 2, ybt, 1));
    for (const s of [-1, 1]) { const x = cx + s * (bfw / 2 - nutW * 0.8); stud(b, x, ybf, nutW, -1); if (c !== 800) nut(b, x, ybt, nutW, nutW * 0.78, 1); }
    add(b, rrect(cx - 0.7 * bnt, ynk, cx + 0.7 * bnt, yBt, 1));                          // yoke nut
    b.thin.push([[cx - 0.23 * bnt, ynk], [cx - 0.23 * bnt, yBt]], [[cx + 0.23 * bnt, ynk], [cx + 0.23 * bnt, yBt]]);
    // yoke: boss on the bonnet, two legs, top plate under the casing
    const yBoss = ynk - Math.max(6, 0.06 * Dact);
    add(b, rrect(cx - ywb / 2, yBoss, cx + ywb / 2, ynk, [2, 2, 0, 0]));
    const ytp = yYt + Math.max(6, 0.05 * Dact);
    for (const s of [-1, 1]) add(b, [[cx + s * ywb / 2, yBoss], [cx + s * (ywb / 2 - lt), yBoss], [cx + s * (ywt / 2 - lt), ytp], [cx + s * ywt / 2, ytp]]);
    add(b, rrect(cx - ywt / 2 - lt * 0.6, yYt, cx + ywt / 2 + lt * 0.6, ytp, [0, 0, 2, 2]));
    // travel indicator on the right leg
    const ti0 = ysc - 0.12 * Dact, ti1 = ysc + 0.12 * Dact, tix = cx + 0.5 * (ywb + ywt) / 2 - lt * 0.5;
    add(b, rect(tix, ti0, tix + 0.05 * Dact, ti1));
    for (let i = 0; i <= 4; i++) { const y = ti0 + (ti1 - ti0) * (0.1 + 0.8 * i / 4); b.thin.push([[tix, y], [tix + 0.03 * Dact, y]]); }
    b.thin.push([[cx + 1.4 * sd, ysc], [tix, ysc]]);
    // lower casing (dish), casing flanges with bolts, upper casing (dome)
    const R = Dact / 2;
    add(b, [[cx - ywt / 2 - lt, yYt], [cx + ywt / 2 + lt, yYt], [cx + R * 0.86, yLf + lch * 0.18], [cx + R * 0.92, yLf], [cx - R * 0.92, yLf], [cx - R * 0.86, yLf + lch * 0.18]]);
    add(b, rrect(cx - R - 0.03 * Dact, yLf - tcf, cx + R + 0.03 * Dact, yLf, 0.8));
    add(b, rrect(cx - R - 0.03 * Dact, yUf, cx + R + 0.03 * Dact, yLf - tcf, 0.8));
    add(b, [...arc(cx, yUf, R * 0.93, uch, PI, 2 * PI, 40)]);
    const nb = 7, bw = Math.max(4, 0.03 * Dact);
    for (let i = 0; i < nb; i++) { const x = cx - R + 0.04 * Dact + (2 * R - 0.08 * Dact) * i / (nb - 1); nut(b, x, yUf, bw, bw * 0.7, -1); }
    // top: handwheel or a plain top plug
    const yDome = yUf - uch;
    if (hwOn) {
      const W = Math.max(120, 0.55 * Dact), hs = Math.max(8, 0.06 * Dact), ycol = yTop + 0.25 * hwH;
      add(b, rect(cx - hs, ycol, cx + hs, yDome + 2));
      const hh = Math.max(7, 0.09 * W), ht = Math.max(5, 0.07 * W);
      add(b, rrect(cx - W / 2 + ht * 0.4, yTop + hh / 2 - ht / 2, cx + W / 2 - ht * 0.4, yTop + hh / 2 + ht / 2, ht * 0.25));
      for (const s of [-1, 1]) add(b, circle(cx + s * (W / 2 - ht * 0.62), yTop + hh / 2, ht * 0.68));
      add(b, rrect(cx - 1.6 * hs, yTop, cx + 1.6 * hs, yTop + hh, 1));
    } else add(b, rrect(cx - 0.05 * Dact, yDome - 0.03 * Dact, cx + 0.05 * Dact, yDome + 2, [1.5, 1.5, 0, 0]));
    // air: fail closed is air to open (air under the diaphragm, lower casing); fail open is air to close (upper casing)
    const toLower = o.fail !== "FO", portY = toLower ? yLf + lch * 0.45 : yUf - uch * 0.35, portX = cx + (toLower ? R * 0.62 : R * 0.72);
    if (o.posr) {
      const pw = 0.34 * Dact, ph = 0.3 * Dact, px0 = cx + ywb / 2 + 0.06 * Dact, py0 = ysc - ph * 0.55;
      add(b, rect(cx + ywb / 2 - lt, ysc + 0.02 * Dact, px0 + 2, ysc + 0.07 * Dact));                       // bracket
      add(b, rrect(px0, py0, px0 + pw, py0 + ph, 0.03 * Dact));
      add(b, rrect(px0 + 0.04 * pw, py0 - 0.05 * ph, px0 + 0.96 * pw, py0 + 0.08 * ph, 1));                 // cover
      for (const gx of [0.3, 0.7]) { add(b, circle(px0 + gx * pw, py0 + 0.62 * ph, 0.12 * pw)); b.thin.push([[px0 + gx * pw, py0 + 0.62 * ph], [px0 + gx * pw + 0.07 * pw, py0 + 0.62 * ph - 0.07 * pw]]); }
      const ox = px0 + 0.82 * pw;
      b.tube.push([[ox, py0 - 0.05 * ph], [ox, portY], [portX + 0.04 * Dact, portY]]);
    } else b.tube.push([[portX + 0.14 * Dact, portY], [portX + 0.04 * Dact, portY]]);
    add(b, rect(portX, portY - 0.025 * Dact, portX + 0.045 * Dact, portY + 0.025 * Dact));
    dims["Actuator dia (typical)"] = Dact; dl["Actuator dia (typical)"] = [[cx - R, yUf - uch * 0.5], [cx + R, yUf - uch * 0.5], [0, -1]];
    const Hd = -(hwOn ? yTop : yDome - 0.03 * Dact);
    dims["Height (typical)"] = r2(Hd); dl["Height (typical)"] = [[cx + R + 0.03 * Dact, 0], [cx + R + 0.03 * Dact, -Hd]];
    void Htop;
    return finish(b, { L, dims, dl, arrowAt: [cx, 0.28 * ry, Math.min(0.3 * L, 0.5 * rx)], tubeW: Math.max(1.5, 0.012 * Dact) });
  }

  function finish(b, { L, dims, dl, arrowAt, tubeW }) {
    const all = [...b.seq.map(q => q[0]), ...b.tube].flat();
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const lw = r2(0.45 + 0.0032 * Math.max(x1 - x0, y1 - y0));
    if (b.tube.length) { x1 += tubeW; y0 -= tubeW; }
    const strokes = [];
    if (b.thin.length) strokes.push([r2(lw * 0.5), b.thin.map(P => dp(P, false)).join("")]);
    if (b.hidden.length) strokes.push([r2(lw * 0.55), b.hidden.map(P => dp(P, false)).join(""), `${r2(lw * 4)} ${r2(lw * 2.5)}`]);
    if (b.tube.length) strokes.push([r2(tubeW), b.tube.map(P => dp(P, false)).join("")]);
    let arrow = null;
    if (arrowAt) arrow = [flowArrow(...arrowAt).map(p => `${r2(p[0])},${r2(p[1])}`).join(" "), r2(lw * 0.6)];
    return { box: [r2(x0 - lw / 2), r2(y0 - lw / 2), r2(x1 - x0 + lw), r2(y1 - y0 + lw)], lw,
      seq: b.seq.map(([P, c]) => [dp(P), c]), fill: b.seq.map(q => dp(q[0])).join(""), strokes, arrow,
      ports: [[0, 0], [L, 0]], dims, dimLines: dl };
  }

  const POS = { k: "pos", label: "Shown", vals: [["open", "Open"], ["closed", "Closed"]] };
  const endsFor = (small, big) => s => [...(small.includes(s) ? ENDS_SMALL : []), ...(big.includes(s) ? ENDS_FL : [])];
  window.VALVES = {
    GATE: { name: "Gate valve", type: "Gate valve, OS&Y, rising stem", sizes: ALL, variantsFor: endsFor(SMALL, BIG), opts: [POS], defaults: { pos: "open" },
      std: v => cls(v) === 800 ? "API 602 (typical)" : "ASME B16.10", build: (s, v, o) => handValve("GATE", s, v, o),
      desc: (v, o) => `Gate valve, OS&Y, ${cls(v) === 800 ? "Class 800 forged" : `Class ${cls(v)} cast steel`}${o.pos === "closed" ? ", normally closed" : ""}` },
    GLOBE: { name: "Globe valve", type: "Globe valve, OS&Y, rising stem", sizes: ALL, variantsFor: endsFor(SMALL, BIG), opts: [POS], defaults: { pos: "open" },
      std: v => cls(v) === 800 ? "API 602 (typical)" : "ASME B16.10", build: (s, v, o) => handValve("GLOBE", s, v, o),
      desc: (v, o) => `Globe valve, OS&Y, ${cls(v) === 800 ? "Class 800 forged" : `Class ${cls(v)} cast steel`}${o.pos === "closed" ? ", normally closed" : ""}` },
    CV: { name: "Control valve", type: "Globe control valve, spring and diaphragm actuator", sizes: CVS,
      variantsFor: s => [...(CVSM.includes(s) ? ENDS_SMALL : []), ...ENDS_FL],
      opts: [{ k: "fail", label: "Fail position", vals: [["FC", "Fail closed"], ["FO", "Fail open"]] },
        { k: "posr", label: "Positioner", vals: [[1, "Yes"], [0, "No"]] }, { k: "hw", label: "Handwheel", vals: [[0, "No"], [1, "Yes"]] }],
      defaults: { fail: "FC", posr: 1, hw: 0 },
      std: v => cls(v) === 800 ? "ISA-75.08.03" : "ISA-75.08.01", build: controlValve,
      desc: (v, o) => `Globe control valve, ${o.fail === "FO" ? "fail open" : "fail closed"}${o.posr ? ", positioner" : ""}${o.hw ? ", handwheel" : ""}` }
  };
})();
