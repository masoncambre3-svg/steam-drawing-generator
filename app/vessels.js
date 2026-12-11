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
// Loop seal (Mason, 2026-12-11: U-seal on the condensate outlet, height typed in): outlet-size pipe drops from the bottom
// nozzle (mating weld neck flange, or threaded into the coupling), long-radius U at the bottom, riser, long-radius elbow
// out to the side away from the inlet. Seal height = outlet centreline to the centreline at the bottom of the U. The
// outlet sits below the vessel nozzle so the vessel drains; the legs get longer so the U clears the floor.
(function () {
  const SIZES = ['6"', '8"', '10"', '12"', '14"', '16"', '18"', '20"', '24"', '30"', '36"'];
  const T = (keys, vals) => Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  // shell OD and standard wall (ASME B36.10), mm
  const SHELL = T(SIZES, [[168.3, 7.11], [219.1, 8.18], [273.0, 9.27], [323.8, 9.53], [355.6, 9.53], [406.4, 9.53], [457.0, 9.53], [508.0, 9.53], [610.0, 9.53], [762.0, 9.53], [914.4, 9.53]]);
  // shell length, tangent to tangent, mm (typical: 24" to 96")
  const TT = T(SIZES, [610, 762, 914, 1067, 1219, 1219, 1372, 1524, 1829, 2134, 2438]);
  // nozzles (typical): condensate inlet, flash steam outlet, condensate outlet, vent / safety valve tapping
  const NOZ = T(SIZES, [['1"', '2"', '1"', '1/2"'], ['1-1/2"', '3"', '1-1/2"', '3/4"'], ['2"', '4"', '1-1/2"', '1"'], ['2"', '4"', '2"', '1"'],
    ['2-1/2"', '6"', '2"', '1"'], ['3"', '6"', '2"', '1"'], ['3"', '8"', '2-1/2"', '1"'], ['4"', '8"', '3"', '1"'], ['4"', '10"', '3"', '1"'], ['6"', '12"', '4"', '1"'], ['8"', '14"', '4"', '1"']]);
  const NPS = ['1/2"', '3/4"', '1"', '1-1/4"', '1-1/2"', '2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"', '12"', '14"'];
  const OD = T(NPS, [21.3, 26.7, 33.4, 42.2, 48.3, 60.3, 73.0, 88.9, 114.3, 168.3, 219.1, 273.0, 323.8, 355.6]);
  // ASME B16.11 Class 3000 coupling OD (band), mm: screwed nozzles and the vent tapping
  const CPL = { '1/2"': 38, '3/4"': 46, '1"': 56, '1-1/4"': 62, '1-1/2"': 75, '2"': 84 };
  // ASME B16.5 flanges, mm: OD, thickness (without the 1.6 raised face), raised face OD, bolt circle, bolt hole, bolts
  const FL = {
    150: { '1/2"': [89, 11.2, 35, 60.3, 15.9, 4], '3/4"': [98, 12.7, 43, 69.9, 15.9, 4], '1"': [108, 14.3, 51, 79.4, 15.9, 4], '1-1/2"': [127, 17.5, 73, 98.4, 15.9, 4], '2"': [152, 19.1, 92, 120.7, 19.1, 4],
      '2-1/2"': [178, 22.3, 105, 139.7, 19.1, 4], '3"': [191, 23.9, 127, 152.4, 19.1, 4], '4"': [229, 23.9, 157, 190.5, 19.1, 8],
      '6"': [279, 25.4, 216, 241.3, 22.2, 8], '8"': [343, 28.6, 270, 298.5, 22.2, 8], '10"': [406, 30.2, 324, 362.0, 25.4, 12],
      '12"': [483, 31.8, 381, 431.8, 25.4, 12], '14"': [533, 35.1, 413, 476.3, 28.6, 12] },
    300: { '1/2"': [95, 14.3, 35, 66.7, 15.9, 4], '3/4"': [117, 15.9, 43, 82.6, 19.1, 4], '1"': [124, 17.5, 51, 88.9, 19.1, 4], '1-1/2"': [156, 20.6, 73, 114.3, 22.2, 4], '2"': [165, 22.3, 92, 127.0, 19.1, 8],
      '2-1/2"': [191, 25.4, 105, 149.2, 22.2, 8], '3"': [210, 28.6, 127, 168.3, 22.2, 8], '4"': [254, 31.8, 157, 200.0, 22.2, 8],
      '6"': [318, 36.5, 216, 269.9, 22.2, 12], '8"': [381, 41.3, 270, 330.2, 25.4, 12], '10"': [444, 47.6, 324, 387.4, 28.6, 16],
      '12"': [521, 50.8, 381, 450.8, 31.8, 16], '14"': [584, 53.8, 413, 514.4, 31.8, 20] }
  };
  const NOMMM = s => s.replace('"', "").split("-").reduce((a, p) => a + (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p), 0) * 25.4;
  // flanged nozzle projection from the shell or head surface to the flange face (typical); screwed: coupling stands 45 proud
  const PROJ = n => NOMMM(n) <= 102 ? 152 : NOMMM(n) <= 204 ? 203 : 254;
  const cls = v => v === "Class 300 RF" ? 300 : v === "Class 150 RF" ? 150 : 0;
  const ENDS_FL = ["Class 150 RF", "Class 300 RF"];
  // screwed nozzles (2" and smaller) offered on shells up to 12"; first choice only where every standard nozzle is 2" or smaller
  const variantsFor = s => NOZ[s].slice(0, 3).every(n => CPL[n]) ? ["NPT", ...ENDS_FL] : SIZES.indexOf(s) <= 3 ? [...ENDS_FL, "NPT"] : ENDS_FL;
  // Connection sizes (Mason, 2026-12-11: "adjust size of the connections into and out of the flash vessel"). Each is
  // "" (the table size for the shell) or a size picked in the panel. A main nozzle can be up to 60 % of the shell OD and
  // must have a flange (or, NPT, a coupling) in the tables; the vent is an NPT coupling, 1/2" to 2". A pick that does not
  // fit the shell or the nozzle type falls back to the standard size (NPT: the largest coupling at or under it).
  const MAIN = ['1/2"', '3/4"', '1"', '1-1/2"', '2"', '2-1/2"', '3"', '4"', '6"', '8"', '10"', '12"', '14"'];
  const VENTS = ['1/2"', '3/4"', '1"', '1-1/2"', '2"'];
  const NKEYS = ["nIn", "nSt", "nCo", "nV"];
  const allowed = (size, variant, i) => {
    const D = SHELL[size][0], c = cls(variant);
    return i === 3 ? VENTS.filter(n => CPL[n] <= 0.5 * D) : MAIN.filter(n => OD[n] <= 0.6 * D && (c ? FL[c][n] : CPL[n]));
  };
  function nozzles(size, variant, o) {
    return NOZ[size].map((std, i) => {
      const ok = allowed(size, variant, i), pick = o && o[NKEYS[i]];
      if (pick && ok.includes(pick)) return pick;
      if (ok.includes(std)) return std;
      return ok.filter(n => NOMMM(n) <= NOMMM(std)).pop() || ok[0];
    });
  }
  const STEAM = "#ee6b5f", COND = "#4c93e2";
  // ASME B16.9 long-radius 90° elbow, centre to end, mm (loop seal bends)
  const LR = { '1/2"': 38, '3/4"': 29, '1"': 38, '1-1/4"': 48, '1-1/2"': 57, '2"': 76, '2-1/2"': 95, '3"': 114, '4"': 152, '6"': 229, '8"': 305,
    '10"': 381, '12"': 457, '14"': 533 };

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
  function geom(size, variant, o) {
    const [D, wt] = SHELL[size], R = D / 2, H = TT[size], hd = D / 4, [nIn, nSt, nCo, nV] = nozzles(size, variant, o), c = cls(variant);
    const ytt = -0.4 * H, ybt = 0.6 * H, yCt = ytt - hd, yCb = ybt + hd;        // tangent lines and head crowns
    const pj = n => c ? PROJ(n) : 45;
    const yST = yCt - pj(nSt), yCO = yCb + pj(nCo), xIn = -(R + pj(nIn));    // nozzle faces
    const Hv = CPL[nV], vLo = OD[nSt] / 2 + Hv / 2 + 8, vHi = R - Hv / 2 - 0.04 * D, vSide = vLo > vHi;
    const xv = vSide ? R + 45 : Math.max(vLo, Math.min(0.32 * D, vHi));
    const ysurf = x => ytt - hd * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));    // top head surface
    const yv = ytt + Math.max(Hv, 0.06 * H);                                   // side vent height, just under the top seam
    const yVF = vSide ? yv : ysurf(xv - Hv / 2) - 45;                          // vent coupling face (side vent: its centreline)
    let loop = null;
    if (o.loop === "outlet") {
      const Re = LR[nCo], r = OD[nCo] / 2;
      let yS = yCO - 20;                                                         // pipe top: in the coupling, or under the mating flange
      if (c) { const [, t] = FL[c][nCo]; yS = yCO + 1.6 + t + Math.max(12, 0.35 * t + 0.15 * OD[nCo]) + 2; }
      const yO = yS + Math.max(2 * Re, 150), Hs = Math.max(+o.seal || 0, 2 * Re + 25), yB = yO + Hs;
      loop = { Re, r, yS, yO, Hs, yB, yU: yB - Re, yT: yO + Re };
    }
    const w = Math.max(38, Math.min(102, 0.12 * D)), xl = 0.707 * R + 0.15 * w;  // legs: 4 angles at 45°, welded to the shell
    if (loop) {                                                                  // riser clear of the near leg and its base plate
      const { Re, r } = loop; loop.X = o.legs === "none" ? 2 * Re : Math.max(2 * Re, xl + 0.9 * w + r + 25);
      loop.xo = loop.X + Re + Math.max(150, 2 * Re);
    }
    const yLt = ybt - Math.min(0.25 * H, 1.6 * D), yFl = Math.max(yCO + 100, yCb + 450, loop ? loop.yB + loop.r + 100 : -Infinity);
    return { D, wt, R, H, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yCt, yCb, yST, yCO, xIn, Hv, xv, vSide, ysurf, yVF, w, xl, yLt, yFl, loop };
  }
  // shell and both heads as one outline (heads 2:1 elliptical: depth D/4)
  const capsule = (R, hd, ytt, ybt) => [...arc(0, ytt, R, hd, PI, 2 * PI, 40), ...arc(0, ybt, R, hd, 0, PI, 40)];
  function leg(b, g, s) {
    const { w, xl, yLt, yFl } = g, x = s * xl, bp = 10;
    add(b, [[x - w / 2, yLt + (s < 0 ? 0.45 * w : 0)], [x + w / 2, yLt + (s > 0 ? 0.45 * w : 0)], [x + w / 2, yFl - bp], [x - w / 2, yFl - bp]]);
    b.thin.push([[x - s * 0.12 * w, yLt + 0.3 * w], [x - s * 0.12 * w, yFl - bp]]);           // heel of the angle
    add(b, rect(x - 0.9 * w, yFl - bp, x + 0.9 * w, yFl));                                   // base plate
  }

  // loop seal in elevation: mating flange (flanged nozzle), down leg, U, riser, elbow out, outlet run
  function loopFront(b, g) {
    const { c, nCo, yCO, loop: L } = g, { Re, r, yS, yU, yT, xo, X } = L;
    if (c) {
      const [D, t, rf] = FL[c][nCo], od = OD[nCo], hubL = Math.max(12, 0.35 * t + 0.15 * od), hubR = Math.min(D / 2 - 6, od / 2 + Math.max(5, 0.1 * od));
      const yF = yCO + 1.6, yBk = yF + t;
      add(b, rect(-r, yBk + hubL - 0.5, r, yU));
      add(b, [[-hubR, yBk], [hubR, yBk], [r, yBk + hubL], [-r, yBk + hubL]]);
      add(b, rrect(-D / 2, yF, D / 2, yBk, Math.min(2.5, t * 0.15)));
      add(b, rect(-rf / 2, yCO, rf / 2, yF));
    } else add(b, rect(-r, yS, r, yU));
    add(b, rect(X - r, yT, X + r, yU));                                                        // riser
    // U: two long-radius 90s, with a straight between them when the riser has to clear a leg
    if (X - 2 * Re > 0.5) add(b, rect(Re, yU + Re - r, X - Re, yU + Re + r));
    add(b, [...arc(Re, yU, Re + r, Re + r, PI, PI / 2, 12), ...arc(Re, yU, Re - r, Re - r, PI / 2, PI, 12)]);
    add(b, [...arc(X - Re, yU, Re + r, Re + r, PI / 2, 0, 12), ...arc(X - Re, yU, Re - r, Re - r, 0, PI / 2, 12)]);
    add(b, [...arc(X + Re, yT, Re + r, Re + r, PI, 1.5 * PI, 12), ...arc(X + Re, yT, Re - r, Re - r, 1.5 * PI, PI, 12)]);   // elbow out
    add(b, rect(X + Re, yT - Re - r, xo, yT - Re + r));                                       // outlet run
    for (const x of [-r, X - r]) b.thin.push([[x, yU], [x + 2 * r, yU]]);                   // butt welds
    for (const x of new Set([Re, X - Re])) b.thin.push([[x, yU + Re - r], [x, yU + Re + r]]);
    b.thin.push([[X - r, yT], [X + r, yT]], [[X + Re, yT - Re - r], [X + Re, yT - Re + r]]);
  }

  // ------------------------------------------------------------ front view
  function front(g, o) {
    const { R, wt, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yCt, yCb, yST, yCO, xIn, xv, ysurf, yVF } = g, b = B(), legs = o.legs !== "none";
    const cut = o.fluids === "coloured";
    if (legs && cut) { for (const s of [-1, 1]) leg(b, g, s); b.thin.length = 0; }   // in section the near legs are cut away: these are the far ones
    if (g.loop) loopFront(b, g);
    nozzle(b, [0, ytt], [0, -1], ytt - yST, nSt, c, true);                       // flash steam out
    nozzle(b, [0, ybt], [0, 1], yCO - ybt, nCo, c, true);                        // condensate out
    nozzle(b, [0, 0], [-1, 0], -xIn, nIn, c, true);                              // condensate in
    if (g.vSide) nozzle(b, [0, yVF], [1, 0], xv, nV, 0, false);                 // vent / safety valve tapping: on the shell
    else nozzle(b, [xv, ytt], [0, -1], ytt - yVF, nV, 0, false);                 // or on the top head
    add(b, capsule(R, hd, ytt, ybt));
    if (cut) {
      const ri = R - wt, hi = hd - wt, yL = ybt - 0.15 * g.H;
      add(b, capsule(ri, hi, ytt, ybt), STEAM);
      add(b, [[-ri, yL], [ri, yL], ...arc(0, ybt, ri, hi, 0, PI, 40)], COND);
      const bore = (n, f) => f * OD[n] * 0.86 / 2;
      add(b, rect(-R - 0.5, -bore(nIn, 1), -ri + 0.5, bore(nIn, 1)), STEAM);
      add(b, rect(-bore(nSt, 1), yCt - 0.5, bore(nSt, 1), yCt + wt + 0.5), STEAM);
      add(b, rect(-bore(nCo, 1), yCb - wt - 0.5, bore(nCo, 1), yCb + 0.5), COND);
      if (g.vSide) add(b, rect(R - wt - 0.5, yVF - bore(nV, 1), R + 0.5, yVF + bore(nV, 1)), STEAM);
      else add(b, rect(xv - bore(nV, 1), ysurf(xv) - 0.5, xv + bore(nV, 1), ysurf(xv) + wt + 1.5), STEAM);
    } else {
      for (const y of [ytt, ybt]) b.thin.push([[-R, y], [R, y]]);               // head to shell seams
      if (legs) for (const s of [-1, 1]) leg(b, g, s);
    }
    const L = Math.min(0.3 * g.D, 140);
    return finish(b, g, o, {
      ports: [[xIn, 0, 180], [0, yST, 270], g.loop ? [g.loop.xo, g.loop.yO, 0] : [0, yCO, 90], [xv, yVF, g.vSide ? 0 : 270]],
      arrowAt: [-R + 0.05 * g.D + L / 2, 0, L],
      dl: { "Shell OD": [[-R, ytt], [R, ytt], [0, -1]], "Shell, tangent to tangent (typical)": [[R, ytt], [R, ybt]],
        "Steam outlet face to condensate outlet face": [[R + 0.05 * g.D, yST], [R + 0.05 * g.D, yCO]],
        "Inlet face to vessel centreline": [[xIn, 0], [0, 0]], "Inlet centre above bottom tangent": [[-R, 0], [-R, ybt]],
        ...(legs ? { "Floor to bottom tangent (typical)": [[-g.xl - 0.9 * g.w, g.yFl], [-g.xl - 0.9 * g.w, ybt]] } : {}),
        ...(g.loop ? { "Loop seal height": [[g.loop.xo, g.loop.yO], [g.loop.xo, g.loop.yB]] } : {}) }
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
    if (g.loop) { const { r, xo, X } = g.loop; add(b, rect(X, -r, xo, r)); add(b, circ(X, 0, r)); }   // riser and outlet run, below the vessel
    add(b, circ(0, 0, R));
    b.thin.push(closed(circ(0, 0, 0.8 * R)));                                     // where the head turns over (knuckle)
    if (g.vSide) nozzle(b, [0, 0], [1, 0], xv, nV, 0, false); else nozzleFace(b, xv, 0, nV, 0);
    nozzleFace(b, 0, 0, nSt, c);
    return finish(b, g, o, {
      ports: [[xIn, 0, 180], [0, 0, null], g.loop ? [g.loop.xo, 0, 0] : [0, 0, null], [xv, 0, g.vSide ? 0 : null]], arrowAt: null,
      dl: { "Shell OD": [[-R, 0], [R, 0], [0, 1]], "Inlet face to vessel centreline": [[xIn, 0], [0, 0]] }
    });
  }

  // ------------------------------------------------------------ side view: looking at the inlet, which faces you
  function side(g, o) {
    const { R, hd, nIn, nSt, nCo, nV, c, ytt, ybt, yST, yCO, yVF } = g, b = B(), legs = o.legs !== "none";
    if (!g.vSide) {                                                              // vent behind the steam outlet (a side vent is behind the shell)
      nozzle(b, [0, ytt], [0, -1], ytt - yVF, nV, 0, false);
      b.thin.length = 0;                                                         // its thread lines would show through the outlet
    }
    nozzle(b, [0, ytt], [0, -1], ytt - yST, nSt, c, true);
    if (g.loop) {                                                                // edge on: the riser is behind the down leg, the outlet runs away
      const { r, yU, Re } = g.loop, keep = b.thin.length;
      loopFront(b, Object.assign({}, g, { loop: Object.assign({}, g.loop, { Re: 1, X: 3 }) }));
      b.seq.splice(-6, 6); b.thin.length = keep;                                  // keep the flange and down leg only
      add(b, rect(-r, yU, r, yU + Re + r));
      b.thin.push([[-r, yU], [r, yU]]);
    }
    nozzle(b, [0, ybt], [0, 1], yCO - ybt, nCo, c, true);
    add(b, capsule(R, hd, ytt, ybt));
    for (const y of [ytt, ybt]) b.thin.push([[-R, y], [R, y]]);
    if (legs) for (const s of [-1, 1]) leg(b, g, s);
    nozzleFace(b, 0, 0, nIn, c);
    return finish(b, g, o, {
      ports: [[0, 0, null], [0, yST, 270], g.loop ? [0, g.loop.yO, null] : [0, yCO, 90], [0, yVF, g.vSide ? null : 270]], arrowAt: null,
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
      ...(g.loop ? { "Loop seal height": r2(g.loop.Hs) } : {}),
      "Condensate inlet": nz(g.nIn), "Flash steam outlet": nz(g.nSt), "Condensate outlet": nz(g.nCo), "Vent / safety valve tapping": `${g.nV} NPT` };
    return { box: [r2(x0 - lw / 2), r2(y0 - lw / 2), r2(x1 - x0 + lw), r2(y1 - y0 + lw)], lw,
      seq: b.seq.map(([P, c]) => [dp(P), c]), fill: b.seq.map(q => dp(q[0])).join(""), strokes,
      arrow: arrowAt ? [flowArrow(...arrowAt).map(p => `${r2(p[0])},${r2(p[1])}`).join(" "), r2(lw * 0.6)] : null,
      ports, dims, dimLines: dl };
  }

  function build(size, variant, o) {
    const g = geom(size, variant, o);
    return o.view === "top" ? top(g, o) : o.view === "side" ? side(g, o) : front(g, o);
  }

  window.VESSELS = {
    FV: { name: "Flash vessel", type: "Vertical flash vessel, 2:1 elliptical heads", family: "Flash vessels", sizes: SIZES, sizeLabel: "Shell size",
      variantsFor, variantLabel: "Nozzles", ti: "Typical dimensions (no TI)",
      opts: [{ k: "view", label: "View", vals: [["front", "Front"], ["top", "Top"], ["side", "Side"]] },
        { k: "legs", label: "Supports", vals: [["legs", "Legs"], ["none", "None"]] },
        { k: "fluids", label: "Fluids", vals: [["plain", "Plain"], ["coloured", "Coloured"]] },
        { k: "loop", label: "Loop seal", vals: [["none", "None"], ["outlet", "On condensate outlet"]] },
        { k: "seal", label: "Seal height", t: "len", min: 150, max: 15000, show: o => o.loop === "outlet" },
        ...["Condensate inlet", "Flash steam outlet", "Condensate outlet", "Vent / SV tapping (NPT)"].map((label, i) => ({ k: NKEYS[i], label, t: "nps",
          std: (s, v) => nozzles(s, v, null)[i], optsFor: (s, v) => allowed(s, v, i) }))],
      defaults: { view: "front", legs: "legs", fluids: "plain", loop: "none", seal: 914.4, nIn: "", nSt: "", nCo: "", nV: "" },
      std: () => "Typical dimensions", build,
      // the shell size comes third (the bill of materials passes it): the connection sizes are part of the description, so
      // vessels with different connections get their own lines
      desc: (v, o, s) => `Flash vessel, vertical, ${cls(v) ? `Class ${cls(v)} RF flanged nozzles` : "NPT nozzles"}` +
        (SHELL[s] ? (n => `: ${n[0]} in, ${n[1]} flash steam out, ${n[2]} condensate out, ${n[3]} vent`)(nozzles(s, v, o)) : "") +
        `${o.legs === "none" ? "" : ", on legs"}` + (o.loop === "outlet" ? `, ${Math.round(o.seal / 25.4)}" loop seal on the condensate outlet` : ""),
      meta: (v, o) => "Shell is standard pipe with 2:1 elliptical heads; height, nozzle sizes and legs are typical, not from a Spirax TI." +
        (o.view === "top" ? " Top view: looking down the vessel, inlet to the left; the outlets are points at the centre." :
          o.view === "side" ? " Side view: looking at the inlet, which is a point at the centre." :
            o.fluids === "coloured" ? " Coloured: shell in section, flash steam red, condensate blue." : " Mirror (M) puts the inlet on the right.") }
  };
})();
