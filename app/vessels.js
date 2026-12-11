// Flash vessels drawn from a size table, not traced (Mason, 2026-12-11: "a set of flash vessels similar to what you did for
// control, gate, and globe valves"). Built like app/valves.js: every size, nozzle rating and option comes from the tables
// below, so there is nothing to add per size.
// No Spirax TI was used. The shell is standard pipe (ASME B36.10 OD and standard wall) with 2:1 elliptical heads; the
// height, nozzle sizes, nozzle projections and legs are typical values, and the panel says so. When the Spirax FV TI is
// attached, put its numbers in SHELL / TT / NOZ (or add the FV models as their own sizes) and nothing else changes.
// Layout: vertical vessel, condensate inlet on the side (left as placed, Mirror for right) 60 % of the way up the shell,
// flash steam outlet on the top head, condensate outlet on the bottom head, vent / safety valve tapping (NPT coupling)
// on the top head beside the steam outlet. mm, y down. Origin on the vessel centreline at the inlet height.
// Views: front; top (looking down the vessel, inlet to the left); side (looking at the inlet, which faces you).
// Fluids "Coloured" (front view): the shell in section, flash steam red over condensate blue, as the U-tube exchanger.
(function () {
  const SIZES = ['6"', '8"', '10"', '12"', '14"', '16"', '18"', '20"', '24"'];
  const T = (keys, vals) => Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  // shell OD and standard wall (ASME B36.10), mm
  const SHELL = T(SIZES, [[168.3, 7.11], [219.1, 8.18], [273.0, 9.27], [323.8, 9.53], [355.6, 9.53], [406.4, 9.53], [457.0, 9.53], [508.0, 9.53], [610.0, 9.53]]);
  // shell length, tangent to tangent, mm (typical: 24" to 72")
  const TT = T(SIZES, [610, 762, 914, 1067, 1219, 1219, 1372, 1524, 1829]);
  // nozzles (typical): condensate inlet, flash steam outlet, condensate outlet, vent / safety valve tapping
  const NOZ = T(SIZES, [['1"', '2"', '1"', '1/2"'], ['1-1/2"', '3"', '1-1/2"', '3/4"'], ['2"', '4"', '1-1/2"', '1"'], ['2"', '4"', '2"', '1"'],
    ['2-1/2"', '6"', '2"', '1"'], ['3"', '6"', '2"', '1"'], ['3"', '8"', '2-1/2"', '1"'], ['4"', '8"', '3"', '1"'], ['4"', '10"', '3"', '1"']]);
  const NPS = ['1/2"', '3/4"', '1"', '1-1/4"', '1-1/2"', '2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"'];
  const OD = T(NPS, [21.3, 26.7, 33.4, 42.2, 48.3, 60.3, 73.0, 88.9, 114.3, 168.3, 219.1, 273.0]);
  // ASME B16.11 Class 3000 coupling OD (band), mm: screwed nozzles and the vent tapping
  const CPL = { '1/2"': 38, '3/4"': 46, '1"': 56, '1-1/4"': 62, '1-1/2"': 75, '2"': 84 };
  // ASME B16.5 flanges, mm: OD, thickness (without the 1.6 raised face), raised face OD, bolt circle, bolt hole, bolts
  const FL = {
    150: { '1"': [108, 14.3, 51, 79.4, 15.9, 4], '1-1/2"': [127, 17.5, 73, 98.4, 15.9, 4], '2"': [152, 19.1, 92, 120.7, 19.1, 4],
      '2-1/2"': [178, 22.3, 105, 139.7, 19.1, 4], '3"': [191, 23.9, 127, 152.4, 19.1, 4], '4"': [229, 23.9, 157, 190.5, 19.1, 8],
      '6"': [279, 25.4, 216, 241.3, 22.2, 8], '8"': [343, 28.6, 270, 298.5, 22.2, 8], '10"': [406, 30.2, 324, 362.0, 25.4, 12] },
    300: { '1"': [124, 17.5, 51, 88.9, 19.1, 4], '1-1/2"': [156, 20.6, 73, 114.3, 22.2, 4], '2"': [165, 22.3, 92, 127.0, 19.1, 8],
      '2-1/2"': [191, 25.4, 105, 149.2, 22.2, 8], '3"': [210, 28.6, 127, 168.3, 22.2, 8], '4"': [254, 31.8, 157, 200.0, 22.2, 8],
      '6"': [318, 36.5, 216, 269.9, 22.2, 12], '8"': [381, 41.3, 270, 330.2, 25.4, 12], '10"': [444, 47.6, 324, 387.4, 28.6, 16] }
  };
  const NOMMM = s => s.replace('"', "").split("-").reduce((a, p) => a + (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p), 0) * 25.4;
  // flanged nozzle projection from the shell or head surface to the flange face (typical); screwed: coupling stands 45 proud
  const PROJ = n => NOMMM(n) <= 102 ? 152 : NOMMM(n) <= 204 ? 203 : 254;
  const cls = v => v === "Class 300 RF" ? 300 : v === "Class 150 RF" ? 150 : 0;
  const ENDS_FL = ["Class 150 RF", "Class 300 RF"];
  // screwed only where every main nozzle is 2" or smaller
  const variantsFor = s => [...(NOZ[s].slice(0, 3).every(n => CPL[n]) ? ["NPT"] : []), ...ENDS_FL];
  const STEAM = "#ee6b5f", COND = "#4c93e2";

  // ------------------------------------------------------------ drawing helpers (as app/valves.js)
  const PI = Math.PI, r2 = v => Math.round(v * 100) / 100;
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const arc = (cx, cy, rx, ry, a0, a1, n) => {
    n = n || Math.max(6, Math.ceil(Math.abs(a1 - a0) / (PI / 28)));
    const o = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return o;
  };
  function rrect(x0, y0, x1, y1, r) {
    const o = [], k = (cx, cy, a0) => r > 0.05 ? o.push(...arc(cx, cy, r, r, a0, a0 + PI / 2, 6)) : o.push([cx + r * Math.cos(a0), cy + r * Math.sin(a0)]);
    k(x0 + r, y0 + r, PI); k(x1 - r, y0 + r, -PI / 2); k(x1 - r, y1 - r, 0); k(x0 + r, y1 - r, PI / 2);
    return o;
  }
  const circ = (cx, cy, r) => arc(cx, cy, r, r, 0, 2 * PI, Math.min(96, Math.max(28, Math.ceil(r / 3)))).slice(0, -1);
  const closed = P => P.concat([P[0]]);
  const dp = (P, close = true) => "M" + P.map(p => `${r2(p[0])},${r2(p[1])}`).join("L") + (close ? "Z" : "");
  function B() { return { seq: [], thin: [], hidden: [] }; }
  const add = (b, P, c) => b.seq.push([P, c || "m"]);
  function flowArrow(cx, cy, L) {
    const h1 = L * 0.11, h2 = L * 0.26, hl = L * 0.36, x0 = cx - L / 2, x1 = cx + L / 2 - hl, x2 = cx + L / 2;
    return [[x0, cy - h1], [x1, cy - h1], [x1, cy - h2], [x2, cy], [x1, cy + h2], [x1, cy + h1], [x0, cy + h1]];
  }

  // A nozzle in its own frame (a along the nozzle from its base o, out of the vessel along u; w across it), mapped onto the
  // sheet. Flanged: pipe, weld neck hub, flange, raised face, bolt holes hidden. Screwed: Class 3000 coupling.
  function nozzle(b, o, u, Lz, n, c, hid) {
    const v = [-u[1], u[0]], m = P => P.map(([a, w]) => [o[0] + u[0] * a + v[0] * w, o[1] + u[1] * a + v[1] * w]);
    const od = OD[n];
    if (!c) {
      const H = CPL[n];
      add(b, m(rect(0, -H / 2, Lz, H / 2)));
      for (const a of [Lz - 0.18 * H, Lz - 0.3 * H]) b.thin.push(m([[a, -H / 2], [a, H / 2]]));
      return;
    }
    const [D, t, rf, bcd, hole, nb] = FL[c][n], uF = Lz - 1.6, uB = uF - t;
    const hubL = Math.max(12, 0.35 * t + 0.15 * od), hubR = Math.min(D / 2 - 6, od / 2 + Math.max(5, 0.1 * od));
    add(b, m(rect(0, -od / 2, uB - hubL + 0.5, od / 2)));
    add(b, m([[uB - hubL, -od / 2], [uB, -hubR], [uB, hubR], [uB - hubL, od / 2]]));
    add(b, m(rrect(uB, -D / 2, uF, D / 2, Math.min(2.5, t * 0.15))));
    add(b, m(rect(uF, -rf / 2, Lz, rf / 2)));
    if (hid) { const yh = bcd / 2 * Math.cos(PI / nb); for (const s of [-1, 1]) for (const e of [-hole / 2, hole / 2]) b.hidden.push(m([[uB, s * yh + e], [uF, s * yh + e]])); }
  }
  // a nozzle seen face on: flange, raised face, bolt holes and bore; screwed: the coupling end and its thread
  function nozzleFace(b, cx, cy, n, c) {
    const od = OD[n];
    if (!c) { add(b, circ(cx, cy, CPL[n] / 2)); add(b, circ(cx, cy, 0.44 * od), "d"); return; }
    const [D, , rf, bcd, hole, nb] = FL[c][n];
    add(b, circ(cx, cy, D / 2)); add(b, circ(cx, cy, rf / 2));
    for (let k = 0; k < nb; k++) { const t = -PI / 2 + PI / nb + 2 * PI * k / nb; add(b, circ(cx + bcd / 2 * Math.cos(t), cy + bcd / 2 * Math.sin(t), hole / 2), "d"); }
    add(b, circ(cx, cy, 0.44 * od), "d");
  }

  // ------------------------------------------------------------ the numbers every view is drawn from
  function geom(size, variant) {
    const [D, wt] = SHELL[size], R = D / 2, H = TT[size], hd = D / 4, [nIn, nSt, nCo, nV] = NOZ[size], c = cls(variant);
    const ytt = -0.4 * H, ybt = 0.6 * H, yCt = ytt - hd, yCb = ybt + hd;        // tangent lines and head crowns
    const pj = n => c ? PROJ(n) : 45;
    const yST = yCt - pj(nSt), yCO = yCb + pj(nCo), xIn = -(R + pj(nIn));    // nozzle faces
    const Hv = CPL[nV], xv = Math.max(OD[nSt] / 2 + Hv / 2 + 8, Math.min(0.32 * D, R - Hv / 2 - 0.04 * D));
    const ysurf = x => ytt - hd * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));    // top head surface
    const yVF = ysurf(xv - Hv / 2) - 45;                                       // vent coupling face
    const w = Math.max(38, Math.min(76, 0.12 * D)), xl = 0.707 * R + 0.15 * w;  // legs: 4 angles at 45°, welded to the shell
    const yLt = ybt - Math.min(0.25 * H, 1.6 * D), yFl = Math.max(yCO + 100, yCb + 450);
    return { D, wt, R, H, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yCt, yCb, yST, yCO, xIn, Hv, xv, ysurf, yVF, w, xl, yLt, yFl };
  }
  // shell and both heads as one outline (heads 2:1 elliptical: depth D/4)
  const capsule = (R, hd, ytt, ybt) => [...arc(0, ytt, R, hd, PI, 2 * PI, 40), ...arc(0, ybt, R, hd, 0, PI, 40)];
  function leg(b, g, s) {
    const { w, xl, yLt, yFl } = g, x = s * xl, bp = 10;
    add(b, [[x - w / 2, yLt + (s < 0 ? 0.45 * w : 0)], [x + w / 2, yLt + (s > 0 ? 0.45 * w : 0)], [x + w / 2, yFl - bp], [x - w / 2, yFl - bp]]);
    b.thin.push([[x - s * 0.12 * w, yLt + 0.3 * w], [x - s * 0.12 * w, yFl - bp]]);           // heel of the angle
    add(b, rect(x - 0.9 * w, yFl - bp, x + 0.9 * w, yFl));                                   // base plate
  }

  // ------------------------------------------------------------ front view
  function front(g, o) {
    const { R, wt, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yCt, yCb, yST, yCO, xIn, xv, ysurf, yVF } = g, b = B(), legs = o.legs !== "none";
    const cut = o.fluids === "coloured";
    if (legs && cut) { for (const s of [-1, 1]) leg(b, g, s); b.thin.length = 0; }   // in section the near legs are cut away: these are the far ones
    nozzle(b, [0, ytt], [0, -1], ytt - yST, nSt, c, true);                       // flash steam out
    nozzle(b, [0, ybt], [0, 1], yCO - ybt, nCo, c, true);                        // condensate out
    nozzle(b, [0, 0], [-1, 0], -xIn, nIn, c, true);                              // condensate in
    nozzle(b, [xv, ytt], [0, -1], ytt - yVF, nV, 0, false);                      // vent / safety valve tapping
    add(b, capsule(R, hd, ytt, ybt));
    if (cut) {
      const ri = R - wt, hi = hd - wt, yL = ybt - 0.15 * g.H;
      add(b, capsule(ri, hi, ytt, ybt), STEAM);
      add(b, [[-ri, yL], [ri, yL], ...arc(0, ybt, ri, hi, 0, PI, 40)], COND);
      const bore = (n, f) => f * OD[n] * 0.86 / 2;
      add(b, rect(-R - 0.5, -bore(nIn, 1), -ri + 0.5, bore(nIn, 1)), STEAM);
      add(b, rect(-bore(nSt, 1), yCt - 0.5, bore(nSt, 1), yCt + wt + 0.5), STEAM);
      add(b, rect(-bore(nCo, 1), yCb - wt - 0.5, bore(nCo, 1), yCb + 0.5), COND);
      add(b, rect(xv - bore(nV, 1), ysurf(xv) - 0.5, xv + bore(nV, 1), ysurf(xv) + wt + 1.5), STEAM);
    } else {
      for (const y of [ytt, ybt]) b.thin.push([[-R, y], [R, y]]);               // head to shell seams
      if (legs) for (const s of [-1, 1]) leg(b, g, s);
    }
    const L = Math.min(0.3 * g.D, 140);
    return finish(b, g, o, {
      ports: [[xIn, 0, 180], [0, yST, 270], [0, yCO, 90], [xv, yVF, 270]],
      arrowAt: [-R + 0.05 * g.D + L / 2, 0, L],
      dl: { "Shell OD": [[-R, ytt], [R, ytt], [0, -1]], "Shell, tangent to tangent (typical)": [[R, ytt], [R, ybt]],
        "Steam outlet face to condensate outlet face": [[R + 0.05 * g.D, yST], [R + 0.05 * g.D, yCO]],
        "Inlet face to vessel centreline": [[xIn, 0], [0, 0]], "Inlet centre above bottom tangent": [[-R, 0], [-R, ybt]],
        ...(legs ? { "Floor to bottom tangent (typical)": [[-g.xl - 0.9 * g.w, g.yFl], [-g.xl - 0.9 * g.w, ybt]] } : {}) }
    });
  }

  // ------------------------------------------------------------ top view: looking down the vessel, inlet to the left
  function top(g, o) {
    const { R, nIn, nSt, nV, c, xIn, xv, w, xl } = g, b = B(), legs = o.legs !== "none";
    if (legs) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      add(b, rect(sx * xl - 0.9 * w, sy * xl - 0.9 * w, sx * xl + 0.9 * w, sy * xl + 0.9 * w));   // base plates
      const hx = sx * (xl - 0.35 * w), hy = sy * (xl - 0.35 * w), t = Math.max(5, 0.12 * w);   // angle: heel toward the shell
      add(b, [[hx, hy], [hx + sx * w, hy], [hx + sx * w, hy + sy * t], [hx + sx * t, hy + sy * t], [hx + sx * t, hy + sy * w], [hx, hy + sy * w]]);
    }
    nozzle(b, [0, 0], [-1, 0], -xIn, nIn, c, false);
    add(b, circ(0, 0, R));
    b.thin.push(closed(circ(0, 0, 0.8 * R)));                                     // where the head turns over (knuckle)
    nozzleFace(b, xv, 0, nV, 0);
    nozzleFace(b, 0, 0, nSt, c);
    return finish(b, g, o, {
      ports: [[xIn, 0, 180], [0, 0, null], [0, 0, null], [xv, 0, null]], arrowAt: null,
      dl: { "Shell OD": [[-R, 0], [R, 0], [0, 1]], "Inlet face to vessel centreline": [[xIn, 0], [0, 0]] }
    });
  }

  // ------------------------------------------------------------ side view: looking at the inlet, which faces you
  function side(g, o) {
    const { R, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yST, yCO, yVF } = g, b = B(), legs = o.legs !== "none";
    nozzle(b, [0, ytt], [0, -1], ytt - yVF, nV, 0, false);                       // vent, behind the steam outlet
    b.thin.length = 0;                                                           // its thread lines would show through the outlet
    nozzle(b, [0, ytt], [0, -1], ytt - yST, nSt, c, true);
    nozzle(b, [0, ybt], [0, 1], yCO - ybt, nCo, c, true);
    add(b, capsule(R, hd, ytt, ybt));
    for (const y of [ytt, ybt]) b.thin.push([[-R, y], [R, y]]);
    if (legs) for (const s of [-1, 1]) leg(b, g, s);
    nozzleFace(b, 0, 0, nIn, c);
    return finish(b, g, o, {
      ports: [[0, 0, null], [0, yST, 270], [0, yCO, 90], [0, yVF, 270]], arrowAt: null,
      dl: { "Shell OD": [[-R, ytt], [R, ytt], [0, -1]], "Steam outlet face to condensate outlet face": [[R + 0.05 * g.D, yST], [R + 0.05 * g.D, yCO]],
        "Inlet centre above bottom tangent": [[R, 0], [R, ybt]] }
    });
  }

  function finish(b, g, o, { ports, arrowAt, dl }) {
    const all = b.seq.map(q => q[0]).flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const lw = r2(0.45 + 0.0032 * Math.max(x1 - x0, y1 - y0)), strokes = [];
    if (b.thin.length) strokes.push([r2(lw * 0.5), b.thin.map(P => dp(P, false)).join("")]);
    if (b.hidden.length) strokes.push([r2(lw * 0.55), b.hidden.map(P => dp(P, false)).join(""), `${r2(lw * 4)} ${r2(lw * 2.5)}`]);
    const nz = n => g.c ? `${n} Class ${g.c} RF` : `${n} NPT`;
    const dims = { "Shell OD": g.D, "Shell, tangent to tangent (typical)": g.H, "Steam outlet face to condensate outlet face": r2(g.yCO - g.yST),
      "Inlet face to vessel centreline": r2(-g.xIn), "Inlet centre above bottom tangent": r2(g.ybt),
      ...(o.legs !== "none" ? { "Floor to bottom tangent (typical)": r2(g.yFl - g.ybt) } : {}),
      "Condensate inlet": nz(g.nIn), "Flash steam outlet": nz(g.nSt), "Condensate outlet": nz(g.nCo), "Vent / safety valve tapping": `${g.nV} NPT` };
    return { box: [r2(x0 - lw / 2), r2(y0 - lw / 2), r2(x1 - x0 + lw), r2(y1 - y0 + lw)], lw,
      seq: b.seq.map(([P, c]) => [dp(P), c]), fill: b.seq.map(q => dp(q[0])).join(""), strokes,
      arrow: arrowAt ? [flowArrow(...arrowAt).map(p => `${r2(p[0])},${r2(p[1])}`).join(" "), r2(lw * 0.6)] : null,
      ports, dims, dimLines: dl };
  }

  function build(size, variant, o) {
    const g = geom(size, variant);
    return o.view === "top" ? top(g, o) : o.view === "side" ? side(g, o) : front(g, o);
  }

  window.VESSELS = {
    FV: { name: "Flash vessel", type: "Vertical flash vessel, 2:1 elliptical heads", family: "Flash vessels", sizes: SIZES, sizeLabel: "Shell size",
      variantsFor, variantLabel: "Nozzles", ti: "Typical dimensions (no TI)",
      opts: [{ k: "view", label: "View", vals: [["front", "Front"], ["top", "Top"], ["side", "Side"]] },
        { k: "legs", label: "Supports", vals: [["legs", "Legs"], ["none", "None"]] },
        { k: "fluids", label: "Fluids", vals: [["plain", "Plain"], ["coloured", "Coloured"]] }],
      defaults: { view: "front", legs: "legs", fluids: "plain" },
      std: () => "Typical dimensions", build,
      desc: (v, o) => `Flash vessel, vertical, ${cls(v) ? `Class ${cls(v)} RF flanged nozzles` : "NPT nozzles"}${o.legs === "none" ? "" : ", on legs"}`,
      meta: (v, o) => "Shell is standard pipe with 2:1 elliptical heads; height, nozzle sizes and legs are typical, not from a Spirax TI." +
        (o.view === "top" ? " Top view: looking down the vessel, inlet to the left; the outlets are points at the centre." :
          o.view === "side" ? " Side view: looking at the inlet, which is a point at the centre." :
            o.fluids === "coloured" ? " Coloured: shell in section, flash steam red, condensate blue." : " Mirror (M) puts the inlet on the right.") }
  };
})();
