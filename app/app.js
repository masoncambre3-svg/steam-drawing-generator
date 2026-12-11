// Steam Drawing Generator: the editor. Product drawings live in /products, one pack file per product.
// Product library: assembled from the pack files under /products (see app/loader.js)
const LIB = { families: [...SDG.families], groups: SDG.groups || {}, products: [], symbols: {} };
for (const pack of SDG.packs) {
  if (!LIB.families.includes(pack.product.family)) LIB.families.push(pack.product.family);
  LIB.products.push(pack.product); Object.assign(LIB.symbols, pack.symbols);
}
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// ASME B36.10 pipe: outside diameter and wall for schedule 40 and 80, mm
const PIPE = { '1/4"': [13.7, 2.24, 3.02], '3/8"': [17.1, 2.31, 3.20], '1/2"': [21.3, 2.77, 3.73], '3/4"': [26.7, 2.87, 3.91],
  '1"': [33.4, 3.38, 4.55], '1-1/4"': [42.2, 3.56, 4.85], '1-1/2"': [48.3, 3.68, 5.08], '2"': [60.3, 3.91, 5.54],
  '2-1/2"': [73.0, 5.16, 7.01], '3"': [88.9, 5.49, 7.62], '4"': [114.3, 6.02, 8.56], '5"': [141.3, 6.55, 9.53],
  '6"': [168.3, 7.11, 10.97], '8"': [219.1, 8.18, 12.70], '10"': [273.0, 9.27, 15.09], '12"': [323.8, 10.31, 17.48],
  '14"': [355.6, 11.13, 19.05], '16"': [406.4, 12.70, 21.44], '18"': [457.0, 14.27, 23.83], '20"': [508.0, 15.09, 26.19], '24"': [610.0, 17.48, 30.96] };
// ASME B16.9 butt-weld fittings, mm: long-radius 90 elbow centre to end, tee centre to end, reducer length (by large end)
const ELBOW = { '1/2"': 38, '3/4"': 29, '1"': 38, '1-1/4"': 48, '1-1/2"': 57, '2"': 76, '2-1/2"': 95, '3"': 114, '4"': 152, '5"': 190, '6"': 229, '8"': 305, '10"': 381, '12"': 457, '14"': 533, '16"': 610, '18"': 686, '20"': 762, '24"': 914 };
const TEE = { '1/2"': 25, '3/4"': 29, '1"': 38, '1-1/4"': 48, '1-1/2"': 57, '2"': 64, '2-1/2"': 76, '3"': 86, '4"': 105, '5"': 124, '6"': 143, '8"': 178, '10"': 216, '12"': 254, '14"': 279, '16"': 305, '18"': 343, '20"': 381, '24"': 432 };
const REDH = { '3/4"': 38, '1"': 51, '1-1/4"': 51, '1-1/2"': 64, '2"': 76, '2-1/2"': 89, '3"': 89, '4"': 102, '5"': 127, '6"': 140, '8"': 152, '10"': 178, '12"': 203, '14"': 330, '16"': 356, '18"': 381, '20"': 508, '24"': 508 };
const FSIZES = Object.keys(ELBOW);
// ASME B16.11 Class 3000 forged threaded fittings, mm: 90 elbow / tee centre to end A, 45 elbow centre to end C, band OD H.
// Pipe turns on threaded pipe are drawn as these elbows (the fitting is bigger than the pipe: female thread over male).
const THD = { '1/4"': [25, 17, 25], '3/8"': [28, 19, 33], '1/2"': [33, 25, 38], '3/4"': [38, 28, 46], '1"': [44, 33, 56], '1-1/4"': [51, 35, 62],
  '1-1/2"': [60, 43, 75], '2"': [64, 44, 84], '2-1/2"': [83, 52, 102], '3"': [95, 64, 121], '4"': [114, 79, 152] };
const TSIZES = Object.keys(THD);
// a pipe's turns: threaded elbows ("thd") or welded long-radius bends ("bw"). Not set: threaded up to 2", welded above.
const pipeJoint = it => !THD[it.nps] ? "bw" : it.joint || (TSIZES.indexOf(it.nps) <= TSIZES.indexOf('2"') ? "thd" : "bw");
const smaller = (size, n) => FSIZES.slice(Math.max(0, FSIZES.indexOf(size) - n), FSIZES.indexOf(size));
LIB.families.push("Fittings");
LIB.products.push(
  { id: "ELBOW90", name: "90° elbow", type: "Long radius, butt weld", ti: "ASME B16.9", family: "Fittings", sizes: FSIZES, variantsFor: () => ["-"], fit: true },
  { id: "TEE", name: "Tee", type: "Straight or reducing, butt weld", ti: "ASME B16.9", family: "Fittings", sizes: FSIZES, variantsFor: s => [s, ...smaller(s, 4).reverse()], variantLabel: "Branch size", fit: true },
  { id: "REDC", name: "Concentric reducer", type: "Butt weld", ti: "ASME B16.9", family: "Fittings", sizes: FSIZES.slice(1), variantsFor: s => smaller(s, 4).reverse(), variantLabel: "Small end", fit: true },
  { id: "REDE", name: "Eccentric reducer", type: "Butt weld, flat on bottom as placed", ti: "ASME B16.9", family: "Fittings", sizes: FSIZES.slice(1), variantsFor: s => smaller(s, 4).reverse(), variantLabel: "Small end", fit: true },
  { id: "ELBOW90T", name: "90° elbow, threaded", type: "Threaded, Class 3000 forged", ti: "ASME B16.11", family: "Fittings", sizes: TSIZES, variantsFor: () => ["-"], fit: true },
  { id: "TEET", name: "Tee, threaded", type: "Threaded, Class 3000 forged", ti: "ASME B16.11", family: "Fittings", sizes: TSIZES, variantsFor: () => ["-"], fit: true },
  // a pipe running into or out of the page (for end views): its OD as a circle, a dot coming toward you, a cross going
  // away. Both connections at the centre. A drawing mark, not a part: left out of the bill of materials.
  { id: "PIPEEND", name: "Pipe, end on", type: "Pipe running into or out of the page", ti: "", family: "Fittings", sizes: Object.keys(PIPE),
    variantsFor: () => ["toward", "away"], variantLabel: "Direction", fit: true, nobom: true });
// Gate, globe and control valves drawn from standard dimension tables (app/valves.js). Options (open or closed, fail
// position, positioner, handwheel) are kept on the item as it.o and are part of the symbol key.
// Flash vessels (app/vessels.js) are built the same way and go in their own family, after Separators.
const VLV = Object.assign({}, window.VALVES || {}, window.VESSELS || {});
if (Object.keys(VLV).length) {
  const gen = Object.keys(window.VALVES || {});
  if (gen.length && !LIB.families.includes("Valves")) LIB.families.splice(LIB.families.indexOf("Fittings"), 0, "Valves");
  const sx = LIB.products.filter(q => q.family === "Valves").map(q => q.id);
  for (const [id, v] of Object.entries(VLV)) {
    const fam = v.family || "Valves";
    if (!LIB.families.includes(fam)) { const at = LIB.families.indexOf("Separators"); LIB.families.splice(at >= 0 ? at + 1 : LIB.families.indexOf("Fittings"), 0, fam); }
    LIB.products.push({ id, name: v.name, type: v.type, ti: v.ti || "ASME B16.10 / ISA-75.08", family: fam,
      sizes: v.sizes, variantsFor: v.variantsFor, variantLabel: v.variantLabel || "Ends", sizeLabel: v.sizeLabel, vlv: true });
  }
  if (gen.length) LIB.groups["Valves"] = [["General", gen], ...(sx.length ? [["Spirax Sarco", sx]] : [])];
}
const vlvOpts = (id, o) => Object.assign({}, VLV[id].defaults, o || {});
const VLVC = {}; let vlvN = 0;
function vlvSym(id, size, variant, o) {
  const p = LIB.products.find(q => q.id === id);
  if (!p || !p.sizes.includes(size) || !variantsOf(p, size).includes(variant)) return null;
  const oo = vlvOpts(id, o), k = `${id}|${size}|${variant}|${JSON.stringify(oo)}`;
  if (VLVC[k]) return VLVC[k];
  if (++vlvN > 400) { for (const q in VLVC) delete VLVC[q]; vlvN = 1; }
  try { return (VLVC[k] = VLV[id].build(size, variant, oo)); } catch (e) { console.error(e); return null; }
}
// Equipment drawn from typed dimensions (app/equipment.js): exchangers, tanks with coils, air heater coils, kettles
const EQ = window.EQUIP || {};
if (Object.keys(EQ).length) {
  LIB.families.splice(LIB.families.indexOf("Fittings"), 0, "Equipment");
  for (const [id, e] of Object.entries(EQ)) LIB.products.push({ id, name: e.name, type: e.type, ti: "Drawn from your dimensions", family: "Equipment",
    sizes: ["-"], variants: e.variants, variantLabel: e.variantLabel, note: e.note, eq: true });
}
const EQC = {}; let eqcN = 0;
const MYASM = "My assemblies";
function eqSym(id, prm, variant) {
  const k = `${id}|${variant}|${JSON.stringify(prm)}`;
  if (EQC[k]) return EQC[k];
  if (++eqcN > 400) { for (const q in EQC) delete EQC[q]; eqcN = 1; }
  try { return (EQC[k] = EQ[id].build(Object.assign({}, EQ[id].defaults, prm), variant)); } catch (e) { return null; }
}
const eqDefaults = id => JSON.parse(JSON.stringify(EQ[id].defaults));
const variantsOf = (p, size) => p.variantsFor ? p.variantsFor(size) : p.variants;
const FITS = {};
function fitGeom(product, size, variant) {
  const od = PIPE[size][0], r = od / 2, lw = 0.5 + od * 0.008, f = v => v.toFixed(2);
  let d, ports, box, dims;
  if (product === "PIPEEND") {
    d = `M${f(-r)},0A${f(r)},${f(r)} 0 1 0 ${f(r)},0A${f(r)},${f(r)} 0 1 0 ${f(-r)},0Z`;
    const k = r * 0.6, mark = variant === "toward" ? [r2(r * 0.32), "M0,0L0,0.01"] : [lw, `M${f(-k)},${f(-k)}L${f(k)},${f(k)}M${f(-k)},${f(k)}L${f(k)},${f(-k)}`];
    return { box: [-r - lw / 2, -r - lw / 2, 2 * r + lw, 2 * r + lw], fill: d, strokes: [[lw, d], mark], arrow: null, ports: [[0, 0], [0, 0]], flat: true,
      dims: { "Pipe OD": od }, dimLines: { "Pipe OD": [[-r, 0], [r, 0], [0, 1]] } };
  }
  if (product === "ELBOW90T" || product === "TEET") {               // origin at the centre; ports at the thread ends
    const [A, , H] = THD[size], h = H / 2;
    if (product === "ELBOW90T") {
      d = `M${f(-A)},${f(-h)}L0,${f(-h)}A${f(h)},${f(h)} 0 0 1 ${f(h)},0L${f(h)},${f(A)}L${f(-h)},${f(A)}L${f(-h)},${f(h)}L${f(-A)},${f(h)}Z`;
      ports = [[-A, 0], [0, A]]; box = [-A, -h, A + h, A + h];
    } else {
      d = `M${f(-A)},${f(-h)}L${f(A)},${f(-h)}L${f(A)},${f(h)}L${f(h)},${f(h)}L${f(h)},${f(A)}L${f(-h)},${f(A)}L${f(-h)},${f(h)}L${f(-A)},${f(h)}Z`;
      ports = [[-A, 0], [A, 0], [0, A]]; box = [-A, -h, 2 * A, h + A];
    }
    dims = { "Centre to end": A, "Band OD": H, "Pipe OD": od };
    const lw2 = 0.5 + H * 0.008;
    return { box: [box[0] - lw2 / 2, box[1] - lw2 / 2, box[2] + lw2, box[3] + lw2], fill: d, strokes: [[lw2, d]], arrow: null, ports, dims, flat: true,
      dimLines: { "Centre to end": [[-A, 0], [0, 0], false], "Band OD": [[-A, -h], [-A, h]], "Pipe OD": [[-r, A], [r, A], [0, 1]] } };
  }
  if (product === "ELBOW90") {
    const R = ELBOW[size];
    d = `M${f(-R)},${f(-r)}A${f(R + r)},${f(R + r)} 0 0 1 ${f(r)},${f(R)}L${f(-r)},${f(R)}` + (R - r > 0.5 ? `A${f(R - r)},${f(R - r)} 0 0 0 ${f(-R)},${f(r)}` : `L${f(-R)},${f(r)}`) + "Z";
    ports = [[-R, 0], [0, R]]; box = [-R, -r, R + r, R + r]; dims = { "Centre to end": R, "Pipe OD": od };
  } else if (product === "TEE") {
    const C = TEE[size], M = TEE[size], rb = PIPE[variant][0] / 2;
    d = `M${f(-C)},${f(-r)}L${f(C)},${f(-r)}L${f(C)},${f(r)}L${f(rb)},${f(r)}L${f(rb)},${f(M)}L${f(-rb)},${f(M)}L${f(-rb)},${f(r)}L${f(-C)},${f(r)}Z`;
    ports = [[-C, 0], [C, 0], [0, M]]; box = [-C, -r, 2 * C, r + M]; dims = { "Run, centre to end": C, "Branch, centre to end": M, "Run OD": od, "Branch OD": rb * 2 };
  } else {
    const H = REDH[size], r2 = PIPE[variant][0] / 2, t = 0.12 * H, ecc = product === "REDE", top2 = ecc ? r - 2 * r2 : -r2, bot2 = ecc ? r : r2;
    d = `M0,${f(-r)}L${f(t)},${f(-r)}L${f(H - t)},${f(top2)}L${f(H)},${f(top2)}L${f(H)},${f(bot2)}` + (ecc ? "" : `L${f(H - t)},${f(bot2)}L${f(t)},${f(r)}`) + `L0,${f(r)}Z`;
    ports = [[0, 0], [H, ecc ? r - r2 : 0]]; box = [0, -r, H, 2 * r]; dims = { "Length": H, "Large end OD": od, "Small end OD": r2 * 2 };
  }
  const L = {};                                              // where each dimension is ("Show TI dimensions")
  if (product === "ELBOW90") Object.assign(L, { "Centre to end": [[-ELBOW[size], 0], [0, 0], false], "Pipe OD": [[-ELBOW[size], -r], [-ELBOW[size], r]] });
  else if (product === "TEE") Object.assign(L, { "Run, centre to end": [[-TEE[size], 0], [0, 0], false], "Branch, centre to end": [[0, 0], [0, TEE[size]], false],
    "Run OD": [[-TEE[size], -r], [-TEE[size], r]], "Branch OD": [[-PIPE[variant][0] / 2, TEE[size]], [PIPE[variant][0] / 2, TEE[size]]] });
  else { const H = REDH[size], r2 = PIPE[variant][0] / 2, ecc = product === "REDE";
    Object.assign(L, { "Length": [[0, 0], [H, 0]], "Large end OD": [[0, -r], [0, r]], "Small end OD": [[H, ecc ? r - 2 * r2 : -r2], [H, ecc ? r : r2]] }); }
  return { box: [box[0] - lw / 2, box[1] - lw / 2, box[2] + lw, box[3] + lw], fill: d, strokes: [[lw, d]], arrow: null, ports, dims, flat: true, dimLines: L };
}
function lookup(key) {
  if (LIB.symbols[key]) return LIB.symbols[key];
  { const [pr, sz, va] = key.split("|"); if (VLV[pr]) return vlvSym(pr, sz, va, null); }
  if (FITS[key]) return FITS[key];
  const [product, size, variant] = key.split("|"), p = LIB.products.find(q => q.id === product);
  if (!p || !p.fit || !PIPE[size] || !p.sizes.includes(size) || !variantsOf(p, size).includes(variant)) return null;
  return (FITS[key] = fitGeom(product, size, variant));
}
const NOM = s => s.replace('"', "").split("-").reduce((a, p) => a + (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p), 0) * 25.4;
const PRESETS = [["Blue", "#3f86dc"], ["Light blue", "#8cc4f2"], ["Navy", "#1f3f73"], ["Teal", "#2a9d9a"], ["Green", "#3f9a5f"],
                 ["Dark green", "#2f6b45"], ["Lime", "#9bc53d"], ["Yellow", "#e9c53c"], ["Orange", "#e58a2b"], ["Red", "#d0473c"],
                 ["Maroon", "#7d2a35"], ["Pink", "#d96aa7"], ["Purple", "#7a52b3"], ["Brown", "#8a5a36"], ["Tan", "#d8b67a"],
                 ["Steel grey", "#8d99a8"], ["Light grey", "#c9ced6"], ["Black", "#2a2f36"], ["White", "#f2f4f7"]];
// Materials: picking one sets the colour and is listed in the bill of materials (Mason, 2026-11-18)
const MATERIALS = [["cs", "Carbon steel", "#4b535e"], ["ss", "Stainless steel", "#c5ccd5"], ["br", "Bronze", "#b07a3c"]];
const matName = k => (MATERIALS.find(m => m[0] === k) || [0, ""])[1];
const VARIANT_LABEL = { NPT: "NPT", screwed: "Screwed", flanged: "Flanged", toward: "Toward you", away: "Away from you" };
const GRID = 5;
const BUILD = "23";
let pipesStay0 = false; try { pipesStay0 = !!localStorage.getItem("sdg-pipes-stay"); } catch (e) {}
const LOGO = window.SDG_LOGO || null;                       // vector Spirax Sarco logo, app/logo.js
const STYLE0 = { shade: true, blackLines: false, units: "ftin", prec: 1, bg: "#ffffff" };
function bgCol() { return /^#[0-9a-f]{6}$/i.test(doc.style.bg || "") ? doc.style.bg : "#ffffff"; }
const UNITS = [["ftin", "ft-in"], ["in", "in"], ["mm", "mm"]];
const PRECS = [[1, '1"'], [0.5, '1/2"'], [0.0625, '1/16"']];     // what ft-in and in lengths round to
const LOGO_POS = [["center", "On body"], ["above", "Above"], ["below", "Below"]];
const LOGO_SIZE = { S: 0.3, M: 0.45, L: 0.65 };             // logo width as a share of the product's width

// Title block, border, bill of materials table and item numbers: per drawing, saved with it
const SHEET0 = () => ({ frame: false, bom: false, nums: false, logo: true, pipe: true, equip: false, size: "M",
  f: { title: "", customer: "", site: "", dwg: "", rev: "", by: "", date: "", notes: "" } });
let doc = { v: 1, style: Object.assign({}, STYLE0), sheet: SHEET0(), items: [] };
const ui = { pipesStay: pipesStay0, tool: "select", sel: null, set: [], draft: null, cursor: null, view: { cx: 0, cy: 0, s: 1.6 },
  pick: { family: "Steam traps", product: "TD52", size: '3/4"', variant: "NPT", color: "#3f86dc", arrow: true, logo: false, logoPos: "center", logoSize: "M" },
  pipe: { nps: '3/4"', sch: 80, color: "#8d99a8", mat: "", label: true, cut: false, len: false },
  text: { text: "", size: 14, color: "#13233b" }, arrow: { color: "#13233b" }, dim: { mode: "aligned", color: "#13233b", size: 0 },
  shape: { kind: "rect", st: {} } };                         // st: the style each shape kind was last set to (app/shapes.js)
// the style the next shape of kind k gets: its defaults, then whatever was picked for that kind since
function shapeStyle(k) {
  if (!ui.shape.st[k]) { const D = SHAPE_DEF[k], o = {}; SHAPE_STYLE_KEYS.forEach(q => { if (D[q] !== undefined) o[q] = D[q]; }); ui.shape.st[k] = o; }
  return ui.shape.st[k];
}

// ---------------------------------------------------------------- lengths and dimensions
// Lengths read to the drawing's rounding (1", 1/2" or 1/16"), or to 1 mm.
function fmtLen(mm, units, prec) {
  units = units || doc.style.units;
  if (units === "mm") return `${Math.round(mm)} mm`;
  const per = Math.max(1, Math.round(1 / (prec || doc.style.prec || 1)));            // steps per inch
  const n = Math.round(Math.abs(mm) / 25.4 * per), ft = units === "ftin" ? Math.floor(n / (12 * per)) : 0, r = n - ft * 12 * per;
  const whole = Math.floor(r / per); let num = r % per, den = per;
  while (num && num % 2 === 0) { num /= 2; den /= 2; }
  const lead = whole || !num || ft;                        // 4'-0 5/8", but 5/8" on its own
  const inch = (lead ? String(whole) : "") + (num ? `${lead ? " " : ""}${num}/${den}` : "");
  return ft ? `${ft}'-${inch}"` : `${inch}"`;
}
// Typed lengths: 24, 24", 2'-6", 2' 6 1/2, 30 1/2, 30.5, 2ft, 600mm, 1.2m. Bare numbers are inches (mm when the drawing is in mm).
function parseLen(str) {
  let t = String(str || "").trim().toLowerCase().replace(/inches|inch|in\b/g, '"').replace(/feet|foot|ft\b/g, "'").replace(/\s+/g, " ");
  if (!t) return null;
  const num = v => { v = v.trim().replace(/"$/, "").trim(); if (!v) return 0;
    const m = v.match(/^(\d+(?:\.\d+)?)?(?:[ -]?(\d+)\/(\d+))?$/); if (!m || (!m[1] && !m[2])) return NaN;
    return (m[1] ? +m[1] : 0) + (m[2] ? m[2] / m[3] : 0); };
  let mm;
  if (/mm$/.test(t)) mm = +t.slice(0, -2);
  else if (/[0-9.]m$/.test(t)) mm = +t.slice(0, -1) * 1000;
  else if (t.includes("'")) { const [f, r] = t.split("'"); mm = (+f * 12 + num(r.replace(/^[ -]+/, ""))) * 25.4; }
  else if (t.includes('"') || doc.style.units !== "mm") mm = num(t) * 25.4;
  else mm = num(t);
  return isFinite(mm) && mm > 0 ? Math.round(mm * 100) / 100 : null;
}
// A dimension: points a and b, the measuring mode (aligned, h, v) and the signed offset of the dimension line.
function dimGeom(it) {
  const a = it.a, b = it.b, dx = b[0] - a[0], dy = b[1] - a[1];
  let u = it.mode === "h" ? [dx < 0 ? -1 : 1, 0] : it.mode === "v" ? [0, dy < 0 ? -1 : 1] : [dx, dy];
  const ul = Math.hypot(u[0], u[1]) || 1; u = [u[0] / ul, u[1] / ul];
  const n = [-u[1], u[0]], dn = dx * n[0] + dy * n[1], L = Math.abs(dx * u[0] + dy * u[1]);
  const p1 = [a[0] + n[0] * it.off, a[1] + n[1] * it.off], p2 = [b[0] + n[0] * (it.off - dn), b[1] + n[1] * (it.off - dn)];
  return { u, n, L, p1, p2 };
}
function dimSvg(it) {
  const g = dimGeom(it), s = it.size, lw = Math.max(0.25, s * 0.07), ah = Math.min(s * 0.85, g.L * 0.3), aw = ah * 0.28;
  const f = v => v.toFixed(2), side = it.off < 0 ? -1 : 1;
  const ext = (p, q) => {                                 // extension line from the measured point past the dimension line
    const vx = q[0] - p[0], vy = q[1] - p[1], l = Math.hypot(vx, vy);
    if (l < s * 0.4) return "";
    const ux = vx / l, uy = vy / l, gap = s * 0.3, over = s * 0.45;
    return `M${f(p[0] + ux * gap)},${f(p[1] + uy * gap)}L${f(q[0] + ux * over)},${f(q[1] + uy * over)}`;
  };
  const head = (p, d) => `${f(p[0])},${f(p[1])} ${f(p[0] + d[0] * ah - g.n[0] * aw)},${f(p[1] + d[1] * ah - g.n[1] * aw)} ${f(p[0] + d[0] * ah + g.n[0] * aw)},${f(p[1] + d[1] * ah + g.n[1] * aw)}`;
  const um = [-g.u[0], -g.u[1]];
  let ang = Math.atan2(g.u[1], g.u[0]) * 180 / Math.PI;
  if (ang > 90.5) ang -= 180; if (ang <= -89.5) ang += 180;
  const r = ang * Math.PI / 180, up = [Math.sin(r), -Math.cos(r)];           // screen "up" for the text
  const mx = (g.p1[0] + g.p2[0]) / 2, my = (g.p1[1] + g.p2[1]) / 2, tx = mx + up[0] * s * 0.45, ty = my + up[1] * s * 0.45;
  const id = `data-id="${it.id}"`;
  return `<g ${id}><path d="${ext(it.a, g.p1)}${ext(it.b, g.p2)}M${f(g.p1[0])},${f(g.p1[1])}L${f(g.p2[0])},${f(g.p2[1])}" fill="none" stroke="${it.color}" stroke-width="${f(lw)}" stroke-linecap="round"/>` +
    `<polygon points="${head(g.p1, g.u)}" fill="${it.color}"/><polygon points="${head(g.p2, um)}" fill="${it.color}"/>` +
    `<text x="${f(tx)}" y="${f(ty)}" font-family="Arial, Helvetica, sans-serif" font-size="${f(s)}" fill="${it.color}" text-anchor="middle"` +
    (Math.abs(ang) > 0.5 ? ` transform="rotate(${ang.toFixed(1)} ${f(tx)} ${f(ty)})"` : "") + (it.halo ? ` stroke="#ffffff" stroke-width="${f(s * 0.22)}" paint-order="stroke"` : "") +
    `>${esc(it.label || (it.tag ? `${it.tag} = ${fmtLen(g.L)}` : fmtLen(g.L)))}</text>` +
    `<path d="M${f(g.p1[0])},${f(g.p1[1])}L${f(g.p2[0])},${f(g.p2[1])}" stroke="transparent" stroke-width="${f(Math.max(s * 1.6, 10 / ui.view.s))}"/></g>`;
}
function dimBox(it) {
  const g = dimGeom(it), s = it.size, P = [it.a, it.b, g.p1, g.p2].map(p => [p[0], p[1]]);
  const mx = (g.p1[0] + g.p2[0]) / 2, my = (g.p1[1] + g.p2[1]) / 2, half = fmtLen(g.L).length * s * 0.3;
  P.push([mx - half, my - s * 1.4], [mx + half, my + s * 1.4]);
  return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
}
const autoDimSize = L => Math.round(Math.max(8, Math.min(50, L * 0.035)));

// ---------------------------------------------------------------- where the TI dimensions are on a product (2026-11-19)
// Packs carry the TI table values (dims) but not where they are measured. A pack or builder can give them (dimLines:
// {key: [[x, y], [x, y]]}); otherwise each value is matched against the drawing itself, in this order: in to out
// connection, overall width and height, centreline to top / bottom, then straight chords through the outline (a flange
// OD, a cap width, a body height). Chords must match within 0.6 % (0.5 mm), the rest within 1 % (0.8 mm). What does not
// match is listed as not located. Coordinates are the pack's, centreline of the linework.
function symPolys(s) {
  if (s._polys !== undefined) return s._polys;
  if (/[^ZzMmLl0-9.,\s-]/.test(s.fill)) return (s._polys = null);            // arcs or curves: no chords, extents from the box
  const P = s.fill.split(/[Zz]/).map(part => { const v = (part.match(/-?\d+\.?\d*/g) || []).map(Number), o = [];
    for (let i = 0; i + 1 < v.length; i += 2) o.push([v[i], v[i + 1]]); return o; }).filter(q => q.length >= 3);
  return (s._polys = P.length ? P : null);
}
// where a vertical (x) or horizontal (y) line crosses the outline: each piece of the product it passes through, and the
// overall span (a cap between two flanges is its own piece)
function chordAt(P, x, y) {
  const spans = []; let lo = Infinity, hi = -Infinity;
  for (const Q of P) {
    const c = [];
    for (let i = 0; i < Q.length; i++) {
      const a = Q[i], b = Q[(i + 1) % Q.length];
      if (x !== null) { if ((a[0] - x) * (b[0] - x) < 0) c.push(a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1])); }
      else if ((a[1] - y) * (b[1] - y) < 0) c.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    c.sort((p, q) => p - q);
    for (let i = 0; i + 1 < c.length; i += 2) { spans.push([c[i], c[i + 1]]); lo = Math.min(lo, c[i]); hi = Math.max(hi, c[i + 1]); }
  }
  if (spans.length > 1 && hi > lo) spans.push([lo, hi]);
  return spans;
}
function dimSpots(s) {
  if (s._spots) return s._spots;
  const out = [], dims = s.dims || {}, num = Object.entries(dims).filter(([k, v]) => typeof v === "number" && v > 0);
  const lw = Math.max(0, ...(s.strokes || []).map(q => q[0])), P = symPolys(s);
  let x0, y0, x1, y1;
  if (P) { const A = P.flat(); x0 = Math.min(...A.map(p => p[0])) + lw / 2; x1 = Math.max(...A.map(p => p[0])) - lw / 2; y0 = Math.min(...A.map(p => p[1])) + lw / 2; y1 = Math.max(...A.map(p => p[1])) - lw / 2; }
  else { [x0, y0] = [s.box[0] + lw, s.box[1] + lw]; x1 = s.box[0] + s.box[2] - lw; y1 = s.box[1] + s.box[3] - lw; }
  const yc = s.ports && s.ports.length ? s.ports[0][1] : 0, pr = s.ports || [];
  const cand = [];                                         // [kind, value, a, b, outside]
  if (pr.length >= 2) cand.push(["ports", Math.hypot(pr[1][0] - pr[0][0], pr[1][1] - pr[0][1]), pr[0].slice(0, 2), pr[1].slice(0, 2), true]);
  cand.push(["W", x1 - x0, [x0, y1], [x1, y1], true], ["H", y1 - y0, [x1, y0], [x1, y1], true]);
  if (y0 < yc) cand.push(["up", yc - y0, [x1, yc], [x1, y0], true]);
  if (y1 > yc) cand.push(["down", y1 - yc, [x1, yc], [x1, y1], true]);
  const chords = [];
  if (P) for (let i = 0; i <= 60; i++) {
    const fx = x0 + (x1 - x0) * (0.01 + 0.98 * i / 60), fy = y0 + (y1 - y0) * (0.01 + 0.98 * i / 60);
    for (const cv of chordAt(P, fx, null)) chords.push(["v", cv[1] - cv[0] - lw, [fx, cv[0] + lw / 2], [fx, cv[1] - lw / 2], false]);
    for (const ch of chordAt(P, null, fy)) chords.push(["h", ch[1] - ch[0] - lw, [ch[0] + lw / 2, fy], [ch[1] - lw / 2, fy], false]);
  }
  // which way the dimension line goes out of the product: the nearest side, if the measured line is near one (else drawn in place)
  const W = x1 - x0, H = y1 - y0;
  const side = (a, b) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], vert = Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1]);
    const opts = vert ? [[m[0] - x0, [-1, 0], W], [x1 - m[0], [1, 0], W]] : [[m[1] - y0, [0, -1], H], [y1 - m[1], [0, 1], H]];
    const o = opts[0][0] <= opts[1][0] ? opts[0] : opts[1];
    return o[0] <= 0.22 * o[2] ? o[1] : null;
  };
  const DIR = { ports: [0, 1], W: [0, 1], H: [1, 0], up: [1, 0], down: [1, 0] }, used = new Set();
  for (const [k, v] of num) {
    const own = s.dimLines && s.dimLines[k];
    if (own) { out.push({ k, v, a: own[0], b: own[1], dir: own[2] === false ? null : Array.isArray(own[2]) ? own[2] : side(own[0], own[1]) }); continue; }
    // a spot already taken by another dimension of the same size is skipped (TDC46M 3/4": A and C are both 61)
    let c = cand.find(q => !used.has(q) && Math.abs(q[1] - v) <= Math.max(0.8, 0.01 * v));
    if (!c) { let best = null; for (const q of chords) { const e = Math.abs(q[1] - v); if (!used.has(q) && e <= Math.max(0.5, 0.006 * v) && (!best || e < best[0])) best = [e, q]; } c = best && best[1]; }
    if (c) { used.add(c); out.push({ k, v, a: c[2], b: c[3], dir: DIR[c[0]] || side(c[2], c[3]) }); }
  }
  return (s._spots = out);
}
const dimShort = k => k.split(" (")[0];
// the TI dimensions of the selected products, as dimension items in drawing coordinates (overlay, or to add for real)
function tiDimItems(items, forReal) {
  const res = [];
  for (const it of items) {
    if (it.type !== "sym" || !valid(it)) continue;
    const s = symOf(it), T = symXform(it), bx = symBox(it), sz = Math.max(bx[2] - bx[0], bx[3] - bx[1]);
    const fs = Math.max(sz * 0.035, 4, forReal ? 0 : 12 / ui.view.s), step = fs * 2.3, sides = {};
    for (const sp of dimSpots(s)) {
      const a = T(sp.a), b = T(sp.b), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
      let off = 0;
      if (sp.dir) {                                         // outside the product on that side, stacked
        const q0 = T([sp.a[0] + sp.dir[0], sp.a[1] + sp.dir[1]]), dw = [q0[0] - a[0], q0[1] - a[1]];
        const sg = dw[0] * n[0] + dw[1] * n[1] >= 0 ? 1 : -1, nn = [n[0] * sg, n[1] * sg];
        const pr = [[bx[0], bx[1]], [bx[2], bx[1]], [bx[0], bx[3]], [bx[2], bx[3]]].map(q => (q[0] - a[0]) * nn[0] + (q[1] - a[1]) * nn[1]);
        const key = `${Math.round(nn[0] * 2)},${Math.round(nn[1] * 2)}`; sides[key] = (sides[key] || 0) + 1;
        off = sg * (Math.max(...pr) + step * sides[key]);
      }
      const lab = `${dimShort(sp.k)} = ${fmtLen(sp.v, "in", 0.0625)}`;
      res.push({ type: "dim", a: [Math.round(a[0] * 100) / 100, Math.round(a[1] * 100) / 100], b: [Math.round(b[0] * 100) / 100, Math.round(b[1] * 100) / 100],
        mode: "aligned", off: Math.round(off * 100) / 100, size: Math.round(fs * 10) / 10, label: lab, tag: dimShort(sp.k), src: it.id });
    }
  }
  return res;
}
function dimOverlay() {
  if (!ui.tiDims) return "";
  const items = selItems().filter(i => i.type === "sym");
  return items.length ? `<g pointer-events="none">${tiDimItems(items).map((d, i) => dimSvg(Object.assign({ id: "ti" + i, color: "#c2410c", halo: true }, d))).join("")}</g>` : "";
}
// Spirax Sarco logo on a product: always upright and never mirrored, placed from the product's outline box.
function logoPlace(it, b) {
  if (!LOGO || !it.logo) return null;
  const bw = b[2] - b[0], bh = b[3] - b[1], pos = it.logoPos || "center";
  let w = bw * (LOGO_SIZE[it.logoSize] || LOGO_SIZE.M);
  if (pos === "center") w = Math.min(w, bh * 0.3 * LOGO.w / LOGO.h);
  const h = w * LOGO.h / LOGO.w, cx = (b[0] + b[2]) / 2, gap = h * 0.35;
  const cy = pos === "above" ? b[1] - gap - h / 2 : pos === "below" ? b[3] + gap + h / 2 : (b[1] + b[3]) / 2;
  return { x: cx - w / 2, y: cy - h / 2, w, h, plate: pos === "center" };
}
function logoSvg(it) {
  const L = logoPlace(it, symBox(it)); if (!L) return "";
  const k = L.w / LOGO.w, pad = L.h * 0.16, f = v => v.toFixed(2);
  return (L.plate ? `<rect data-id="${it.id}" x="${f(L.x - pad)}" y="${f(L.y - pad)}" width="${f(L.w + 2 * pad)}" height="${f(L.h + 2 * pad)}" rx="${f(pad)}" fill="#ffffff" fill-opacity="0.94"/>` : "") +
    `<path data-id="${it.id}" d="${LOGO.d}" fill="${LOGO.color}" transform="translate(${f(L.x)} ${f(L.y)}) scale(${k.toFixed(5)})"/>`;
}
let hist = [], hi = -1, nextId = 1;

// ---------------------------------------------------------------- colour
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; }
  return [h, s, l];
}
function hsl(h, s, l) {
  const c = v => Math.max(0, Math.min(1, v)); s = c(s); l = c(l);
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return "#" + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, "0")).join("");
}
function pal(color) {
  const [h, s, l] = hexToHsl(color), dark = l < 0.3, sh = doc.style.shade;
  return { top: sh ? hsl(h, s, l + 0.12) : color, bot: sh ? hsl(h, s, l - 0.07) : color, mid: color,
    line: doc.style.blackLines ? "#111111" : dark ? hsl(h, Math.min(s, 0.35), 0.82) : hsl(h, Math.min(s + 0.1, 0.7), Math.max(0.12, l * 0.3)),
    arrow: dark ? hsl(h, 0.2, 0.9) : "#f3f8ff", bore: hsl(h, s * 0.5, Math.min(0.95, l + 0.32)) };
}

// ---------------------------------------------------------------- geometry
// Packs with more than one view (product.views, first = the default): the other views' symbols are keyed
// "ID|size|variant|view" and the item keeps it.view. Items without a view, or with one the product doesn't have, show the
// first view, so drawings from before views load as they were. The bill of materials ignores the view.
const prodOf = id => (prodOf.m || (prodOf.m = new Map(LIB.products.map(p => [p.id, p])))).get(id);
const VIEW_LABEL = { front: "Front", top: "Top", side: "Side", end: "End" };
function symKey(it) {
  const p = prodOf(it.product), v = p && p.views && p.views.includes(it.view) && it.view !== p.views[0] ? `|${it.view}` : "";
  return `${it.product}|${it.size}|${it.variant}${v}`;
}
const symOf = it => EQ[it.product] ? eqSym(it.product, it.prm || {}, it.variant) : VLV[it.product] ? vlvSym(it.product, it.size, it.variant, it.o)
  : lookup(symKey(it));
function symXform(it) {
  const s = symOf(it), cx = s.box[0] + s.box[2] / 2, cy = s.box[1] + s.box[3] / 2;
  const a = it.rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), f = it.flip ? -1 : 1;
  return p => { const x = (p[0] - cx) * f, y = p[1] - cy; return [it.x + x * co - y * si, it.y + x * si + y * co]; };
}
const portsOf = it => { const T = symXform(it); return symOf(it).ports.map(T); };
function symBox(it) {
  const s = symOf(it), T = symXform(it), [x, y, w, h] = s.box;
  const c = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(T);
  return [Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))];
}
function bboxOf(it) {
  if (it.type === "sym") {
    const b = symBox(it), L = logoPlace(it, b);
    return L ? [Math.min(b[0], L.x), Math.min(b[1], L.y), Math.max(b[2], L.x + L.w), Math.max(b[3], L.y + L.h)] : b;
  }
  if (it.type === "dim") return dimBox(it);
  if (it.type === "shape") return shapeBox(it);
  if (it.type === "pipe") {
    const r = (pipeJoint(it) === "thd" ? THD[it.nps][2] : PIPE[it.nps][0]) / 2 + 1;
    return [Math.min(...it.pts.map(p => p[0])) - r, Math.min(...it.pts.map(p => p[1])) - r, Math.max(...it.pts.map(p => p[0])) + r, Math.max(...it.pts.map(p => p[1])) + r];
  }
  if (it.type === "text") {
    const lines = (it.text || " ").split("\n"), w = Math.max(...lines.map(l => l.length), 1) * it.size * 0.56;
    return [it.x, it.y - it.size, it.x + w, it.y + (lines.length - 1) * it.size * 1.25 + it.size * 0.3];
  }
  const m = 3;
  return [Math.min(it.a[0], it.b[0]) - m, Math.min(it.a[1], it.b[1]) - m, Math.max(it.a[0], it.b[0]) + m, Math.max(it.a[1], it.b[1]) + m];
}
function rawBox() {                                       // the drawing itself, without the title block
  const live = doc.items.filter(valid);
  if (!live.length) return null;
  const b = live.map(bboxOf);
  return [Math.min(...b.map(v => v[0])), Math.min(...b.map(v => v[1])), Math.max(...b.map(v => v[2])), Math.max(...b.map(v => v[3]))];
}
function docBox(margin) {
  const g = sheetGeom(), b = g ? g.content : rawBox(); if (!b) return null;
  const o = [b[0] - margin, b[1] - margin, b[2] + margin, b[3] + margin];
  if (g && g.frame) { const f = g.frame, m = doc.sheet.frame ? margin * 0.4 : margin; return [Math.min(o[0], f[0] - m), Math.min(o[1], f[1] - m), Math.max(o[2], f[2] + m), Math.max(o[3], f[3] + m)]; }
  return o;
}
const valid = it => it.type !== "sym" || !!symOf(it);
function pipePath(pts, nps, joint) {
  if (pts.length < 2) return "";
  if (joint === "thd") return "M" + pts.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join("L");   // the elbows cover the corners
  const R = ELBOW[nps] || 1.5 * NOM(nps);         // long-radius elbow, centreline
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[i + 1];
    if (!q) { d += `L${p[0].toFixed(2)},${p[1].toFixed(2)}`; break; }
    const a = pts[i - 1], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (!l1 || !l2) continue;
    const u1 = [(p[0] - a[0]) / l1, (p[1] - a[1]) / l1], u2 = [(q[0] - p[0]) / l2, (q[1] - p[1]) / l2];
    const cross = u1[0] * u2[1] - u1[1] * u2[0], phi = Math.atan2(Math.abs(cross), u1[0] * u2[0] + u1[1] * u2[1]);
    if (phi < 0.02 || phi > 3.1) { d += `L${p[0].toFixed(2)},${p[1].toFixed(2)}`; continue; }
    const tn = Math.tan(phi / 2), t = Math.min(R * tn, l1 / 2, l2 / 2), re = t / tn;
    const e1 = [p[0] - u1[0] * t, p[1] - u1[1] * t], e2 = [p[0] + u2[0] * t, p[1] + u2[1] * t];
    d += `L${e1[0].toFixed(2)},${e1[1].toFixed(2)}A${re.toFixed(2)},${re.toFixed(2)} 0 0 ${cross > 0 ? 1 : 0} ${e2[0].toFixed(2)},${e2[1].toFixed(2)}`;
  }
  return d;
}

// ---------------------------------------------------------------- drawing each item
let gradN = 0;
// a cutaway fluid colour, shaded top to bottom like the metal when shading is on (one gradient per drawing pass)
function layerFill(c) {
  if (!doc.style.shade || !/^#[0-9a-f]{6}$/i.test(c)) return c;
  const [h, s, l] = hexToHsl(c), id = "lf" + (++gradN);
  layerFill.defs += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hsl(h, s, Math.min(0.92, l + 0.1))}"/><stop offset="1" stop-color="${hsl(h, s, l - 0.08)}"/></linearGradient>`;
  return `url(#${id})`;
}
layerFill.defs = "";
function symInner(s, color, arrow, rot, flip) {
  const p = pal(color), gid = "g" + (++gradN);
  layerFill.defs = "";
  if (s.seq) {                                     // parts in order, each filled and outlined, so a part in front hides the one behind
    // one gradient over the whole product, lit from the top of the sheet however the product is turned
    const [bx, by, bw, bh] = s.box, cx = bx + bw / 2, cy = by + bh / 2, a = rot * Math.PI / 180, vx = Math.sin(a) * (flip ? -1 : 1), vy = Math.cos(a);
    const R = (Math.abs(vx) * bw + Math.abs(vy) * bh) / 2, dk = pal("#3a4049"), f2 = v => v.toFixed(2);
    let o = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f2(cx - vx * R)}" y1="${f2(cy - vy * R)}" x2="${f2(cx + vx * R)}" y2="${f2(cy + vy * R)}">` +
      `<stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bot}"/></linearGradient></defs>`;
    // a part's colour: "m" metal, "d" dark, or a fluid colour (#rrggbb, flash vessel cutaway) shaded like the equipment layers
    for (const [d, c] of s.seq) o += `<path d="${d}" fill="${c === "d" ? dk.mid : c[0] === "#" ? layerFill(c) : `url(#${gid})`}" stroke="${c === "d" ? dk.line : p.line}" stroke-width="${s.lw}" stroke-linejoin="round"/>`;
    for (const [lw, d, dash] of s.strokes) o += `<path d="${d}" fill="none" stroke="${p.line}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    if (s.arrow && arrow) o += `<polygon points="${s.arrow[0]}" fill="${p.arrow}" stroke="${p.line}" stroke-width="${s.arrow[1]}" stroke-linejoin="round"/>`;
    return (layerFill.defs ? `<defs>${layerFill.defs}</defs>` : "") + o;
  }
  let o = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1" gradientTransform="rotate(${-rot * (flip ? -1 : 1)} .5 .5)">` +
    `<stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bot}"/></linearGradient></defs>` +
    // layers (equipment cutaways): [colour, path] drawn in order; "metal" is the product colour, anything else as given
    (s.layers ? s.layers.map(([c, d]) => `<path d="${d}" fill="${c === "metal" ? (s.flat ? p.mid : `url(#${gid})`) : layerFill(c)}"/>`).join("")
      : `<path d="${s.fill}" fill="${s.flat ? p.mid : `url(#${gid})`}"/>`);
  for (const [lw, d, dash] of s.strokes) o += `<path d="${d}" fill="none" stroke="${p.line}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  if (s.arrow && arrow) o += `<polygon points="${s.arrow[0]}" fill="${p.arrow}" stroke="${p.line}" stroke-width="${s.arrow[1]}" stroke-linejoin="round"/>`;
  return (layerFill.defs ? `<defs>${layerFill.defs}</defs>` : "") + o;
}
function itemSvg(it) {
  const id = `data-id="${it.id}"`;
  if (it.type === "sym") {
    const s = symOf(it), cx = s.box[0] + s.box[2] / 2, cy = s.box[1] + s.box[3] / 2;
    return `<g ${id} transform="translate(${it.x} ${it.y}) rotate(${it.rot}) scale(${it.flip ? -1 : 1} 1) translate(${-cx} ${-cy})">` +
      symInner(s, it.color, it.arrow, it.rot, it.flip) + `</g>` + logoSvg(it);
  }
  if (it.type === "dim") return dimSvg(it);
  if (it.type === "shape") return shapeSvg(it, noteLines);
  if (it.type === "pipe") return pipeOutline(it) + pipeBody(it) + pipeLabel(it);
  if (it.type === "text") {
    const lines = (it.text || "Text").split("\n");
    return `<text ${id} x="${it.x}" y="${it.y}" font-family="Arial, Helvetica, sans-serif" font-size="${it.size}" fill="${it.color}">` +
      lines.map((l, i) => `<tspan x="${it.x}" dy="${i ? it.size * 1.25 : 0}">${esc(l) || " "}</tspan>`).join("") + `</text>`;
  }
  const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, w = it.w || 1.6, h = Math.min(w * 6, L * 0.6);
  const bx = it.b[0] - ux * h, by = it.b[1] - uy * h;
  return `<g ${id}><line x1="${it.a[0]}" y1="${it.a[1]}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<polygon points="${it.b[0]},${it.b[1]} ${bx - uy * h * 0.36},${by + ux * h * 0.36} ${bx + uy * h * 0.36},${by - ux * h * 0.36}" fill="${it.color}"/>` +
    `<line x1="${it.a[0]}" y1="${it.a[1]}" x2="${it.b[0]}" y2="${it.b[1]}" stroke="transparent" stroke-width="${Math.max(w * 5, 8)}"/></g>`;
}
function pipeOutline(it) {
  const od = PIPE[it.nps][0], p = pal(it.color);
  return `<path data-id="${it.id}" d="${pipePath(it.pts, it.nps, pipeJoint(it))}" fill="none" stroke="${p.line}" stroke-width="${od}" stroke-linejoin="round"/>`;
}
// Threaded elbows at the turns of a threaded pipe: centre to end and band OD from ASME B16.11 Class 3000 (45° turns use the
// 45° elbow). Each is two legs and a round back, drawn as one outline (line-colour pass, then fill pass).
function pipeTurns(it) {
  const out = [];
  if (pipeJoint(it) !== "thd") return out;
  const [A90, A45, H] = THD[it.nps], P = it.pts;
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], p = P[i], q = P[i + 1], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (!l1 || !l2) continue;
    const u1 = [(a[0] - p[0]) / l1, (a[1] - p[1]) / l1], u2 = [(q[0] - p[0]) / l2, (q[1] - p[1]) / l2];
    const phi = Math.PI - Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));   // the turn
    if (phi < 0.02 || phi > 3.1) continue;
    const A = Math.abs(phi - Math.PI / 4) < 0.05 ? A45 : A90;
    out.push({ p, legs: [[u1, Math.min(A, l1)], [u2, Math.min(A, l2)]], h: H / 2, n: Math.abs(phi - Math.PI / 2) < 0.05 ? 90 : Math.abs(phi - Math.PI / 4) < 0.05 ? 45 : 0 });
  }
  return out;
}
function pipeFit(it, pass) {
  const T = pipeTurns(it); if (!T.length) return "";
  const p = pal(it.color), lw = 0.5 + T[0].h * 2 * 0.008, f = v => v.toFixed(2);
  let d = "";
  for (const t of T) {
    for (const [u, L] of t.legs) {
      const n = [-u[1] * t.h, u[0] * t.h], e = [t.p[0] + u[0] * L, t.p[1] + u[1] * L];
      d += `M${f(t.p[0] + n[0])},${f(t.p[1] + n[1])}L${f(e[0] + n[0])},${f(e[1] + n[1])}L${f(e[0] - n[0])},${f(e[1] - n[1])}L${f(t.p[0] - n[0])},${f(t.p[1] - n[1])}Z`;
    }
    d += `M${f(t.p[0] - t.h)},${f(t.p[1])}a${f(t.h)},${f(t.h)} 0 1 0 ${f(2 * t.h)},0a${f(t.h)},${f(t.h)} 0 1 0 ${f(-2 * t.h)},0Z`;
  }
  return pass === 0 ? `<path data-id="${it.id}" d="${d}" fill="${p.line}" stroke="${p.line}" stroke-width="${f(2 * lw)}" stroke-linejoin="round" fill-rule="nonzero"/>`
    : `<path data-id="${it.id}" d="${d}" fill="${p.mid}" fill-rule="nonzero"/>`;
}
function pipeBody(it) {
  const [od, w40, w80] = PIPE[it.nps], p = pal(it.color), lw = 0.5 + od * 0.008, d = pipePath(it.pts, it.nps, pipeJoint(it));
  let o = `<path data-id="${it.id}" d="${d}" fill="none" stroke="${p.mid}" stroke-width="${od - 2 * lw}" stroke-linejoin="round"/>`;
  if (it.cut) o += `<path data-id="${it.id}" d="${d}" fill="none" stroke="${p.bore}" stroke-width="${od - 2 * (it.sch === 80 ? w80 : w40)}" stroke-linejoin="round"/>`;
  return o;
}
function pipeLabel(it) {
  if (!it.label && !it.len) return "";
  const od = PIPE[it.nps][0], fs = Math.max(9, od * 0.42);
  // text along segment i, never upside down; side +1 sits above the run (size label), -1 below (run length)
  const along = (i, txt, side) => {
    const a = it.pts[i], b = it.pts[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
    const r = ang * Math.PI / 180, off = side > 0 ? od / 2 + fs * 0.45 : -(od / 2 + fs * 1.05), tx = mx + Math.sin(r) * off, ty = my - Math.cos(r) * off;
    return `<text data-id="${it.id}" x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" font-family="Arial, Helvetica, sans-serif" font-size="${fs.toFixed(1)}" fill="#13233b" text-anchor="middle"` +
      (Math.abs(ang) > 0.5 ? ` transform="rotate(${ang.toFixed(1)} ${tx.toFixed(2)} ${ty.toFixed(2)})"` : "") + `>${esc(txt)}</text>`;
  };
  const lens = it.pts.slice(1).map((p, i) => Math.hypot(p[0] - it.pts[i][0], p[1] - it.pts[i][1]));
  let o = "";
  if (it.label) { const bi = lens.indexOf(Math.max(...lens)); o += along(bi, `${it.nps} SCH ${it.sch}`, 1); }
  // run lengths are centreline lengths, point to point (to where the turns' centrelines meet)
  if (it.len) lens.forEach((l, i) => { if (l >= fs * 2) o += along(i, fmtLen(l), -1); });
  return o;
}
// A product snapped to a connection its pack marks "behind" (a trap on the back of a connector) is drawn under that product.
function behindIds(items) {
  const bp = [], out = new Set();
  for (const it of items) if (it.type === "sym" && valid(it)) { const s = symOf(it); if (s.behind) { const T = symXform(it); s.behind.forEach(i => bp.push([it.id, T(s.ports[i])])); } }
  if (bp.length) for (const it of items) if (it.type === "sym" && valid(it) && portsOf(it).some(p => bp.some(([id, q]) => id !== it.id && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5))) out.add(it.id);
  return out;
}
const backFirst0 = items => { const b = behindIds(items); return b.size ? [...items.filter(i => b.has(i.id)), ...items.filter(i => !b.has(i.id))] : items; };
// Built-in fittings (elbows, tees, reducers, pipe end on) go down with the pipes, under every product, so a reducer on
// either side of a valve sits behind both of its flanges whatever order they were placed in (Mason, 2026-12-10).
const isFitItem = i => i.type === "sym" && !!(prodOf(i.product) || {}).fit;
const backFirst = items => backFirst0([...items.filter(isFitItem), ...items.filter(i => !isFitItem(i))]);
// Drawing order: shapes on the "back" layer, pipes, shapes "over pipes", products / text / arrows / dimensions,
// pipe labels, shapes "in front", then the title block. Within a layer, shapes keep their order in doc.items.
function renderAll() {
  const live = doc.items.filter(valid), pipes = live.filter(i => i.type === "pipe"), rest = backFirst(live.filter(i => i.type !== "pipe" && i.type !== "shape"));
  const sh = z => live.filter(i => i.type === "shape" && (i.z || "front") === z).map(itemSvg).join("");
  return sh("back") + pipes.map(pipeOutline).join("") + pipes.map(pipeBody).join("") + pipes.map(it => pipeFit(it, 0)).join("") + pipes.map(it => pipeFit(it, 1)).join("") +
    sh("pipes") + rest.map(itemSvg).join("") + pipes.map(pipeLabel).join("") + sh("front") + renderSheet();
}
const ordered = () => [...doc.items.filter(i => i.type === "pipe"), ...backFirst(doc.items.filter(i => i.type !== "pipe"))].filter(valid);

// ---------------------------------------------------------------- view
function viewSize() { const r = $("cv").getBoundingClientRect(); return [Math.max(r.width, 50), Math.max(r.height, 50)]; }
function toWorld(e) {
  const r = $("cv").getBoundingClientRect(), [W, H] = [r.width, r.height], v = ui.view;
  return [v.cx + (e.clientX - r.left - W / 2) / v.s, v.cy + (e.clientY - r.top - H / 2) / v.s];
}
function fit() {
  const b = docBox(20), [W, H] = viewSize();
  if (!b) { ui.view = { cx: 0, cy: 0, s: 1.6 }; return; }
  ui.view = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, s: Math.min(6, W / (b[2] - b[0]), H / (b[3] - b[1])) };
}
function zoom(f, at) {
  const v = ui.view, ns = Math.max(0.05, Math.min(20, v.s * f));
  if (at) { v.cx = at[0] - (at[0] - v.cx) * v.s / ns; v.cy = at[1] - (at[1] - v.cy) * v.s / ns; }
  v.s = ns; draw();
}

// ---------------------------------------------------------------- snapping
function snapTargets(skip) {
  const t = [], skipped = id => skip instanceof Set ? skip.has(id) : id === skip;
  for (const it of doc.items) {
    if (skipped(it.id) || !valid(it)) continue;
    if (it.type === "sym") {
      const T = symXform(it);
      symPortAngles(it).forEach(([p, a]) => { const w = T(p); if (a !== null) w.push(r2(worldAngle(it.rot, it.flip, a))); t.push(w); });
    }
    if (it.type === "pipe") {                                // pipe ends point out along their run
      const P = it.pts, n = P.length, ang = (a, b) => r2(Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI);
      t.push(n > 1 ? [...P[0], ang(P[0], P[1])] : P[0], n > 1 ? [...P[n - 1], ang(P[n - 1], P[n - 2])] : P[n - 1]);
    }
  }
  return t;
}
const gridSnap = v => Math.round(v / GRID) * GRID;
// Pipe runs drawn with the mouse step in whole inches (or half inches) so they read cleanly; 5 mm in mm or at 1/16".
const lenStep = () => doc.style.units === "mm" || doc.style.prec < 0.2 ? GRID : doc.style.prec * 25.4;
// Returns [x, y, snappedToAConnection, directionOfThatConnection].
// Runs lock to 45 degree steps from the last point; extraDir adds one more allowed direction (a strainer leg).
// Pipe is always straight at 45 or 90 degrees (Mason, 2026-11-20): from a previous point, a connection or pipe end is
// only snapped to when it lies on one of those directions; otherwise the run stays on its direction and a guide line
// (ui.guide) shows where it lines up with that connection or pipe end, so the turn can be made in the right place.
// free (no previous point) is only used for dimensions.
let lastGuide = null;
const onDir = (prev, t, hv, extraDir) => {
  const a = Math.atan2(t[1] - prev[1], t[0] - prev[0]) * 180 / Math.PI, st = hv ? 90 : 45, L = Math.hypot(t[0] - prev[0], t[1] - prev[1]);
  if (L < 0.5) return false;
  const off = Math.abs(a - Math.round(a / st) * st);
  return L * Math.sin(off * Math.PI / 180) < 0.3 || (!hv && extraDir != null && L * Math.sin(Math.abs(((a - extraDir + 540) % 360) - 180) * Math.PI / 180) < 0.3);
};
// Where guide lines come from: open pipe ends (along the run, and square to it), open product connections (level
// and plumb), and the points already placed in the pipe being drawn (level and plumb).
function guideSources(skipId, extra) {
  const pts = [], ports = [], out = [];
  for (const it of doc.items) {
    if (it.type === "pipe") pts.push(...it.pts.map(q => [q, it.id]));
    else if (it.type === "sym" && valid(it)) ports.push(...portsOf(it));
  }
  const taken = (q, id) => pts.some(([r, pid]) => pid !== id && near(r, q, 0.6)) || ports.some(r => near(r, q, 0.6));
  for (const it of doc.items) {
    if (it.type !== "pipe" || it.id === skipId || it.pts.length < 2) continue;
    for (const [e, nb] of [[it.pts[0], it.pts[1]], [it.pts[it.pts.length - 1], it.pts[it.pts.length - 2]]]) {
      if (taken(e, it.id)) continue;
      const L = Math.hypot(e[0] - nb[0], e[1] - nb[1]); if (L < 1e-6) continue;
      const u = [(e[0] - nb[0]) / L, (e[1] - nb[1]) / L];
      out.push({ p: e, dirs: [u, [-u[1], u[0]]], run: u });
    }
  }
  for (const q of ports) if (!pts.some(([r]) => near(r, q, 0.6))) out.push({ p: q.slice(0, 2), dirs: [[1, 0], [0, 1]] });
  for (const q of extra || []) out.push({ p: q, dirs: [[1, 0], [0, 1]] });
  return out;
}
function snapPoint(p, prev, skipId, free, extraDir, hv, extraGuides) {
  const tol = 11 / ui.view.s;
  lastGuide = null;
  let best = null, bd = tol;
  for (const t of snapTargets(skipId)) {
    const d = Math.hypot(t[0] - p[0], t[1] - p[1]);
    if (d < bd && (!prev || free || onDir(prev, t, hv, extraDir))) { bd = d; best = t; }
  }
  if (best) return [best[0], best[1], true, best[2]];
  let c = [gridSnap(p[0]), gridSnap(p[1])], u = null;
  if (prev && !free) {
    const dx = p[0] - prev[0], dy = p[1] - prev[1], ang = Math.atan2(dy, dx) * 180 / Math.PI;
    let a = Math.round(ang / (hv ? 90 : 45)) * (hv ? 90 : 45);           // Shift: horizontal or vertical only
    if (!hv && extraDir != null && Math.abs(((ang - extraDir + 540) % 360) - 180) < 14) a = extraDir;
    const r = a * Math.PI / 180;
    u = [Math.abs(Math.cos(r)) < 1e-9 ? 0 : Math.cos(r), Math.abs(Math.sin(r)) < 1e-9 ? 0 : Math.sin(r)];
    const st = lenStep(), len = Math.max(0, Math.round((dx * u[0] + dy * u[1]) / st) * st);
    c = [Math.round((prev[0] + u[0] * len) * 100) / 100, Math.round((prev[1] + u[1] * len) * 100) / 100];
  }
  // land on the centreline of another pipe to make a tee
  for (const it of doc.items) {
    if (it.type !== "pipe" || it.id === skipId) continue;
    for (let i = 0; i < it.pts.length - 1; i++) {
      const a = it.pts[i], b = it.pts[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy;
      if (!L2) continue;
      if (!u) {
        const k = Math.max(0, Math.min(1, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / L2)), q = [a[0] + vx * k, a[1] + vy * k];
        if (Math.hypot(q[0] - c[0], q[1] - c[1]) <= tol) return [q[0], q[1], true];
        continue;
      }
      const den = u[0] * vy - u[1] * vx;                      // where this run would cross that pipe
      if (Math.abs(den) < 1e-9) continue;
      const ex = a[0] - prev[0], ey = a[1] - prev[1], tt = (ex * vy - ey * vx) / den, k = (ex * u[1] - ey * u[0]) / den;
      if (tt <= 0 || k < 0 || k > 1) continue;
      const q = [prev[0] + u[0] * tt, prev[1] + u[1] * tt];
      if (Math.hypot(q[0] - c[0], q[1] - c[1]) <= tol) return [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100, true];
    }
  }
  // line up with another pipe's end or an open connection: stop the run where it crosses that guide line
  if (u) {
    const tp = (p[0] - prev[0]) * u[0] + (p[1] - prev[1]) * u[1];
    let g = null, gd = tol;
    for (const S of guideSources(skipId, extraGuides)) {
      if (near(S.p, prev, 0.6)) continue;
      for (const v of S.dirs) {
        const den = u[0] * v[1] - u[1] * v[0]; if (Math.abs(den) < 1e-9) continue;
        const t = ((S.p[0] - prev[0]) * v[1] - (S.p[1] - prev[1]) * v[0]) / den;
        if (t <= 0.5) continue;                             // same line from two places: the nearer source wins
        const q = [prev[0] + u[0] * t, prev[1] + u[1] * t], e = Math.abs(t - tp), sd = Math.hypot(S.p[0] - q[0], S.p[1] - q[1]);
        if (e < gd - 0.01 || (g && Math.abs(e - gd) <= 0.01 && sd < g.sd)) { gd = e; g = { t, S, v, sd }; }
      }
    }
    if (g) { const q = [r2(prev[0] + u[0] * g.t), r2(prev[1] + u[1] * g.t)]; lastGuide = { from: g.S.p, to: q }; return q; }
  }
  return c;
}
// Drag a turn of a pipe: it stays where both runs either side are at 45 or 90 degrees (the nearest such point).
function snapCorner(p, A, B, hv) {
  const st = hv ? 90 : 45, D = []; for (let a = 0; a < 360; a += st) { const r = a * Math.PI / 180; D.push([Math.abs(Math.cos(r)) < 1e-9 ? 0 : Math.cos(r), Math.abs(Math.sin(r)) < 1e-9 ? 0 : Math.sin(r)]); }
  let best = null, bd = Infinity;
  const take = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = [r2(q[0]), r2(q[1])]; } };
  for (const u of D) for (const v of D) {
    const den = u[0] * v[1] - u[1] * v[0];
    if (Math.abs(den) < 1e-9) {                              // A, B and the turn in a straight line
      if (onDir(A, B, hv)) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), w = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], t = Math.max(0, Math.min(L, (p[0] - A[0]) * w[0] + (p[1] - A[1]) * w[1]));
        const st2 = lenStep(); take([A[0] + w[0] * Math.round(t / st2) * st2, A[1] + w[1] * Math.round(t / st2) * st2]); }
      continue;
    }
    const t = ((B[0] - A[0]) * v[1] - (B[1] - A[1]) * v[0]) / den, k = ((B[0] - A[0]) * u[1] - (B[1] - A[1]) * u[0]) / den;
    if (t > 0.5 && k < -0.5) take([A[0] + u[0] * t, A[1] + u[1] * t]);
  }
  return best || [r2(p[0]), r2(p[1])];
}
// Dimension points snap to product connections, every pipe point (ends and turns), then pipe centrelines and the grid.
function dimSnap(p) {
  const tol = 11 / ui.view.s, t = snapTargets(null);
  for (const it of doc.items) if (it.type === "pipe") t.push(...it.pts);
  let best = null, bd = tol;
  for (const q of t) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = q; } }
  return best ? [best[0], best[1]] : snapPoint(p, null, null, true).slice(0, 2);
}
// A product's connections with the direction each points out of the product, in the symbol's own frame (degrees,
// or null): the pack's own direction (a strainer's blowdown leg), or for a straight-through product the inlet and
// outlet pointing out along it (Mason, 2026-11-30: products turn to any angle).
function symPortAngles(it) {
  const sp = symOf(it).ports;
  const thru = sp.length >= 2 && (Math.abs(sp[0][1] - sp[1][1]) < 0.5 || Math.abs(sp[0][0] - sp[1][0]) < 0.5) && Math.hypot(sp[1][0] - sp[0][0], sp[1][1] - sp[0][1]) > 1;
  return sp.map((p, i) => [p, p.length > 2 ? p[2] : thru && i < 2 ? Math.atan2(p[1] - sp[1 - i][1], p[0] - sp[1 - i][0]) * 180 / Math.PI : null]);
}
const worldAngle = (rot, flip, a) => rot + (flip ? 180 - a : a);
// Pull a product onto a nearby pipe end or connection, else onto the grid. When both the product's connection and
// the one it lands on have a direction, the product also turns so the two face each other: a valve onto a strainer
// blowdown follows the blowdown's angle, a trap onto the end of a vertical pipe stands in line with it. Of the two
// ways to face it (turned, or mirrored and turned), the one nearer the product's present angle wins, so it stays
// upright where it can. orient false: slide only.
function snapSym(it, skip, orient = true) {
  const tol = 11 / ui.view.s, ps = portsOf(it), targets = snapTargets(skip || it.id), pa = symPortAngles(it);
  let best = null, bd = tol;
  ps.forEach((p, i) => { for (const t of targets) { const d = Math.hypot(t[0] - p[0], t[1] - p[1]); if (d < bd) { bd = d; best = { i, t }; } } });
  if (!best) { it.x += gridSnap(ps[0][0]) - ps[0][0]; it.y += gridSnap(ps[0][1]) - ps[0][1]; return false; }
  const a = pa[best.i][1], ta = best.t[2];
  if (orient && a !== null && ta !== undefined && !EQ[it.product]) {
    const want = ta + 180, rot0 = it.rot;
    let pick = null;
    for (const f of [it.flip, !it.flip]) {
      const r = ((want - (f ? 180 - a : a)) % 360 + 360) % 360, dr = Math.abs(((r - rot0) % 360 + 540) % 360 - 180);
      if (!pick || dr < pick.dr - 0.01) pick = { f, r, dr };
    }
    it.flip = pick.f; it.rot = r2(pick.r) % 360;
  }
  const q = portsOf(it)[best.i];
  it.x += best.t[0] - q[0]; it.y += best.t[1] - q[1];
  return true;
}

// ---------------------------------------------------------------- sticky connections
// A pipe end sitting on a product connection stays on it. When the product moves, turns, flips, changes size or is
// stretched, the pipe end follows and the run next to it keeps its direction (the turn before it slides instead).
// Worked out from positions against a snapshot taken at each commit, so nothing extra goes in the drawing file.
const CTOL = 0.6;                                          // mm: a pipe end this close to a connection is on it
const r2 = v => Math.round(v * 100) / 100;
const near = (a, b, t) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= (t === undefined ? CTOL : t);
let snap = null;
// world direction of each connection of a product (degrees 0..360, null where it has none)
const portAnglesW = it => symPortAngles(it).map(([, a]) => a === null ? null : ((worldAngle(it.rot, it.flip, a) % 360) + 360) % 360);
const angEq = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < 0.5;
function takeSnap() {
  snap = { ports: new Map(), angles: new Map(), pipes: new Map(), auto: new Set() };
  for (const it of doc.items) {
    if (it.type === "sym" && valid(it)) { snap.ports.set(it.id, portsOf(it)); snap.angles.set(it.id, portAnglesW(it)); }
    else if (it.type === "pipe") snap.pipes.set(it.id, JSON.stringify(it.pts));
  }
}
// pipes with an end on a connection of any of these products, as of the snapshot
function attachedPipes(symIds) {
  const out = new Set(); if (!snap || !symIds.length) return out;
  for (const [pid, pj] of snap.pipes) {
    const P = JSON.parse(pj), ends = [P[0], P[P.length - 1]];
    if (symIds.some(sid => (snap.ports.get(sid) || []).some(q => ends.some(e => near(e, q))))) out.add(pid);
  }
  return out;
}
function reconnect() {
  if (!snap) return;
  const moved = [];
  for (const it of doc.items) {
    if (it.type !== "sym" || !valid(it)) continue;
    if (isFit(it)) continue;                                // fittings never move pipe (Mason, 2026-12-09)
    const old = snap.ports.get(it.id); if (!old) continue;
    const now = portsOf(it), oa = snap.angles.get(it.id) || old.map(() => null), na = portAnglesW(it);
    if (now.length !== old.length || now.some((p, i) => !near(p, old[i], 0.01)) ||
      na.some((a, i) => (a === null) !== (oa[i] === null) || (a !== null && !angEq(a, oa[i])))) moved.push({ old, now, oa, na });
  }
  if (!moved.length && !snap.auto.size) return;
  for (const it of doc.items) {
    if (it.type !== "pipe") continue;
    const oj = snap.pipes.get(it.id); if (!oj) continue;
    if (JSON.stringify(it.pts) !== oj && !snap.auto.has(it.id)) continue;   // moved or edited by hand: leave it alone
    const P = JSON.parse(oj), last = P.length - 1, to = [null, null], turn = [null, null];
    [0, last].forEach((ix, e) => {
      for (const m of moved) {
        const k = m.old.findIndex(q => near(q, P[ix])); if (k < 0) continue;
        // still on a connection facing the same way (a mirror, or turned 180 degrees in line): stays
        if (m.now.some((q, i) => near(q, P[ix]) && (m.oa[k] === null || m.na[i] === null || angEq(m.na[i], m.oa[k])))) break;
        // the connection now faces another way (the product was turned): re-route this end (Mason, 2026-12-09)
        if (m.oa[k] !== null && m.na[k] !== null && !angEq(m.na[k], m.oa[k])) turn[e] = { E: m.now[k].slice(0, 2), ang: m.na[k] };
        else to[e] = m.now[k].slice(0, 2);
        break;
      }
    });
    if (turn[0] || turn[1]) {
      // route from the pipe as it was before the product was first turned, so turning it again (R, R, R) does not pile
      // up detours, and turning it back gives the pipe back
      const rb = ROT_BASE.get(it.id), B = rb && JSON.stringify(rb.last) === oj ? rb.base : P;
      let Q = B.map(p => p.slice());
      if (to[0]) Q[0] = to[0]; if (to[1]) Q[Q.length - 1] = to[1];
      [0, 1].forEach(e => {
        if (!turn[e]) return;
        const ix = e ? Q.length - 1 : 0, j = e ? Q.length - 2 : 1;
        const out = Math.atan2(Q[j][1] - Q[ix][1], Q[j][0] - Q[ix][0]) * 180 / Math.PI;
        if (portFacing(Q[ix], out)) return;                // that end already sits on a connection facing this pipe
        Q = rerouteEnd(Q, e === 0, turn[e].E, turn[e].ang, it);
      });
      it.pts = Q.map(p => [r2(p[0]), r2(p[1])]); ROT_BASE.set(it.id, { base: B, last: it.pts }); snap.auto.add(it.id); continue;
    }
    if (!to[0] && !to[1]) { if (snap.auto.has(it.id)) { it.pts = P; snap.auto.delete(it.id); } continue; }
    const d0 = to[0] && [to[0][0] - P[0][0], to[0][1] - P[0][1]], d1 = to[1] && [to[1][0] - P[last][0], to[1][1] - P[last][1]];
    if (d0 && d1 && near(d0, d1, 0.01)) it.pts = P.map(p => [r2(p[0] + d0[0]), r2(p[1] + d0[1])]);   // both ends: carry it
    else {
      if (P.length === 2 && (!d0 !== !d1)) {                 // one straight run with one end moved: keep it square
        const mv = d0 ? 0 : 1, d = d0 || d1, a = P[1 - mv], b = P[mv], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L > 1e-6) {
          const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], along = d[0] * u[0] + d[1] * u[1], perp = [d[0] - along * u[0], d[1] - along * u[1]];
          const fixed = doc.items.some(q => q.type === "sym" && valid(q) && portsOf(q).some(r => near(r, a))) ||
            doc.items.some(q => q.type === "pipe" && q.id !== it.id && q.pts.some(r => near(r, a)));
          const b2 = [b[0] + d[0], b[1] + d[1]];
          if (Math.hypot(perp[0], perp[1]) < 0.01) it.pts = mv ? [a, b2] : [b2, a];
          else if (!fixed) { const a2 = [a[0] + perp[0], a[1] + perp[1]]; it.pts = (mv ? [a2, b2] : [b2, a2]).map(q => [r2(q[0]), r2(q[1])]); }
          else {                                             // both ends held: offset with two square turns half way
            const run = (b2[0] - a[0]) * u[0] + (b2[1] - a[1]) * u[1], off = [b2[0] - a[0] - run * u[0], b2[1] - a[1] - run * u[1]];
            const m1 = [a[0] + u[0] * run / 2, a[1] + u[1] * run / 2], m2 = [m1[0] + off[0], m1[1] + off[1]], Q = [a, m1, m2, b2].map(q => [r2(q[0]), r2(q[1])]);
            it.pts = mv ? Q : Q.reverse();
          }
          snap.auto.add(it.id); continue;
        }
      }
      [[0, 1, d0], [last, last - 1, d1]].forEach(([ix, j, d]) => {
        if (!d) return;
        if (P.length > 2) {                                  // slide the turn so this run keeps its direction
          const ux = P[ix][0] - P[j][0], uy = P[ix][1] - P[j][1], l = Math.hypot(ux, uy);
          if (l > 1e-6) { const a = (d[0] * ux + d[1] * uy) / (l * l); P[j] = [P[j][0] + d[0] - a * ux, P[j][1] + d[1] - a * uy]; }
        }
        P[ix] = [P[ix][0] + d[0], P[ix][1] + d[1]];
      });
      it.pts = P.map(p => [r2(p[0]), r2(p[1])]);
    }
    snap.auto.add(it.id);
  }
}

// A pipe end on a connection that now faces another way (the product was turned): keep the pipe up to the point before
// that end and run from there with square turns to a short straight (about an elbow long) that comes straight into the
// connection from outside, so the pipe never runs through the product. Of the routes tried, the one with fewest turns
// that arrives from outside wins. Points in a straight line (and back-tracks) are merged.
// built-in fittings (elbows, tees, reducers, pipe end on): turning, moving or mirroring one never moves a pipe, and it
// turns about its own centre: the corner of an elbow or tee (its origin), the middle of a reducer
const isFit = it => { const p = prodOf(it.product); return !!(p && p.fit); };
const fitCentre = it => /^RED/.test(it.product) ? (P => [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2])(symOf(it).ports) : [0, 0];
const ROT_BASE = new Map();                                // pipe id -> its points before a turned product re-routed it
// a product connection at p (now) that faces direction ang, or has no direction
const portFacing = (p, ang) => doc.items.some(q => q.type === "sym" && valid(q) &&
  portsOf(q).some((r, i) => near(r, p) && (portAnglesW(q)[i] === null || angEq(portAnglesW(q)[i], ang))));
function simplifyRun(Q) {
  let P = Q.filter((p, i) => i === 0 || !near(p, Q[i - 1], 0.01)), ch = true;
  while (ch && P.length > 2) {
    ch = false;
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (Math.abs(cr) <= 0.01 * la * lc + 1e-9 || near(a, c, 0.01)) { P.splice(i, 1); ch = true; break; }
    }
    P = P.filter((p, i) => i === 0 || !near(p, P[i - 1], 0.01));
  }
  return P;
}
function rerouteEnd(P, atStart, E, ang, pipe) {
  const Q = atStart ? P.slice().reverse() : P.slice(); Q.pop();               // the end being moved is last
  { const pr = Q[Q.length - 1], L = Math.hypot(E[0] - pr[0], E[1] - pr[1]), u0 = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
    if (near(P[atStart ? 0 : P.length - 1], E) && L > 0.01 && ((E[0] - pr[0]) * u0[0] + (E[1] - pr[1]) * u0[1]) / L < -0.99) return P; }
  const od = PIPE[pipe.nps][0], c90 = pipeJoint(pipe) === "thd" && THD[pipe.nps] ? THD[pipe.nps][0] : ELBOW[pipe.nps] || 1.5 * od;
  const stub = Math.max(c90 * 1.2, 2 * od), u = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
  const S = [E[0] + u[0] * stub, E[1] + u[1] * stub], A = Q[Q.length - 1], pv = [-u[1], u[0]];
  const routes = [[[S[0], A[1]], S], [[A[0], S[1]], S]];
  for (const sg of [1, -1]) {                                                  // round the side when straight in fails
    const S2 = [S[0] + pv[0] * sg * 2 * stub, S[1] + pv[1] * sg * 2 * stub];
    routes.push([[S2[0], A[1]], S2, S], [[A[0], S2[1]], S2, S]);
  }
  let best = null;
  for (const r of routes) {
    const R = simplifyRun([...Q, ...r, E]), pr = R[R.length - 2];
    if (!pr) continue;
    const L = Math.hypot(E[0] - pr[0], E[1] - pr[1]), ok = L > 0.01 && ((E[0] - pr[0]) * u[0] + (E[1] - pr[1]) * u[1]) / L < -0.99;
    const len = R.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - R[i][0], p[1] - R[i][1]), 0);
    const score = (ok ? 0 : 1e9) + R.length * 1e5 + len;
    if (!best || score < best[0]) best = [score, R];
  }
  const R = best ? best[1] : [...Q, E];
  return atStart ? R.reverse() : R;
}

// ---------------------------------------------------------------- drop a product onto a pipe
// Products whose in and out connections are straight through (traps, strainers, valves, reducers, a tee's run) can
// be dropped on a pipe run: they turn to the run, the pipe is cut and both sides connect.
function canInline(it) {
  if (it.type !== "sym" || EQ[it.product] || !valid(it)) return false;
  const s = symOf(it); if (s.ports.length < 2 || s.ports.length > 3) return false;
  const [a, b] = s.ports, vx = b[0] - a[0], vy = b[1] - a[1];
  if (Math.hypot(vx, vy) < 1) return false;
  const ang = Math.atan2(vy, vx) * 180 / Math.PI;
  return Math.abs(ang - Math.round(ang / 90) * 90) < 1;
}
function findInline(it, skip) {
  const ps = portsOf(it), m = [(ps[0][0] + ps[1][0]) / 2, (ps[0][1] + ps[1][1]) / 2], L = Math.hypot(ps[1][0] - ps[0][0], ps[1][1] - ps[0][1]);
  let best = null, bd = Infinity;
  for (const p of doc.items) {
    if (p.type !== "pipe" || (skip && skip.has(p.id))) continue;
    const tol = Math.max(14 / ui.view.s, PIPE[p.nps][0] * 0.8);
    for (let i = 0; i < p.pts.length - 1; i++) {
      const a = p.pts[i], b = p.pts[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], S = Math.hypot(vx, vy);
      if (S < L + 1) continue;
      const k = ((m[0] - a[0]) * vx + (m[1] - a[1]) * vy) / (S * S); if (k <= 0 || k >= 1) continue;
      const dd = Math.hypot(a[0] + vx * k - m[0], a[1] + vy * k - m[1]);
      if (dd <= tol && dd < bd) { bd = dd; best = { id: p.id, i, k }; }
    }
  }
  return best;
}
function applyInline(it, t) {
  const p = doc.items.find(q => q.id === t.id); if (!p || !p.pts[t.i + 1]) return false;
  const a = p.pts[t.i], b = p.pts[t.i + 1], S = Math.hypot(b[0] - a[0], b[1] - a[1]), ua = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const sp = symOf(it).ports, v = [sp[1][0] - sp[0][0], sp[1][1] - sp[0][1]], L = Math.hypot(v[0], v[1]);
  // in faces upstream (the start of the pipe run); of the two ways to get there, keep the product upright
  let pick = null;
  for (const f of [it.flip, !it.flip]) {
    let r = ua - Math.atan2(v[1], (f ? -1 : 1) * v[0]) * 180 / Math.PI;
    r = ((r % 360) + 540) % 360 - 180;                     // -180..180
    if (Math.abs(r / 45 - Math.round(r / 45)) < 0.012) r = Math.round(r / 45) * 45;
    if (!pick || Math.abs(r) < Math.abs(pick.r) - 0.01) pick = { f, r };
  }
  it.flip = pick.f; it.rot = r2(((pick.r % 360) + 360) % 360);
  const st = lenStep(), s0 = Math.max(0, Math.min(S - L, Math.round((t.k * S - L / 2) / st) * st)), u = [(b[0] - a[0]) / S, (b[1] - a[1]) / S];
  const pin = [r2(a[0] + u[0] * s0), r2(a[1] + u[1] * s0)];
  let q = portsOf(it); it.x = r2(it.x + pin[0] - q[0][0]); it.y = r2(it.y + pin[1] - q[0][1]);
  q = portsOf(it); const pout = [r2(q[1][0]), r2(q[1][1])];
  const clean = P => P.filter((x, j) => !j || !near(x, P[j - 1], 0.01));
  const A = clean([...p.pts.slice(0, t.i + 1), pin]), B = clean([pout, ...p.pts.slice(t.i + 1)]);
  const len = P => P.slice(1).reduce((n, x, j) => n + Math.hypot(x[0] - P[j][0], x[1] - P[j][1]), 0);
  if (A.length > 1 && B.length > 1) {
    const nb = Object.assign(JSON.parse(JSON.stringify(p)), { id: nextId++, pts: B });
    p.pts = A; if (p.label) { const la = len(A) >= len(B); p.label = la; nb.label = !la; }
    doc.items.push(nb);
  } else if (A.length > 1) p.pts = A;
  else if (B.length > 1) p.pts = B;
  else doc.items = doc.items.filter(x => x !== p);
  return true;
}

// ---------------------------------------------------------------- canvas
function draw() {
  const cv = $("cv"), [W, H] = viewSize(), v = ui.view, vw = W / v.s, vh = H / v.s, x0 = v.cx - vw / 2, y0 = v.cy - vh / 2, px = 1 / v.s;
  cv.setAttribute("viewBox", `${x0} ${y0} ${vw} ${vh}`);
  gradN = 0;
  const minor = v.s * 10 >= 7 ? 10 : 50, major = minor * 10 >= 100 ? (minor === 10 ? 100 : 500) : 100;
  let o = `<defs><pattern id="gm" width="${minor}" height="${minor}" patternUnits="userSpaceOnUse"><path d="M${minor} 0H0V${minor}" fill="none" stroke="#e6ebf1" stroke-width="${px}"/></pattern>` +
    `<pattern id="gM" width="${major}" height="${major}" patternUnits="userSpaceOnUse"><path d="M${major} 0H0V${major}" fill="none" stroke="#cdd6e0" stroke-width="${px}"/></pattern></defs>` +
    `<rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="${$("whiteBg").checked ? bgCol() : "#ffffff"}"/><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="url(#gm)"/><rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" fill="url(#gM)"/>`;
  o += renderAll() + dimOverlay();
  // guide lines while routing pipe or dragging a pipe end: each open pipe end's run carried on, faint; the one the
  // cursor has lined up with, bold from where it comes from to the cursor (Mason, 2026-11-20)
  const pipeDrag = ui.drag && ui.drag.kind === "handle" && (doc.items.find(i => i.id === ui.drag.id) || {}).type === "pipe";
  if (ui.tool === "pipe" || pipeDrag) {
    const ext = 6000;
    for (const S of guideSources(pipeDrag ? ui.drag.id : null)) if (S.run)
      o += `<line x1="${S.p[0]}" y1="${S.p[1]}" x2="${S.p[0] + S.run[0] * ext}" y2="${S.p[1] + S.run[1] * ext}" stroke="#e58a2b" stroke-opacity="0.45" stroke-width="${px}" stroke-dasharray="${6 * px} ${5 * px}" pointer-events="none"/>`;
    if (lastGuide && ((ui.draft && ui.cursor) || pipeDrag)) {
      const g = lastGuide;
      o += `<line x1="${g.from[0]}" y1="${g.from[1]}" x2="${g.to[0]}" y2="${g.to[1]}" stroke="#e58a2b" stroke-width="${1.6 * px}" stroke-dasharray="${7 * px} ${4 * px}" pointer-events="none"/>` +
        `<circle cx="${g.from[0]}" cy="${g.from[1]}" r="${4.5 * px}" fill="#e58a2b" pointer-events="none"/>` +
        `<path d="M${g.to[0] - 6 * px},${g.to[1]}h${12 * px}M${g.to[0]},${g.to[1] - 6 * px}v${12 * px}" stroke="#e58a2b" stroke-width="${1.6 * px}" pointer-events="none"/>`;
    }
  }
  // connection points while routing pipe or moving things
  if (ui.tool === "pipe" || ui.tool === "dim" || ui.drag) for (const t of snapTargets(ui.drag && ui.drag.ids ? new Set(ui.drag.ids) : ui.drag && ui.drag.id)) o += `<circle cx="${t[0]}" cy="${t[1]}" r="${4 * px}" fill="#fff" stroke="#1f5fae" stroke-width="${1.5 * px}" pointer-events="none"/>`;
  const sel = selected(), many = selItems();
  if (many.length > 1) {
    const B = many.map(bboxOf), b = [Math.min(...B.map(q => q[0])), Math.min(...B.map(q => q[1])), Math.max(...B.map(q => q[2])), Math.max(...B.map(q => q[3]))], m = 6 * px;
    for (const q of B) o += `<rect x="${q[0]}" y="${q[1]}" width="${q[2] - q[0]}" height="${q[3] - q[1]}" fill="none" stroke="#1f5fae" stroke-opacity="0.35" stroke-width="${px}" pointer-events="none"/>`;
    o += `<rect x="${b[0] - m}" y="${b[1] - m}" width="${b[2] - b[0] + 2 * m}" height="${b[3] - b[1] + 2 * m}" fill="none" stroke="#1f5fae" stroke-width="${1.5 * px}" stroke-dasharray="${5 * px} ${4 * px}" pointer-events="none"/>`;
  }
  if (ui.drag && ui.drag.kind === "box" && ui.drag.cur) {
    const a = ui.drag.start, c = ui.drag.cur;
    o += `<rect x="${Math.min(a[0], c[0])}" y="${Math.min(a[1], c[1])}" width="${Math.abs(c[0] - a[0])}" height="${Math.abs(c[1] - a[1])}" fill="#1f5fae" fill-opacity="0.06" stroke="#1f5fae" stroke-width="${px}" stroke-dasharray="${4 * px} ${3 * px}" pointer-events="none"/>`;
  }
  if (ui.drag && ui.drag.inline) {
    const t = ui.drag.inline, p = doc.items.find(q => q.id === t.id);
    if (p && p.pts[t.i + 1]) { const a = p.pts[t.i], c = p.pts[t.i + 1];
      o += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="#1f5fae" stroke-opacity="0.3" stroke-width="${PIPE[p.nps][0] + 10 * px}" stroke-linecap="round" pointer-events="none"/>`; }
  }
  if (sel && sel.type === "shape") o += shapeSelSvg(sel, px);
  else if (sel && valid(sel)) {
    const b = bboxOf(sel), m = 4 * px;
    o += `<rect x="${b[0] - m}" y="${b[1] - m}" width="${b[2] - b[0] + 2 * m}" height="${b[3] - b[1] + 2 * m}" fill="none" stroke="#1f5fae" stroke-width="${1.5 * px}" stroke-dasharray="${5 * px} ${4 * px}" pointer-events="none"/>`;
    const dg = sel.type === "dim" ? dimGeom(sel) : null;
    const hs = sel.type === "pipe" ? sel.pts : sel.type === "arrow" ? [sel.a, sel.b] :
      dg ? [sel.a, sel.b, [(dg.p1[0] + dg.p2[0]) / 2, (dg.p1[1] + dg.p2[1]) / 2]] : [];
    if (sel.type === "sym" && EQ[sel.product]) {                // equipment: drag to stretch
      const T = symXform(sel);
      (symOf(sel).grips || []).forEach((gp, i) => { const q = T(gp.p);
        o += `<path data-g="${i}" d="M${q[0]},${q[1] - 7 * px}L${q[0] + 7 * px},${q[1]}L${q[0]},${q[1] + 7 * px}L${q[0] - 7 * px},${q[1]}Z" fill="#1f5fae" stroke="#fff" stroke-width="${1.5 * px}" style="cursor:grab"/>`; });
    }
    hs.forEach((p, i) => { o += `<rect data-h="${i}" x="${p[0] - 5 * px}" y="${p[1] - 5 * px}" width="${10 * px}" height="${10 * px}" fill="#fff" stroke="#1f5fae" stroke-width="${1.5 * px}" style="cursor:move"/>`; });
  }
  if (ui.drag && ui.drag.kind === "shapeNew") o += `<g pointer-events="none" opacity="0.75">${shapeSvg(shapeNew(ui.shape.kind, shapeStyle(ui.shape.kind), ui.drag.start, ui.drag.cur, ui.drag.shift), noteLines)}</g>`;
  if (ui.draft && ui.tool === "shape") {
    const pts = ui.cursor ? [...ui.draft.pts, ui.cursor] : ui.draft.pts;
    if (pts.length > 1) o += `<g pointer-events="none" opacity="0.75">${shapeSvg(Object.assign({ type: "shape", kind: "poly" }, shapeStyle("poly"), { pts }), noteLines)}</g>`;
  }
  if (ui.draft) {
    const pts = ui.cursor ? [...ui.draft.pts, ui.cursor] : ui.draft.pts;
    if (ui.tool === "pipe" && pts.length > 1) {
      const od = PIPE[ui.pipe.nps][0];
      o += `<path d="${pipePath(pts, ui.pipe.nps, pipeJoint(ui.pipe))}" fill="none" stroke="${ui.pipe.color}" stroke-opacity="0.55" stroke-width="${od}" stroke-linejoin="round" pointer-events="none"/>`;
    }
    if (ui.tool === "arrow" && pts.length > 1) o += `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[1][0]}" y2="${pts[1][1]}" stroke="#1f5fae" stroke-width="${1.5 * px}" pointer-events="none"/>`;
    if (ui.tool === "dim") {
      const d = ui.draft;
      if (d.pts.length === 1 && ui.cursor) o += `<line x1="${d.pts[0][0]}" y1="${d.pts[0][1]}" x2="${ui.cursor[0]}" y2="${ui.cursor[1]}" stroke="#1f5fae" stroke-width="${1.5 * px}" stroke-dasharray="${5 * px} ${4 * px}" pointer-events="none"/>`;
      if (d.pts.length === 2) o += `<g pointer-events="none" opacity="0.75">${dimSvg(dimDraft(ui.cursor))}</g>`;
    }
    pts.forEach(p => { o += `<circle cx="${p[0]}" cy="${p[1]}" r="${3 * px}" fill="#1f5fae" pointer-events="none"/>`; });
  }
  cv.innerHTML = o;
  const choices = [0.5, 1, 2, 4, 6, 12, 24, 48, 96], inches = choices.find(c => c * 25.4 * v.s >= 60) || 96, bar = $("scalebar");
  bar.querySelector("i").style.width = (inches * 25.4 * v.s).toFixed(1) + "px";
  bar.querySelector("span").textContent = inches >= 12 ? `${inches / 12} ft` : `${inches} in`;
  $("board").className = "board t-" + ui.tool;
  $("tip").textContent = ui.drag && ui.drag.inline ? "Let go to cut it into the pipe." : { select: many.length > 1 ? `${many.length} items. Drag to move them together. Ctrl+G groups, Ctrl+Shift+G ungroups.` :
      sel ? "Drag to move. Delete removes it. Shift+click adds to the selection." : "Click an item to select it. Shift+drag a box to select several. Drag the sheet to pan, scroll to zoom.",
    pipe: ui.draft ? (lastGuide ? "Lined up with the pipe end or connection on the orange line. Click here to turn toward it." :
      "Aim with the mouse and type a length, then Enter. Or click. Runs go at 90° or 45°. Double-click or Enter finishes, Esc cancels.") : "Click to start a pipe. It snaps to product connections (blue dots).",
    shape: ui.shape.kind === "poly" ? (ui.draft ? "Click the next point. Double-click or Enter finishes, Esc cancels. Shift: 15° steps." : "Click the first point of the line.") :
      ui.shape.kind === "line" ? "Drag from one end to the other. Shift: 15° steps. A click gives a 150 mm line." :
      `Drag on the sheet to draw the ${SHAPE_NAME[ui.shape.kind].toLowerCase()}, or click for the usual size. Shift: keep it square.`,
    text: "Click where the label goes.", arrow: ui.draft ? "Click where the arrow points." : "Click where the arrow starts.",
    dim: !ui.draft ? "Click the first point. It snaps to connections and pipe ends and turns." : ui.draft.pts.length === 1 ? "Click the second point." :
      "Move to place the dimension line, then click. Esc cancels." }[ui.tool];
}
// The dimension being placed: its two points are set, the cursor sets the offset of the dimension line.
function dimDraft(cur) {
  const [a, b] = ui.draft.pts, it = { id: 0, type: "dim", a, b, mode: ui.dim.mode, off: 0, color: ui.dim.color, size: 1 };
  const g = dimGeom(it);
  it.size = ui.dim.size || autoDimSize(g.L);
  if (cur) it.off = Math.round(((cur[0] - a[0]) * g.n[0] + (cur[1] - a[1]) * g.n[1]) * 100) / 100;
  return it;
}
const selected = () => doc.items.find(i => i.id === ui.sel) || null;
// Selection: ui.set holds every selected id; ui.sel is that id when exactly one item is selected (the panel edits it).
// Only items that can be drawn are selected. A product the library no longer has (an old size, a removed product) stays
// in the drawing file but is never selected: drawing a selection box or snapping round it used to throw, which froze a
// group holding one (it wouldn't move on screen or ungroup; Mason, 2026-11-20). It still goes along with its group.
function selectIds(ids) {
  ui.set = [...new Set(ids)].filter(id => { const it = doc.items.find(q => q.id === id); return it && valid(it); });
  ui.sel = ui.set.length === 1 ? ui.set[0] : null;
}
// group members that can't be drawn (product missing from the library), for the groups of these items
function hiddenMates(items) {
  const gs = new Set(items.map(i => i.grp).filter(Boolean));
  return gs.size ? doc.items.filter(i => i.grp && gs.has(i.grp) && !valid(i)) : [];
}
const selItems = () => ui.set.map(id => doc.items.find(i => i.id === id)).filter(Boolean);
const groupOf = it => it.grp ? doc.items.filter(i => i.grp === it.grp) : [it];
const nextGrp = () => 1 + Math.max(0, ...doc.items.map(i => i.grp || 0));

// ---------------------------------------------------------------- history and storage
function commit() {
  reconnect();
  const j = JSON.stringify(doc);
  if (j !== hist[hi]) { hist = hist.slice(0, hi + 1); hist.push(j); hi++; if (hist.length > 80) { hist.shift(); hi--; } }
  try { localStorage.setItem("sdg-doc", j); } catch (e) {}
  projAutosave(j);
  takeSnap();
  refresh();
}
function loadDoc(d) {
  if (!d || !Array.isArray(d.items)) throw new Error("bad file");
  const sh = Object.assign(SHEET0(), d.sheet || {}); sh.f = Object.assign(SHEET0().f, (d.sheet && d.sheet.f) || {});
  doc = { v: 1, style: Object.assign({}, STYLE0, d.style || {}), sheet: sh, items: d.items.filter(i => i && ["sym", "pipe", "text", "arrow", "dim", "shape"].includes(i.type) && (i.type !== "pipe" || PIPE[i.nps])) };
  doc.items.forEach(i => { i.id = nextId++; });
  selectIds([]); ui.draft = null; takeSnap();
}
function step(n) { if (hist[hi + n] === undefined) return; hi += n; const keep = ui.view; loadDoc(JSON.parse(hist[hi])); ui.view = keep; try { localStorage.setItem("sdg-doc", hist[hi]); } catch (e) {} refresh(); }
function refresh() { draw(); panel(); projLabel(); }

// ---------------------------------------------------------------- side panel
function chipRow(el, items, current, onPick, label) {
  el.innerHTML = "";
  items.forEach(it => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label ? label(it) : it;
    b.setAttribute("aria-pressed", it === current); b.addEventListener("click", () => onPick(it)); el.appendChild(b); });
}
function swatches(el, current, onPick) {
  el.innerHTML = "";
  PRESETS.forEach(([name, hex]) => { const b = document.createElement("button"); b.type = "button"; b.className = "sw"; b.style.background = hex; b.title = name;
    b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", hex.toLowerCase() === String(current).toLowerCase()); b.addEventListener("click", () => onPick(hex)); el.appendChild(b); });
  const c = document.createElement("input"); c.type = "color"; c.value = /^#[0-9a-f]{6}$/i.test(current) ? current : "#3f86dc"; c.setAttribute("aria-label", "Custom color");
  c.addEventListener("change", e => onPick(e.target.value)); el.appendChild(c);
}
function panel() {
  const sel = selected(), kind = sel ? sel.type : null;
  $("gProduct").hidden = !(kind === "sym" || (!sel && ui.tool === "select"));
  $("gPipe").hidden = !(kind === "pipe" || (!sel && ui.tool === "pipe"));
  $("gText").hidden = !(kind === "text" || (!sel && ui.tool === "text"));
  $("gArrow").hidden = !(kind === "arrow" || (!sel && ui.tool === "arrow"));
  $("gDim").hidden = !(kind === "dim" || (!sel && ui.tool === "dim"));
  $("gShape").hidden = !(kind === "shape" || (!sel && ui.tool === "shape"));
  const many = selItems(), grouped = many.length > 1 && many.every(i => i.grp && i.grp === many[0].grp);
  $("gSel").hidden = many.length < 2;

  if (many.length > 1) {
    $("gProduct").hidden = true;
    $("selTitle").textContent = grouped ? `Group of ${many.length}` : `${many.length} items selected`;
    $("selHint").textContent = grouped ? "Moves, copies, rotates and deletes as one. Alt+click an item in the group to edit just that item." :
      "Drag any of them to move them together. Group them to keep them together.";
  }
  const ung = many.length > 0 && many.some(i => i.grp) && (grouped || many.length < 2);
  $("bGroup").textContent = ung ? "Ungroup" : "Group"; $("bGroup").disabled = !ung && many.length < 2;
  const fitOn = ui.tool === "select" && ui.pick.family === "Fittings";
  ["Select", "Pipe", "Text", "Arrow", "Dim", "Shape"].forEach(t => $("t" + t).setAttribute("aria-pressed", ui.tool === t.toLowerCase() && !(t === "Select" && fitOn)));
  $("tFit").setAttribute("aria-pressed", fitOn);
  $("bRot").disabled = !(kind === "sym" || kind === "pipe" || kind === "shape" || many.length > 1); $("bFlip").disabled = kind !== "sym" && kind !== "shape";
  $("bRot").textContent = kind === "pipe" ? "Rotate 45°" : "Rotate"; $("bDup").disabled = $("bDel").disabled = $("bCopy").disabled = !many.length;
  $("bPaste").disabled = !readClip();
  $("bUndo").disabled = hi <= 0; $("bRedo").disabled = hi >= hist.length - 1;
  $("shade").checked = doc.style.shade; $("blackLines").checked = doc.style.blackLines; $("bgColor").value = bgCol();

  // product picker: edits the selected product, or sets up the next one to add
  const tgt = kind === "sym" ? sel : ui.pick, editing = kind === "sym";
  const set = (k, v) => { tgt[k] = v; if (editing) commit(); else panel(); };
  const famChips = () => chipRow($("families"), [...LIB.families.filter(f => f !== "Fittings"), MYASM], ui.pick.family, v => {
    pickFamily(v); panel(); });
  const asmMode = !editing && ui.pick.family === MYASM;     // the picker shows saved assemblies instead of products
  $("asmBody").hidden = !asmMode; $("prodBody").hidden = asmMode;
  if (asmMode) { $("prodTitle").textContent = "Add a product"; $("families").hidden = false; $("groups").hidden = true; famChips(); asmPanel(); }
  // sub-groups of the family (Steam traps: thermodynamic, float & thermostatic, ...), from products/index.js
  const gs = asmMode ? [] : (LIB.groups[ui.pick.family] || []).map(([n, ids]) => [n, ids.filter(id => LIB.products.some(q => q.id === id))]).filter(g => g[1].length);
  if (!editing && gs.length) {
    const g = gs.find(x => x[0] === ui.pick.group) || gs.find(x => x[1].includes(ui.pick.product)) || gs[0];
    ui.pick.group = g[0];
    if (!g[1].includes(ui.pick.product)) ui.pick.product = g[1][0];
  }
  const inGroup = q => !gs.length || gs.find(x => x[0] === ui.pick.group)[1].includes(q.id);
  let p = asmMode ? null : LIB.products.find(q => q.id === tgt.product);
  if (!editing && !asmMode) {
    if (!p || p.family !== ui.pick.family) { ui.pick.product = LIB.products.find(q => q.family === ui.pick.family).id; p = LIB.products.find(q => q.id === ui.pick.product); }
    if (!p.sizes.includes(ui.pick.size)) ui.pick.size = p.sizes[Math.min(1, p.sizes.length - 1)];
    if (!variantsOf(p, ui.pick.size).includes(ui.pick.variant)) ui.pick.variant = variantsOf(p, ui.pick.size)[0];
  } else if (p && !variantsOf(p, sel.size).includes(sel.variant)) sel.variant = variantsOf(p, sel.size)[0];
  if (p) {
    $("prodTitle").textContent = editing ? (p.fit ? "Selected fitting" : "Selected product") : ui.pick.family === "Fittings" ? "Add a fitting" : "Add a product";
    $("families").hidden = $("products").hidden = $("addBtn").hidden = editing;
    $("groups").hidden = editing || !gs.length;
    if (!editing) {
      famChips();
      if (gs.length) chipRow($("groups"), gs.map(g => g[0]), ui.pick.group, v => { ui.pick.group = v; panel(); });
      const box = $("products"); box.innerHTML = ""; gradN = 1000;
      LIB.products.filter(q => q.family === ui.pick.family && inGroup(q)).forEach(q => {
        const b = document.createElement("button"); b.type = "button"; b.className = "prod"; b.setAttribute("aria-pressed", q.id === ui.pick.product);
        const ts = q.sizes[Math.min(q.fit ? 5 : 1, q.sizes.length - 1)], k = `${q.id}|${ts}|${variantsOf(q, ts)[q.fit && variantsOf(q, ts).length > 2 ? 2 : 0]}`;
        const s = q.eq ? eqSym(q.id, {}, q.variants[0]) : lookup(k);
        b.innerHTML = `<svg viewBox="${s.box[0] - 1} ${s.box[1] - 1} ${s.box[2] + 2} ${s.box[3] + 2}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${symInner(s, ui.pick.color, false, 0, false)}</svg><span></span>`;
        b.querySelector("span").textContent = q.name.split(" /")[0];
        b.addEventListener("click", () => { ui.pick.product = q.id; panel(); }); box.appendChild(b);
      });
    }
    $("prodmeta").innerHTML = `<b>${esc(p.name)}</b> · ${esc(p.type)} · ${esc(p.ti)}`;
    $("sizeLabel").textContent = p.sizeLabel || "Size";
    $("sizeLabel").parentElement.hidden = $("sizes").hidden = !!p.eq;
    // equipment: its dimensions, typed in (lengths in the drawing's units) or picked (nozzle sizes)
    $("eqParams").hidden = !p.eq;
    if (p.eq) {
      const E = EQ[p.id];
      if (!editing) { ui.pick.prms = ui.pick.prms || {}; ui.pick.prms[p.id] = ui.pick.prms[p.id] || eqDefaults(p.id); }
      const prm = editing ? (sel.prm = sel.prm || eqDefaults(p.id)) : ui.pick.prms[p.id], box = $("eqParams");
      if (!box.contains(document.activeElement) || box.dataset.for !== `${editing ? sel.id : "pick"}|${p.id}`) {
        box.dataset.for = `${editing ? sel.id : "pick"}|${p.id}`; box.innerHTML = "";
        const val = k => prm[k] !== undefined ? prm[k] : E.defaults[k];
        const put = (k, v) => { prm[k] = v; if (editing) commit(); else panel(); };
        for (const fd of E.fields) {
          if ((fd.k === "S" && tgt.variant !== "on saddles") || (fd.k === "Lg" && tgt.variant !== "on legs")) continue;
          if (fd.show && !fd.show(Object.assign({}, E.defaults, prm), tgt.variant)) continue;      // e.g. one size box per nozzle
          const r = document.createElement("div"); r.className = "row eq"; const id = "eq_" + fd.k;
          r.innerHTML = `<label for="${id}"></label>`; r.querySelector("label").textContent = fd.label;
          let inp;
          if (fd.t === "nps") { inp = document.createElement("select"); fd.opts.forEach(o => { const op = document.createElement("option"); op.value = op.textContent = o; inp.appendChild(op); }); inp.value = val(fd.k);
            inp.addEventListener("change", () => { inp.blur(); put(fd.k, inp.value); }); }
          else {
            inp = document.createElement("input"); inp.type = "text"; inp.autocomplete = "off";
            inp.value = fd.t === "num" ? val(fd.k) : fmtLen(val(fd.k), null, 0.0625);
            inp.addEventListener("change", () => {
              const v = fd.t === "num" ? Math.round(+inp.value) : parseLen(inp.value);
              if (!v && v !== 0 || isNaN(v)) { say(`"${inp.value}" isn't a size I can read. Try 48, 4'-0" or 1200mm.`, "warn"); panel(); return; }
              put(fd.k, Math.max(fd.min, Math.min(fd.max, v)));
            });
            inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
          }
          inp.id = id; r.appendChild(inp); box.appendChild(r);
        }
      }
    }
    // Spirax Sarco logo: on/off, where it sits and how big
    $("logoWrap").hidden = !LOGO;
    $("symLogo").checked = !!tgt.logo; $("symLogo").onchange = e => set("logo", e.target.checked);
    $("logoOpts").hidden = !tgt.logo;
    chipRow($("logoPos"), LOGO_POS.map(v => v[0]), tgt.logoPos || "center", v => set("logoPos", v), v => LOGO_POS.find(q => q[0] === v)[1]);
    chipRow($("logoSize"), Object.keys(LOGO_SIZE), tgt.logoSize || "M", v => set("logoSize", v), v => ({ S: "Small", M: "Medium", L: "Large" })[v]);
    chipRow($("sizes"), p.sizes, tgt.size, v => { tgt.size = v; if (!variantsOf(p, v).includes(tgt.variant)) tgt.variant = variantsOf(p, v)[0]; if (editing) commit(); else panel(); });
    const vs = variantsOf(p, tgt.size);
    $("variantRow").hidden = $("variants").hidden = vs.length < 2 && vs[0] === "-";
    $("variantLabel").textContent = p.variantLabel || "Connection";
    chipRow($("variants"), vs, tgt.variant, v => set("variant", v), v => VARIANT_LABEL[v] || (v[0].toUpperCase() + v.slice(1)));
    // views of a pack (front / top / side ...): only products that have more than one
    $("viewRow").hidden = $("views").hidden = !(p.views && p.views.length > 1);
    if (p.views && p.views.length > 1) chipRow($("views"), p.views, p.views.includes(tgt.view) ? tgt.view : p.views[0], v => set("view", v), v => VIEW_LABEL[v] || v);
    chipRow($("symMat"), ["", ...MATERIALS.map(m => m[0])], tgt.mat || "", v => { tgt.mat = v; if (v) tgt.color = MATERIALS.find(m => m[0] === v)[2]; if (editing) commit(); else panel(); },
      v => v ? matName(v) : "None");
    swatches($("symColors"), tgt.color, v => set("color", v));
    // angle of the selected product, in 45° steps (any other angle, e.g. from a pipe it was dropped on, shows as is)
    $("symRotRow").hidden = $("symRot").hidden = !editing;
    // any angle can be typed (Mason, 2026-11-30: "1 to 360 degrees"); the chips are the 45° shortcuts
    if (editing) {
      const cur = Math.round(((sel.rot % 360) + 360) % 360 * 100) / 100, steps = [0, 45, 90, 135, 180, 225, 270, 315];
      chipRow($("symRot"), steps, cur, v => { sel.rot = v; commit(); }, v => `${v}°`);
      const inp = $("symRotVal");
      if (document.activeElement !== inp) inp.value = cur;
      inp.onchange = () => {
        const v = +inp.value;
        if (inp.value === "" || isNaN(v)) { say(`"${inp.value}" isn't an angle I can read. Type 0 to 360.`, "warn"); panel(); return; }
        sel.rot = Math.round((((v % 360) + 360) % 360) * 100) / 100; commit();
      };
      inp.onkeydown = e => { if (e.key === "Enter") inp.blur(); };
    }
    // valve options (open or closed, fail position, positioner, handwheel)
    $("vlvOpts").hidden = !p.vlv;
    if (p.vlv) {
      if (!editing) { ui.pick.vo = ui.pick.vo || {}; ui.pick.vo[p.id] = vlvOpts(p.id, ui.pick.vo[p.id]); }
      const o = editing ? (sel.o = vlvOpts(p.id, sel.o)) : ui.pick.vo[p.id], box = $("vlvOpts"); box.innerHTML = "";
      for (const fd of VLV[p.id].opts) {
        if (fd.show && !fd.show(o)) continue;                                    // e.g. seal height only with a loop seal
        if (fd.t === "nps") {                                                    // a size picked from a list, "" = the standard size
          const r = document.createElement("div"); r.className = "row eq"; const inp = document.createElement("select");
          r.innerHTML = `<label for="vo_${fd.k}"></label>`; r.querySelector("label").textContent = fd.label; inp.id = "vo_" + fd.k;
          const list = fd.optsFor(tgt.size, tgt.variant), cur = list.includes(o[fd.k]) ? o[fd.k] : "";
          [["", `Standard (${fd.std(tgt.size, tgt.variant)})`], ...list.map(n => [n, n])].forEach(([v, t]) => {
            const op = document.createElement("option"); op.value = v; op.textContent = t; inp.appendChild(op); });
          inp.value = cur;
          inp.addEventListener("change", () => { inp.blur(); o[fd.k] = inp.value; if (editing) { sel.o = Object.assign({}, o); commit(); } else panel(); });
          r.appendChild(inp); box.appendChild(r); continue;
        }
        if (fd.t === "len") {                                                    // a typed length (flash vessel seal height)
          const r = document.createElement("div"); r.className = "row eq"; const inp = document.createElement("input");
          r.innerHTML = `<label for="vo_${fd.k}"></label>`; r.querySelector("label").textContent = fd.label;
          inp.type = "text"; inp.id = "vo_" + fd.k; inp.autocomplete = "off"; inp.value = fmtLen(o[fd.k], null, 0.0625);
          inp.addEventListener("change", () => {
            const v = parseLen(inp.value);
            if (!v || isNaN(v)) { say(`"${inp.value}" isn't a length I can read. Try 36, 3'-0" or 900mm.`, "warn"); panel(); return; }
            o[fd.k] = Math.max(fd.min, Math.min(fd.max, v)); if (editing) { sel.o = Object.assign({}, o); commit(); } else panel();
          });
          inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
          r.appendChild(inp); box.appendChild(r); continue;
        }
        const r = document.createElement("div"); r.className = "row"; r.innerHTML = "<label></label>"; r.querySelector("label").textContent = fd.label;
        const ch = document.createElement("div"); ch.className = "chips"; box.appendChild(r); box.appendChild(ch);
        chipRow(ch, fd.vals.map(v => v[0]), o[fd.k], v => { o[fd.k] = v; if (editing) { sel.o = Object.assign({}, o); commit(); } else panel(); }, v => fd.vals.find(q => q[0] === v)[1]);
      }
      $("prodmeta").innerHTML = `<b>${esc(p.name)}</b> · ${esc(VLV[p.id].desc(tgt.variant, o, tgt.size))} · ${esc(VLV[p.id].std(tgt.variant))}. ` +
        (VLV[p.id].meta ? esc(VLV[p.id].meta(tgt.variant, o)) : "Heights and handwheels are typical." + (o.view === "end" ? " End view: looking along the pipe, in and out are one point at the centre (use Fittings, Pipe end on, for the pipe)." :
          o.view === "top" ? " Top view: looking down the stem, pipe left to right as in the front view." : ""));
    }
    const s = p.eq ? eqSym(p.id, editing ? sel.prm || {} : ui.pick.prms[p.id], tgt.variant)
      : p.vlv ? vlvSym(p.id, tgt.size, tgt.variant, editing ? sel.o : ui.pick.vo[p.id]) : lookup(symKey(tgt));
    $("symArrow").checked = !!tgt.arrow; $("symArrowWrap").hidden = !(s && s.arrow);
    $("pipesStayWrap").hidden = !editing; $("pipesStay").checked = !!ui.pipesStay;
    $("pipesStay").onchange = e => { ui.pipesStay = e.target.checked; try { localStorage.setItem("sdg-pipes-stay", ui.pipesStay ? "1" : ""); } catch (er) {} };
    $("symArrow").onchange = e => set("arrow", e.target.checked);
    // TI dimensions in inches (to 1/16"); with "Show TI dimensions" on, each row says whether it is drawn on the product
    const inch = mm => typeof mm === "number" ? fmtLen(mm, "in", 0.0625) : esc(mm);
    const spots = s && ui.tiDims ? new Set(dimSpots(s).map(q => q.k)) : null;
    $("dims").innerHTML = s ? `<tr><th>${p.fit || p.eq || p.vlv ? "Dimension" : "TI dim"}</th><th>in</th>${spots ? "<th>On drawing</th>" : ""}</tr>` +
      Object.keys(s.dims).map(k => `<tr${spots && !spots.has(k) ? ' class="nodim"' : ""}><td>${esc(k)}</td><td>${inch(s.dims[k])}</td>` +
        (spots ? `<td>${spots.has(k) ? "shown" : "not located"}</td>` : "") + `</tr>`).join("") : "";
    $("tiDims").checked = !!ui.tiDims;
    const nSel = selItems().filter(i => i.type === "sym").length;
    $("tiDimsHint").hidden = !ui.tiDims || nSel > 0;
    $("tiDimsAdd").hidden = !ui.tiDims || !nSel;
    // product notes (p.note) are tracing records for the next session and are not shown (Mason, 2026-11-16)
  }

  // pipe
  const pt = kind === "pipe" ? sel : ui.pipe, pe = kind === "pipe", pset = (k, v) => { pt[k] = v; if (pe) commit(); else refresh(); };
  $("pipeTitle").textContent = pe ? "Selected pipe" : "Pipe"; $("pipeHint").hidden = pe;
  if (!$("nps").options.length) Object.keys(PIPE).forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = k; $("nps").appendChild(o); });
  $("nps").value = pt.nps; $("sch").value = String(pt.sch); $("pipeLabel").checked = !!pt.label; $("pipeCut").checked = !!pt.cut;
  $("nps").onchange = e => pset("nps", e.target.value); $("sch").onchange = e => pset("sch", +e.target.value);
  chipRow($("pipeJoint"), THD[pt.nps] ? ["thd", "bw"] : ["bw"], pipeJoint(pt), v => pset("joint", v), v => v === "thd" ? "Threaded elbows" : "Welded bends");
  $("pipeLabel").onchange = e => pset("label", e.target.checked); $("pipeCut").onchange = e => pset("cut", e.target.checked);
  $("pipeLen").checked = !!pt.len; $("pipeLen").onchange = e => pset("len", e.target.checked);
  chipRow($("pipeMat"), ["", ...MATERIALS.map(m => m[0])], pt.mat || "", v => { pt.mat = v; if (v) pt.color = MATERIALS.find(m => m[0] === v)[2]; if (pe) commit(); else refresh(); },
    v => v ? matName(v) : "None");
  swatches($("pipeColors"), pt.color, v => pset("color", v));
  // lengths: type the next run while drawing, or edit any run of the selected pipe
  $("runNext").hidden = pe || ui.tool !== "pipe";
  const runs = $("runs"); runs.hidden = !pe;
  if (pe && !runs.contains(document.activeElement)) {
    runs.innerHTML = `<div class="row"><label>Run lengths (centreline, point to point)</label></div>`;
    const ARR = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    sel.pts.slice(1).forEach((q, i) => {
      const a = sel.pts[i], L = Math.hypot(q[0] - a[0], q[1] - a[1]), ang = Math.atan2(q[1] - a[1], q[0] - a[0]) * 180 / Math.PI;
      const r = document.createElement("div"); r.className = "row run";
      r.innerHTML = `<label for="run${i}">${i + 1}. ${ARR[(Math.round(ang / 45) + 8) % 8]}</label><input id="run${i}" type="text" inputmode="decimal" autocomplete="off">` +
        `<span class="meta">${esc(fmtLen(L, doc.style.units === "mm" ? "ftin" : "mm"))}</span>`;
      const inp = r.querySelector("input"); inp.value = fmtLen(L);
      inp.addEventListener("change", () => { const v = parseLen(inp.value); if (v) setRunLength(sel, i, v); else { say(`"${inp.value}" isn't a length I can read. Try 24, 2'-6" or 600mm.`, "warn"); panel(); } });
      inp.addEventListener("keydown", e => { if (e.key === "Enter") inp.blur(); });
      runs.appendChild(r);
    });
  }
  const [od, w40, w80] = PIPE[pt.nps], wall = pt.sch === 80 ? w80 : w40;
  $("pipeMeta").textContent = `OD ${(od / 25.4).toFixed(3)}", wall ${(wall / 25.4).toFixed(3)}", ID ${((od - 2 * wall) / 25.4).toFixed(3)}"`;

  // text
  const tt = kind === "text" ? sel : ui.text, te = kind === "text";
  $("textTitle").textContent = te ? "Selected text" : "Text"; $("textHint").hidden = te;
  if (document.activeElement !== $("textVal")) $("textVal").value = tt.text;
  if (document.activeElement !== $("textSize")) $("textSize").value = tt.size;
  $("textVal").oninput = e => { tt.text = e.target.value; if (te) { draw(); clearTimeout(panel.t); panel.t = setTimeout(commit, 500); } };
  $("textSize").oninput = e => { const v = Math.max(3, Math.min(400, +e.target.value || 14)); tt.size = v; if (te) { draw(); clearTimeout(panel.t); panel.t = setTimeout(commit, 500); } };
  swatches($("textColors"), tt.color, v => { tt.color = v; if (te) commit(); else panel(); });
  const at = kind === "arrow" ? sel : ui.arrow;
  $("arrowHint").hidden = kind === "arrow";
  swatches($("arrowColors"), at.color, v => { at.color = v; if (kind === "arrow") commit(); else panel(); });

  // dimensions, and the units used for every length on the drawing
  const dt = kind === "dim" ? sel : ui.dim, de = kind === "dim", dset = (k, v) => { dt[k] = v; if (de) commit(); else panel(); };
  $("dimTitle").textContent = de ? "Selected dimension" : "Dimension"; $("dimHint").hidden = de;
  chipRow($("dimMode"), ["aligned", "h", "v"], dt.mode, v => dset("mode", v), v => ({ aligned: "Aligned", h: "Horizontal", v: "Vertical" })[v]);
  if (document.activeElement !== $("dimSize")) $("dimSize").value = dt.size || "";
  $("dimSize").placeholder = "Auto";
  $("dimSize").oninput = e => { const v = +e.target.value; dt.size = v ? Math.max(3, Math.min(400, v)) : (de ? autoDimSize(dimGeom(dt).L) : 0);
    if (de) { draw(); clearTimeout(panel.t); panel.t = setTimeout(commit, 500); } };
  swatches($("dimColors"), dt.color, v => dset("color", v));
  $("dimMeta").textContent = de ? `Measures ${fmtLen(dimGeom(sel).L, "ftin")} · ${fmtLen(dimGeom(sel).L, "mm")}` : "";
  shapePanel(sel);
  const sh = doc.sheet;                                      // title block and parts list
  $("shFrame").checked = sh.frame; $("shBom").checked = sh.bom; $("shNums").checked = sh.nums; $("shLogo").checked = sh.logo;
  $("shPipe").checked = sh.pipe; $("shEquip").checked = sh.equip; $("shFields").hidden = !sh.frame; $("shLogoWrap").hidden = !LOGO;
  for (const k of Object.keys(SHEET0().f)) { const inp = $("sh_" + k); if (document.activeElement !== inp) inp.value = sh.f[k] || ""; }
  chipRow($("shSize"), Object.keys(SHEET_SIZE), sh.size, v => { sh.size = v; commit(); }, v => ({ S: "Small", M: "Medium", L: "Large" })[v]);
  chipRow($("units"), UNITS.map(u => u[0]), doc.style.units, v => { doc.style.units = v; commit(); }, v => UNITS.find(u => u[0] === v)[1]);
  $("precRow").hidden = doc.style.units === "mm";
  chipRow($("prec"), PRECS.map(p => p[0]), doc.style.prec, v => { doc.style.prec = v; commit(); }, v => PRECS.find(p => p[0] === v)[1]);
}

// Shapes panel: edits the selected shape, or sets up the next one (kind and style, remembered per kind)
function shapePanel(sel) {
  const se = !!(sel && sel.type === "shape"), k = se ? sel.kind : ui.shape.kind, t = se ? sel : shapeStyle(k);
  const later = () => { draw(); clearTimeout(panel.t); panel.t = setTimeout(commit, 500); };
  const set = (q, v) => { t[q] = v; if (se) commit(); else panel(); };
  $("shapeTitle").textContent = se ? `Selected shape: ${SHAPE_NAME[k]}` : "Shapes";
  $("shapeHint").textContent = se ? (shapeIsPath(k) ? "Drag a point to move it. Shift: 15° steps." : "Drag the corners to resize (Shift keeps the proportions), the round handle to turn it" +
      (k === "callout" ? ", the yellow diamond to point the tail." : ".")) :
    k === "poly" ? "Click each point, then double-click or Enter. Smooth curve makes it flow, good for a steam path." :
    k === "line" ? "Drag from one end to the other." : "Drag on the sheet to draw it, or click for the usual size. Then drag its handles to size and turn it.";
  // kind: a new shape can be any kind; a drawn one can change to another kind of the same sort (box or line)
  const pick = v => {
    if (!se) { ui.shape.kind = v; ui.draft = null; refresh(); return; }
    if (shapeIsPath(v) !== shapeIsPath(sel.kind)) return;
    const fx = q => SHAPE_N[q] || q === "water", was = sel.kind;
    sel.kind = v;
    if (fx(v) !== fx(was)) Object.assign(sel, JSON.parse(JSON.stringify(shapeStyle(v))));   // basic <-> effect: take the new kind's look
    if (v === "callout" && !sel.tail) sel.tail = [Math.round(sel.x - sel.w * 0.35), Math.round(sel.y + sel.h / 2 + Math.max(25, sel.h * 0.6))];
    if (v === "line" && sel.pts.length > 2) sel.kind = "poly";          // a line has two points; more stays a polyline
    commit();
  };
  for (const [el, list] of [["spKinds", SHAPE_BASIC], ["spFx", SHAPE_FX]]) {
    chipRow($(el), list.map(q => q[0]), k, pick, v => SHAPE_NAME[v]);
    if (se) [...$(el).children].forEach((b, i) => { if (shapeIsPath(list[i][0]) !== shapeIsPath(sel.kind)) b.disabled = true; });
  }
  // size and turn (drawn box shapes)
  $("spSizeRow").hidden = $("spRotRow").hidden = !se || shapeIsPath(k);
  if (se && !shapeIsPath(k)) {
    for (const [id, q] of [["spW", "w"], ["spH", "h"]]) {
      const inp = $(id);
      if (document.activeElement !== inp) inp.value = fmtLen(sel[q], null, 0.0625);
      inp.onchange = () => { const v = parseLen(inp.value); if (!v || isNaN(v) || v < 1) { say(`"${inp.value}" isn't a size I can read. Try 6, 1'-6" or 150mm.`, "warn"); panel(); return; } sel[q] = r2(v); commit(); };
      inp.onkeydown = e => { if (e.key === "Enter") inp.blur(); };
    }
    if (document.activeElement !== $("spRot")) $("spRot").value = Math.round(sel.rot || 0);
    $("spRot").onchange = e => { sel.rot = ((Math.round(+e.target.value || 0) % 360) + 360) % 360; commit(); };
  }
  // how many wisps / puffs / drops
  $("spNRow").hidden = !SHAPE_N[k];
  if (SHAPE_N[k]) {
    $("spNLabel").textContent = { wisps: "Wisps", plume: "Puffs", cloud: "Puffs", drops: "Drops" }[k];
    $("spN").min = SHAPE_N[k][1]; $("spN").max = SHAPE_N[k][2];
    if (document.activeElement !== $("spN")) $("spN").value = t.n || SHAPE_N[k][0];
    $("spN").oninput = e => { const v = Math.round(+e.target.value); if (!v) return; t.n = Math.max(SHAPE_N[k][1], Math.min(SHAPE_N[k][2], v)); if (se) later(); };
  }
  $("spPathRow").hidden = k !== "poly";
  $("spClosed").checked = !!t.closed; $("spClosed").onchange = e => set("closed", e.target.checked);
  $("spSmooth").checked = !!t.smooth; $("spSmooth").onchange = e => set("smooth", e.target.checked);
  // fill and outline
  const canFill = !(k === "line" || (k === "poly" && !t.closed));
  $("spFillWrap").hidden = $("spFill").hidden = !canFill;
  $("spFillOn").checked = !!t.fill;
  $("spFillOn").onchange = e => set("fill", e.target.checked ? (t.lastFill || (SHAPE_DEF[k].fill || "#f2f4f7")) : "");
  swatches($("spFill"), t.fill || t.lastFill || "", v => { t.lastFill = v; set("fill", v); });
  $("spLineOn").checked = !!t.stroke;
  $("spLineOn").onchange = e => set("stroke", e.target.checked ? (t.lastStroke || SHAPE_DEF[k].stroke || "#1f3f73") : "");
  swatches($("spLine"), t.stroke || t.lastStroke || "", v => { t.lastStroke = v; set("stroke", v); });
  if (document.activeElement !== $("spSw")) $("spSw").value = t.sw;
  $("spSw").oninput = e => { const v = +e.target.value; if (!(v > 0)) return; t.sw = Math.min(50, v); if (se) later(); };
  chipRow($("spDash"), ["", "dash", "dot"], t.dash || "", v => set("dash", v), v => ({ "": "Solid", dash: "Dashed", dot: "Dotted" })[v]);
  $("spOp").value = Math.round((t.op || 1) * 100); $("spOpV").textContent = `${Math.round((t.op || 1) * 100)}%`;
  $("spOp").oninput = e => { t.op = +e.target.value / 100; $("spOpV").textContent = `${e.target.value}%`; if (se) later(); };
  // text inside rectangles, ovals and callouts
  $("spTextWrap").hidden = !shapeHasText(k);
  if (shapeHasText(k)) {
    if (document.activeElement !== $("spText")) $("spText").value = t.text || "";
    $("spText").oninput = e => { t.text = e.target.value; if (se) later(); };
    if (document.activeElement !== $("spTs")) $("spTs").value = t.ts || 12;
    $("spTs").oninput = e => { const v = +e.target.value; if (!(v >= 1)) return; t.ts = Math.min(400, v); if (se) later(); };
    swatches($("spTc"), t.tc || "#13233b", v => set("tc", v));
  }
  // layer, and order within it
  chipRow($("spZ"), SHAPE_LAYERS.map(q => q[0]), t.z || "front", v => set("z", v), v => SHAPE_LAYERS.find(q => q[0] === v)[1]);
  $("spOrder").hidden = !se;
}
function shapeOrder(front) {
  const it = selected(); if (!it || it.type !== "shape") return;
  doc.items = doc.items.filter(i => i !== it); if (front) doc.items.push(it); else doc.items.unshift(it); commit();
}
$("spFront").addEventListener("click", () => shapeOrder(true));
$("spBack").addEventListener("click", () => shapeOrder(false));

// ---------------------------------------------------------------- actions
function setTool(t) {
  ui.tool = t; ui.draft = null; ui.cursor = null; lastGuide = null; if (t !== "select") selectIds([]);
  if (t === "shape" && document.querySelector(".cols").classList.contains("noside")) setSide(true);   // the shape picker is in the panel
  refresh();
}
function addProduct() {
  const k = ui.pick, it = { id: nextId++, type: "sym", product: k.product, size: k.size, variant: k.variant, color: k.color, mat: k.mat || "", arrow: k.arrow, rot: 0, flip: false, x: ui.view.cx, y: ui.view.cy,
    logo: !!k.logo, logoPos: k.logoPos, logoSize: k.logoSize };
  if (EQ[k.product]) it.prm = JSON.parse(JSON.stringify((k.prms && k.prms[k.product]) || eqDefaults(k.product)));
  if (VLV[k.product]) it.o = vlvOpts(k.product, k.vo && k.vo[k.product]);
  const pv = prodOf(k.product); if (pv && pv.views && pv.views.includes(k.view) && k.view !== pv.views[0]) it.view = k.view;
  doc.items.push(it); snapSym(it); selectIds([it.id]); ui.tool = "select"; commit();
}
// Water level or flash steam clicked onto a pipe: fit it inside the bore of that run (Mason, 2026-11-20).
// Water lies along the bottom of the bore, a third full; flash steam blows along the run in the direction it was drawn.
function shapeIntoPipe(it, p) {
  let best = null;
  for (const q of doc.items) if (q.type === "pipe" && PIPE[q.nps]) {
    const od = PIPE[q.nps][0];
    for (let i = 0; i < q.pts.length - 1; i++) {
      const a = q.pts[i], b = q.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = Math.max(0, Math.min(L, (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]));
      const c = [a[0] + u[0] * t, a[1] + u[1] * t], dd = Math.hypot(p[0] - c[0], p[1] - c[1]);
      if (dd <= od / 2 + 2 && (!best || dd < best.dd)) best = { dd, q, a, u, L, t, c };
    }
  }
  if (!best) return null;
  const { q, u, L, t, c } = best, [od, w40, w80] = PIPE[q.nps], id = od - 2 * (q.sch === 80 ? w80 : w40);
  let ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  const along = Math.max(20, Math.min(it.kind === "water" ? 220 : 200, L * 0.8)), mid = Math.max(along / 2, Math.min(L - along / 2, t));
  const m = [best.a[0] + u[0] * mid, best.a[1] + u[1] * mid];
  if (it.kind === "water") {
    if (ang > 90 || ang <= -90) ang -= 180 * Math.sign(ang || 1);          // keep the water at the bottom of the bore
    const h = id * 0.35, n = [-Math.sin(ang * Math.PI / 180), Math.cos(ang * Math.PI / 180)];
    Object.assign(it, { w: r2(along), h: r2(h), rot: r2(((ang % 360) + 360) % 360), x: r2(m[0] + n[0] * (id / 2 - h / 2)), y: r2(m[1] + n[1] * (id / 2 - h / 2)) });
  } else Object.assign(it, { w: r2(id * 0.8), h: r2(along), rot: r2((((ang + 90) % 360) + 360) % 360), x: r2(m[0]), y: r2(m[1]),
    n: id < 60 ? 2 : 3, stroke: "#5b6878" });                  // fewer, fuller wisps in small pipe; darker outline on the grey pipe
  it.z = "pipes";
  return q.nps;
}
// a polyline shape from the points clicked so far (needs two)
function finishPoly() {
  const d = ui.draft; ui.draft = null; ui.cursor = null;
  if (!d || d.pts.length < 2) { draw(); return; }
  const it = Object.assign({ id: nextId++, type: "shape", kind: "poly" }, JSON.parse(JSON.stringify(shapeStyle("poly"))), { pts: d.pts });
  doc.items.push(it); selectIds([it.id]); ui.tool = "select"; commit();
}
// p moved to the nearest 15° direction from a, same distance
function step15(a, p) {
  const L = Math.hypot(p[0] - a[0], p[1] - a[1]), t = Math.round(Math.atan2(p[1] - a[1], p[0] - a[0]) / (Math.PI / 12)) * Math.PI / 12;
  return [r2(a[0] + L * Math.cos(t)), r2(a[1] + L * Math.sin(t))];
}
function finishPipe() {
  const d = ui.draft; ui.draft = null; ui.cursor = null;
  if (d && d.pts.length > 1) { const it = Object.assign({ id: nextId++, type: "pipe", pts: d.pts }, ui.pipe); doc.items.push(it); joinNote(joinPipes(it)); commit(); } else refresh();
}
// Two pipes of the same size and schedule that meet end to end become one pipe (Mason, 2026-11-18): a corner gets the
// pipe tool's long-radius bend instead of a notch, and a straight joint loses its seam. The pipe that was there first
// keeps its direction (flow), colour, material and label. Not joined: different size or schedule, a joint on a
// product connection, or three or more pipe ends at one point (that is a tee or a cross). Returns how many joins.
function joinPipes(it) {
  let n = 0;
  for (let pass = 0; pass < 2 && it; pass++) {
    for (const endI of [0, 1]) {
      const P = endI ? it.pts[it.pts.length - 1] : it.pts[0];
      const onPort = doc.items.some(s => s.type === "sym" && valid(s) && portsOf(s).some(q => near(q, P)));
      if (onPort) continue;
      const ends = doc.items.filter(q => q.type === "pipe" && q.id !== it.id && (near(q.pts[0], P) || near(q.pts[q.pts.length - 1], P)));
      if (ends.length !== 1) continue;
      const q = ends[0];
      if (q.nps !== it.nps || q.sch !== it.sch) continue;
      if (q.pts.length + it.pts.length > 2 && near(q.pts[0], q.pts[q.pts.length - 1])) continue;
      const qs = near(q.pts[0], P), mine = endI ? it.pts.slice() : it.pts.slice().reverse();   // mine ends at P
      // q keeps its direction: P at q's start means mine comes first, else q comes first and mine is reversed onto its end
      const pts = qs ? [...mine.slice(0, -1), ...q.pts] : [...q.pts, ...mine.slice(0, -1).reverse()];
      q.pts = dropStraight(pts.map(p => [r2(p[0]), r2(p[1])]));
      doc.items = doc.items.filter(x => x.id !== it.id);
      if (ui.set.includes(it.id)) selectIds(ui.set.filter(x => x !== it.id).concat(ui.set.includes(q.id) ? [] : [q.id]));
      it = q; n++;
      break;
    }
  }
  return n;
}
// points where the pipe carries straight on are not turns
function dropStraight(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1], b = pts[i], c = pts[i + 1];
    const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), dt = (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
    if (Math.abs(cr) < 1e-6 * (1 + Math.abs(dt)) && dt > 0) continue;
    if (near(a, b, 0.01)) continue;
    out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function joinNote(n) { if (n) say(n > 1 ? "Joined to the pipes at both ends." : "Joined to the pipe it meets.", "ok"); }
function del() { if (!ui.set.length) return; const k = new Set([...ui.set, ...hiddenMates(selItems()).map(i => i.id)]); doc.items = doc.items.filter(i => !k.has(i.id)); selectIds([]); commit(); }
// move an item by (dx, dy) from its saved copy o
function shiftItem(it, o, dx, dy) {
  if (it.pts) it.pts = o.pts.map(p => [p[0] + dx, p[1] + dy]);                // pipes, line and polyline shapes
  else if (it.type === "arrow" || it.type === "dim") { it.a = [o.a[0] + dx, o.a[1] + dy]; it.b = [o.b[0] + dx, o.b[1] + dy]; }
  else { it.x = o.x + dx; it.y = o.y + dy; if (o.tail) it.tail = [o.tail[0] + dx, o.tail[1] + dy]; }
}
function dup() {
  const src = selItems(); if (!src.length) return;
  const g = new Map(), out = [];
  for (const s of src) {
    const c = JSON.parse(JSON.stringify(s)); c.id = nextId++;
    if (c.grp) { if (!g.has(c.grp)) g.set(c.grp, nextGrp() + g.size); c.grp = g.get(c.grp); }
    shiftItem(c, s, 20, 20); doc.items.push(c); out.push(c.id);
  }
  selectIds(out); commit();
}
function group() { const m = selItems(); if (m.length < 2) return; const g = nextGrp(); m.forEach(i => { i.grp = g; }); commit(); say(`Grouped ${m.length} items.`, "ok"); }
function ungroup() { const m = selItems(); if (!m.some(i => i.grp)) return; [...m, ...hiddenMates(m)].forEach(i => { delete i.grp; }); commit(); say("Ungrouped.", "ok"); }
// several items: turn 90 degrees clockwise about the middle of the selection
// turn a set of items together by deg (90, or 45 with Shift) about the middle of the set
function rotateSet(m, deg) {
  deg = deg || 90;
  const B = m.map(bboxOf), cx = gridSnap((Math.min(...B.map(q => q[0])) + Math.max(...B.map(q => q[2]))) / 2), cy = gridSnap((Math.min(...B.map(q => q[1])) + Math.max(...B.map(q => q[3]))) / 2);
  const co = Math.cos(deg * Math.PI / 180), si = Math.sin(deg * Math.PI / 180);
  const R = p => [Math.round((cx + (p[0] - cx) * co - (p[1] - cy) * si) * 100) / 100, Math.round((cy + (p[0] - cx) * si + (p[1] - cy) * co) * 100) / 100];
  for (const it of m) {
    if (it.type === "shape") { shapeTurn(it, deg, [cx, cy]); continue; }
    if (it.type === "pipe") it.pts = it.pts.map(R);
    else if (it.type === "arrow" || it.type === "dim") {
      it.a = R(it.a); it.b = R(it.b);
      if (it.type === "dim" && it.mode !== "aligned") it.mode = deg % 180 === 90 ? (it.mode === "h" ? "v" : "h") : "aligned";
    }
    else { [it.x, it.y] = R([it.x, it.y]); if (it.type === "sym") it.rot = ((it.rot + deg) % 360 + 360) % 360; }
  }
  commit();
}
// change one run of a pipe to length L; the points after it move along with it
// change one run of a pipe to length L; the points after it, and a product on the far end, move along with it
function setRunLength(it, i, L) {
  const a = it.pts[i], b = it.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) return;
  const dx = (b[0] - a[0]) / l * (L - l), dy = (b[1] - a[1]) / l * (L - l), end = it.pts[it.pts.length - 1], start = it.pts[0];
  const hang = doc.items.filter(s => s.type === "sym" && valid(s) && portsOf(s).some(q => near(q, end)) && !portsOf(s).some(q => near(q, start)));
  it.pts = it.pts.map((p, j) => j > i ? [r2(p[0] + dx), r2(p[1] + dy)] : p);
  hang.forEach(s => { s.x = r2(s.x + dx); s.y = r2(s.y + dy); });
  commit();
}
// while drawing a pipe: add a run of length L toward the mouse (or straight on)
function typedRun(L) {
  const d = ui.draft; if (!d) { say("Click where the pipe starts first, then type the length.", "warn"); return; }
  const a = d.pts[d.pts.length - 1];
  let u = ui.cursor && Math.hypot(ui.cursor[0] - a[0], ui.cursor[1] - a[1]) > 0.5 ? [ui.cursor[0] - a[0], ui.cursor[1] - a[1]] :
    d.pts.length > 1 ? [a[0] - d.pts[d.pts.length - 2][0], a[1] - d.pts[d.pts.length - 2][1]] : [1, 0];
  const l = Math.hypot(u[0], u[1]); u = [u[0] / l, u[1] / l];
  const p = [Math.round((a[0] + u[0] * L) * 100) / 100, Math.round((a[1] + u[1] * L) * 100) / 100];
  d.pts.push(p); ui.cursor = [p[0] + u[0] * 0.001, p[1] + u[1] * 0.001]; draw();
}
// R / Rotate: 90°; with Shift: 45° (Mason, 2026-11-30). A pipe always turns 45° about its first point.
function rotate(e) {
  const deg = e && e.shiftKey ? 45 : 90;
  const m = selItems(); if (m.length > 1) { rotateSet(m, deg); return; }
  const s = selected(); if (!s) return;
  if (s.type === "sym" && isFit(s)) {
    const c = fitCentre(s), a = symXform(s)(c);
    s.rot = ((s.rot + deg) % 360 + 360) % 360;
    const b = symXform(s)(c); s.x = r2(s.x + a[0] - b[0]); s.y = r2(s.y + a[1] - b[1]); commit(); return;
  }
  if (s.type === "sym") {
    // turn about what it is connected to (Mason, 2026-12-09): in line, the middle of its two connections; on one pipe
    // end or product, that connection; loose, its middle as before. The pipes re-route in reconnect().
    const P0 = portsOf(s), conn = P0.map((p, i) => i).filter(i => doc.items.some(q => q.id !== s.id &&
      (q.type === "pipe" ? near(q.pts[0], P0[i]) || near(q.pts[q.pts.length - 1], P0[i]) : q.type === "sym" && valid(q) && portsOf(q).some(r => near(r, P0[i])))));
    const piv = P => conn.length >= 2 ? [(P[conn[0]][0] + P[conn[1]][0]) / 2, (P[conn[0]][1] + P[conn[1]][1]) / 2] : P[conn[0]];
    const a = conn.length ? piv(P0) : null;
    s.rot = ((s.rot + deg) % 360 + 360) % 360;
    if (a) { const b = piv(portsOf(s)); s.x = r2(s.x + a[0] - b[0]); s.y = r2(s.y + a[1] - b[1]); }
    commit();
  }
  else if (s.type === "shape") { shapeTurn(s, deg); commit(); }
  else if (s.type === "pipe") {                           // 45 degrees about the first point
    const o = s.pts[0], c = Math.SQRT1_2;
    s.pts = s.pts.map(p => { const x = p[0] - o[0], y = p[1] - o[1]; return [Math.round((o[0] + x * c - y * c) * 100) / 100, Math.round((o[1] + x * c + y * c) * 100) / 100]; });
    commit();
  }
}
function mirror() {
  const s = selected(); if (s && s.type === "shape") { shapeMirror(s); commit(); return; }
  if (!(s && s.type === "sym")) return;
  const sp = symOf(s).ports, io = sp.length >= 2 && Math.abs(sp[1][1] - sp[0][1]) < 0.5 ? portsOf(s) : null;
  s.flip = !s.flip;
  if (io) { const n = portsOf(s); s.x = r2(s.x + io[0][0] - n[1][0]); s.y = r2(s.y + io[0][1] - n[1][1]); }   // in and out swap places
  else if (isFit(s)) { const c = fitCentre(s), T0 = symXform(Object.assign({}, s, { flip: !s.flip })), a = T0(c), b = symXform(s)(c);
    s.x = r2(s.x + a[0] - b[0]); s.y = r2(s.y + a[1] - b[1]); }              // an elbow flips about its corner
  commit();
}

// ---------------------------------------------------------------- pointer input
const cv = $("cv");
let lastDown = null;
cv.addEventListener("pointerdown", e => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  const w = toWorld(e);
  const dbl = lastDown && e.timeStamp - lastDown.t < 400 && Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) < 6;
  lastDown = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  if (ui.tool === "pipe") {
    if (dbl && ui.draft) { finishPipe(); return; }          // double-click ends the run
    const prev = ui.draft && ui.draft.pts[ui.draft.pts.length - 1];
    const sp = snapPoint(w, prev, null, false, ui.draft && ui.draft.pts.length === 1 ? ui.draft.dir : null, e.shiftKey, ui.draft ? ui.draft.pts.slice(0, -1) : null), p = sp.slice(0, 2);
    if (!ui.draft) ui.draft = { pts: [p], dir: sp[3] };
    else if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.5) ui.draft.pts.push(p);
    draw();
    return;
  }
  if (ui.tool === "arrow") {
    const p = [Math.round(w[0]), Math.round(w[1])];
    if (!ui.draft) { ui.draft = { pts: [p] }; draw(); }
    else { const it = { id: nextId++, type: "arrow", a: ui.draft.pts[0], b: p, color: ui.arrow.color, w: 1.6 }; ui.draft = null; doc.items.push(it); selectIds([it.id]); ui.tool = "select"; commit(); }
    return;
  }
  if (ui.tool === "dim") {
    if (!ui.draft || ui.draft.pts.length < 2) {
      const p = dimSnap(w);
      if (!ui.draft) ui.draft = { pts: [p] };
      else if (Math.hypot(p[0] - ui.draft.pts[0][0], p[1] - ui.draft.pts[0][1]) > 0.5) { ui.draft.pts.push(p); ui.cursor = w; }
      draw();
    } else {
      const it = dimDraft(w); it.id = nextId++; ui.draft = null; ui.cursor = null;
      doc.items.push(it); selectIds([it.id]); commit();
    }
    return;
  }
  if (ui.tool === "shape") {
    const k = ui.shape.kind, p = e.altKey ? [r2(w[0]), r2(w[1])] : [gridSnap(w[0]), gridSnap(w[1])];
    if (k === "poly") {                                     // click point by point, like a pipe
      if (dbl && ui.draft) { finishPoly(); return; }
      const prev = ui.draft && ui.draft.pts[ui.draft.pts.length - 1], q = prev && e.shiftKey ? step15(prev, w) : p;
      if (!ui.draft) ui.draft = { pts: [q] }; else if (Math.hypot(q[0] - prev[0], q[1] - prev[1]) > 0.5) ui.draft.pts.push(q);
      draw(); return;
    }
    cv.setPointerCapture(e.pointerId);
    ui.drag = { kind: "shapeNew", start: p, cur: p, moved: false, shift: e.shiftKey, sx: e.clientX, sy: e.clientY }; draw();
    return;
  }
  if (ui.tool === "text") {
    const it = { id: nextId++, type: "text", x: gridSnap(w[0]), y: gridSnap(w[1]), text: ui.text.text || "Label", size: ui.text.size, color: ui.text.color };
    doc.items.push(it); selectIds([it.id]); ui.tool = "select"; commit(); $("textVal").focus(); $("textVal").select();
    return;
  }
  const h = e.target.closest("[data-h]"), gr = e.target.closest("[data-g]");
  let g = e.target.closest("[data-id]");
  // inside a shape with no fill: anything underneath it wins, unless that shape is already selected
  if (g && e.target.closest("[data-inner]") && !ui.set.includes(+g.dataset.id)) {
    const under = document.elementsFromPoint(e.clientX, e.clientY).filter(el => cv.contains(el) && !el.closest("[data-inner]")).map(el => el.closest("[data-id]")).find(x => x && x !== g);
    if (under) g = under;
  }
  cv.setPointerCapture(e.pointerId);
  if (gr && selected()) {
    const it = selected(), gp = symOf(it).grips[+gr.dataset.g];
    it.prm = it.prm || eqDefaults(it.product);
    ui.drag = { kind: "grip", id: it.id, gp, start: w, v0: it.prm[gp.k] !== undefined ? it.prm[gp.k] : EQ[it.product].defaults[gp.k], anchor: symXform(it)([0, 0]), moved: false };
    return;
  }
  if (h && selected() && selected().type === "shape") {
    ui.drag = { kind: "handle", id: ui.sel, hk: h.dataset.h, moved: false, o: JSON.stringify(selected()) }; return; }
  if (h && selected()) {
    const it = selected(), i = +h.dataset.h, nb = it.type === "pipe" ? it.pts[i === 0 ? 1 : i - 1] : null;   // Shift: level / plumb with this
    ui.drag = { kind: "handle", id: ui.sel, i, moved: false, orig0: nb ? JSON.stringify(nb) : null }; return; }
  if (g) {
    const id = +g.dataset.id, it = doc.items.find(i => i.id === id), ids = (e.altKey ? [it] : groupOf(it)).map(i => i.id);
    if (e.shiftKey) {                                     // add to the selection, or take back out
      const on = ids.every(i => ui.set.includes(i));
      selectIds(on ? ui.set.filter(i => !ids.includes(i)) : [...ui.set, ...ids]);
    } else if (!(ui.set.length > 1 && ui.set.includes(id))) selectIds(ids);
    const move = selItems();
    if (move.length) {
      const att = attachedPipes(move.filter(i => i.type === "sym").map(i => i.id)), hid = hiddenMates(move);
      ui.drag = { kind: "move", id: move.length === 1 ? move[0].id : null, ids: move.map(i => i.id), start: w,
        orig: Object.fromEntries([...move, ...hid].map(i => [i.id, JSON.stringify(i)])), moved: false, extra: hid.map(i => i.id),
        skip: new Set([...move.map(i => i.id), ...att]), free: move.length === 1 && !att.size && !hid.length && canInline(move[0]),
        // Ctrl / Cmd drag, or "Move without the pipes" ticked: the product goes, the pipes stay where they are (Mason, 2026-12-09)
        detach: !!(e.ctrlKey || e.metaKey || ui.pipesStay) };
    }
    refresh();
    return;
  }
  if (e.shiftKey) { ui.drag = { kind: "box", start: w, cur: null, base: [...ui.set], moved: false }; return; }
  selectIds([]); ui.drag = { kind: "pan", sx: e.clientX, sy: e.clientY, cx: ui.view.cx, cy: ui.view.cy, moved: false }; refresh();
});
cv.addEventListener("pointermove", e => {
  const w = toWorld(e), d = ui.drag;
  if (!d) {
    if (ui.draft) { const prev = ui.draft.pts[ui.draft.pts.length - 1];
      ui.cursor = ui.tool === "pipe" ? snapPoint(w, prev, null, false, ui.draft.pts.length === 1 ? ui.draft.dir : null, e.shiftKey, ui.draft.pts.slice(0, -1)).slice(0, 2) :
        ui.tool === "shape" ? (e.shiftKey ? step15(prev, w) : e.altKey ? [r2(w[0]), r2(w[1])] : [gridSnap(w[0]), gridSnap(w[1])]) :
        ui.tool === "dim" && ui.draft.pts.length === 1 ? dimSnap(w) : w; draw(); }
    return;
  }
  if (d.kind === "pan") { ui.view.cx = d.cx - (e.clientX - d.sx) / ui.view.s; ui.view.cy = d.cy - (e.clientY - d.sy) / ui.view.s; d.moved = true; draw(); return; }
  if (d.kind === "box") { d.cur = w; d.moved = true; draw(); return; }
  if (d.kind === "shapeNew") {                                // a wobble under 8 screen pixels is still a click (usual size)
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
    d.cur = e.altKey ? [r2(w[0]), r2(w[1])] : [gridSnap(w[0]), gridSnap(w[1])]; d.shift = e.shiftKey; d.moved = true; draw(); return; }
  if (d.kind === "grip") {                                  // stretch equipment along the handle's direction; the origin stays put
    const it = doc.items.find(i => i.id === d.id); if (!it) return;
    const a = it.rot * Math.PI / 180, fl = it.flip ? -1 : 1, u = d.gp.u, wu = [u[0] * fl * Math.cos(a) - u[1] * Math.sin(a), u[0] * fl * Math.sin(a) + u[1] * Math.cos(a)];
    const fd = EQ[it.product].fields.find(q => q.k === d.gp.k), st = lenStep();
    let v = d.v0 + ((w[0] - d.start[0]) * wu[0] + (w[1] - d.start[1]) * wu[1]) * d.gp.f;
    v = Math.max(fd.min, Math.min(fd.max, Math.round(v / st) * st));
    it.prm = Object.assign({}, it.prm, { [d.gp.k]: Math.round(v * 100) / 100 });
    const q = symXform(it)([0, 0]); it.x += d.anchor[0] - q[0]; it.y += d.anchor[1] - q[1];
    reconnect(); d.moved = true; draw(); panel(); return;
  }
  const lock = e.shiftKey && d.kind === "move" ? (Math.abs(w[0] - d.start[0]) >= Math.abs(w[1] - d.start[1]) ? "x" : "y") : null;
  const dxy = () => lock === "x" ? [w[0] - d.start[0], 0] : lock === "y" ? [0, w[1] - d.start[1]] : [w[0] - d.start[0], w[1] - d.start[1]];
  if (d.kind === "move" && d.ids.length > 1) {              // several items move together, on the grid or onto a connection
    const [dx, dy] = dxy(), items = d.ids.map(i => doc.items.find(q => q.id === i)).filter(Boolean);
    items.forEach(it => shiftItem(it, JSON.parse(d.orig[it.id]), dx, dy));
    const tol = 11 / ui.view.s, targets = snapTargets(d.skip), mine = [];
    for (const it of items) { if (it.type === "sym") mine.push(...portsOf(it)); if (it.type === "pipe") mine.push(it.pts[0], it.pts[it.pts.length - 1]); }
    let best = null, bd = tol;
    for (const p of mine) for (const t of targets) { const q = Math.hypot(t[0] - p[0], t[1] - p[1]); if (q < bd && !(lock === "x" && Math.abs(t[1] - p[1]) > 0.01) && !(lock === "y" && Math.abs(t[0] - p[0]) > 0.01)) { bd = q; best = [t[0] - p[0], t[1] - p[1]]; } }
    const sx = best ? dx + best[0] : lock === "y" ? 0 : gridSnap(dx), sy = best ? dy + best[1] : lock === "x" ? 0 : gridSnap(dy);
    items.forEach(it => shiftItem(it, JSON.parse(d.orig[it.id]), sx, sy));
    moveExtras(d); if (!d.detach) reconnect(); d.moved = true; draw(); return;
  }
  const it = doc.items.find(i => i.id === d.id); if (!it) return;
  d.moved = true;
  if (d.kind === "handle" && it.type === "shape") { shapeDragHandle(it, JSON.parse(d.o), d.hk, w, e.shiftKey, e.altKey, q => [gridSnap(q[0]), gridSnap(q[1])]); draw(); panel(); return; }
  if (d.kind === "handle") {
    if (it.type === "pipe") {                                // ends swing in 45° steps about the next point; turns stay square
      const n = it.pts.length, i = d.i;
      if (i === 0 || i === n - 1) it.pts[i] = snapPoint(w, it.pts[i === 0 ? 1 : n - 2], it.id, false, null, e.shiftKey).slice(0, 2);
      else { lastGuide = null; it.pts[i] = snapCorner(w, it.pts[i - 1], it.pts[i + 1], e.shiftKey); }
    }
    else if (it.type === "dim") {
      if (d.i < 2) it[d.i ? "b" : "a"] = dimSnap(w);
      else { const g = dimGeom(it); it.off = Math.round(((w[0] - it.a[0]) * g.n[0] + (w[1] - it.a[1]) * g.n[1]) * 100) / 100; }
    } else it[d.i ? "b" : "a"] = [Math.round(w[0]), Math.round(w[1])];
  } else {
    const o = JSON.parse(d.orig[it.id]), [dx, dy] = dxy();
    if (it.pts) { const sx = lock === "y" ? 0 : gridSnap(dx), sy = lock === "x" ? 0 : gridSnap(dy); it.pts = o.pts.map(p => [p[0] + sx, p[1] + sy]); }
    else if (it.type === "arrow") { it.a = [o.a[0] + dx, o.a[1] + dy]; it.b = [o.b[0] + dx, o.b[1] + dy]; }
    else if (it.type === "dim") { const sx = lock === "y" ? 0 : gridSnap(dx), sy = lock === "x" ? 0 : gridSnap(dy); it.a = [o.a[0] + sx, o.a[1] + sy]; it.b = [o.b[0] + sx, o.b[1] + sy]; }
    else {
      it.x = o.x + dx; it.y = o.y + dy;
      if (it.type === "sym") {
        it.rot = o.rot; it.flip = o.flip;                     // the angle it had, unless a connection turns it (snapSym)
        let hit = snapSym(it, d.skip);
        if (lock && ((lock === "x" && Math.abs(it.y - o.y) > 0.01) || (lock === "y" && Math.abs(it.x - o.x) > 0.01) || it.rot !== o.rot || it.flip !== o.flip)) {
          // Shift: stay on the line; snap along it only (connection in line, else the grid)
          it.x = o.x + dx; it.y = o.y + dy; it.rot = o.rot; it.flip = o.flip; hit = false;
          const p0 = portsOf(it)[0];
          if (lock === "x") it.x += gridSnap(p0[0]) - p0[0]; else it.y += gridSnap(p0[1]) - p0[1];
        }
        d.inline = d.free && !hit ? findInline(it, d.skip) : null;
      }
      else { if (lock !== "y") it.x = o.x + gridSnap(dx); if (lock !== "x") it.y = o.y + gridSnap(dy); if (!lock) { it.x = gridSnap(it.x); it.y = gridSnap(it.y); }
        if (o.tail) it.tail = [o.tail[0] + it.x - o.x, o.tail[1] + it.y - o.y]; }
    }
    if (d.kind === "move") moveExtras(d);
  }
  if (!(d.kind === "move" && d.detach)) reconnect();
  draw();
});
// hidden group members (see hiddenMates) follow the group by however far its first item moved
function moveExtras(d) {
  if (!d.extra || !d.extra.length) return;
  const ref = doc.items.find(i => i.id === d.ids[0]); if (!ref) return;
  const at = i => i.pts ? i.pts[0] : i.a ? i.a : [i.x, i.y], a = at(ref), o = at(JSON.parse(d.orig[ref.id]));
  for (const id of d.extra) { const it = doc.items.find(i => i.id === id); if (it) shiftItem(it, JSON.parse(d.orig[id]), a[0] - o[0], a[1] - o[1]); }
}
function endDrag() {
  const d = ui.drag; ui.drag = null;
  if (d && d.kind === "shapeNew") {
    const it = shapeNew(ui.shape.kind, shapeStyle(ui.shape.kind), d.start, d.moved ? d.cur : d.start, d.shift); it.id = nextId++;
    const fitted = !d.moved && (it.kind === "water" || it.kind === "wisps") && shapeIntoPipe(it, d.start);
    doc.items.push(it); selectIds([it.id]); ui.tool = "select"; commit();
    if (fitted) say(`Fitted inside the ${fitted} pipe. Drag the handles to change it.`, "ok");
    if (it.kind === "callout") { $("spText").focus(); $("spText").select(); }
    return;
  }
  if (d && d.kind === "box") {
    if (d.cur) {
      const x0 = Math.min(d.start[0], d.cur[0]), x1 = Math.max(d.start[0], d.cur[0]), y0 = Math.min(d.start[1], d.cur[1]), y1 = Math.max(d.start[1], d.cur[1]);
      const hit = doc.items.filter(valid).filter(i => { const b = bboxOf(i); return b[0] >= x0 && b[2] <= x1 && b[1] >= y0 && b[3] <= y1; });
      selectIds([...d.base, ...hit.flatMap(i => groupOf(i).map(q => q.id))]);
    }
    refresh(); return;
  }
  if (d && d.moved && d.kind === "move" && d.inline) {
    const it = doc.items.find(i => i.id === d.id);
    if (it && applyInline(it, d.inline)) { commit(); say("Cut into the pipe. Mirror (M) turns it round if the flow runs the other way.", "ok"); return; }
  }
  if (d && d.moved && (d.kind === "handle" || d.kind === "move")) {        // a pipe end dragged or moved onto another pipe end
    let n = 0;
    for (const id of d.kind === "handle" ? [d.id] : d.ids) { const it = doc.items.find(i => i.id === id); if (it && it.type === "pipe") n += joinPipes(it); }
    joinNote(n);
  }
  if (d && d.moved && d.kind === "move" && d.detach && snap)
    for (const id of d.ids) { const it = doc.items.find(i => i.id === id); if (it && it.type === "sym" && valid(it)) { snap.ports.set(id, portsOf(it)); snap.angles.set(id, portAnglesW(it)); } }
  if (d && d.moved && d.kind !== "pan") commit(); else draw();
}
cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);
cv.addEventListener("dblclick", e => {
  const g = e.target.closest("[data-id]"); if (ui.tool === "select" && g && selected() && selected().type === "text") { $("textVal").focus(); $("textVal").select(); }
  if (ui.tool === "select" && g && selected() && selected().type === "shape" && shapeHasText(selected().kind)) { $("spText").focus(); $("spText").select(); } });
cv.addEventListener("wheel", e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, toWorld(e)); }, { passive: false });
window.addEventListener("keydown", e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (e.key === "?" && !mod) { e.preventDefault(); keysDialog(); return; }
  if (k === "escape") { if (ui.draft) { ui.draft = null; ui.cursor = null; draw(); } else setTool("select"); }
  else if (k === "enter" && ui.tool === "pipe") finishPipe();
  else if (k === "enter" && ui.tool === "shape" && ui.draft) finishPoly();
  else if ((k === "delete" || k === "backspace") && ui.set.length) { e.preventDefault(); del(); }
  else if (mod && k === "g") { e.preventDefault(); if (e.shiftKey) ungroup(); else group(); }
  else if (mod && k === "a") { e.preventDefault(); setTool("select"); selectIds(doc.items.filter(valid).map(i => i.id)); refresh(); }
  else if (mod && (k === "c" || k === "x") && ui.set.length) { e.preventDefault(); copySel(k === "x"); }
  else if (mod && k === "v") { e.preventDefault(); paste(); }
  else if (ui.tool === "pipe" && ui.draft && !mod && /^[0-9.]$/.test(e.key)) { e.preventDefault(); const r = $("runLen"); r.focus(); r.value += e.key; }
  else if (mod && k === "z") { e.preventDefault(); step(e.shiftKey ? 1 : -1); }
  else if (mod && k === "y") { e.preventDefault(); step(1); }
  else if (mod && k === "d") { e.preventDefault(); dup(); }
  else if (k === "r" && !mod) rotate(e); else if (k === "m" && !mod) mirror();
  else if (k === "v" && !mod) setTool("select"); else if (k === "p" && !mod) setTool("pipe"); else if (k === "t" && !mod) setTool("text");
  else if ((k === "h" && !mod) || k === "home") goHome();
  else if (k === "d" && !mod) setTool("dim"); else if (k === "s" && !mod) setTool("shape");
});

// ---------------------------------------------------------------- export
function say(msg, cls) { const s = $("status"); s.textContent = msg; s.className = "status" + (cls ? " " + cls : ""); }
// Export resolution (Mason, 2026-11-20: exports were blurry zoomed in). It used to be 3200 px on the long side whatever
// the drawing size, so a 2.4 m run came out at ~1.3 px per mm and the 0.35 mm outlines went grey. Now the pixel density
// follows the drawing: up to 12 px per mm (about 300 dpi at 1:1), capped at 48 megapixels and 16000 px a side, which a
// browser canvas can still render and PowerPoint / Word take from the clipboard. If the canvas can't be made at that
// size, the PNG retries at half and then a quarter. The SVG says it is the same size, so viewers that turn an SVG into
// pixels at the size it says (Windows Photos, an email paste of an Office picture) get the same detail.
const EXP_PXMM = 12, EXP_AREA = 48e6, EXP_SIDE = 16000;
function exportScale(w, h) { return Math.min(EXP_PXMM, Math.sqrt(EXP_AREA / (w * h)), EXP_SIDE / Math.max(w, h)); }
function exportSvg(scale) {
  const b = docBox(8); if (!b) return null;
  const w = b[2] - b[0], h = b[3] - b[1], k = (scale || 1) * exportScale(w, h);
  gradN = 5000;
  const bg = $("whiteBg").checked ? `<rect x="${b[0]}" y="${b[1]}" width="${w}" height="${h}" fill="${bgCol()}"/>` : "";
  return { text: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b[0]} ${b[1]} ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}">${bg}${renderAll()}</svg>`,
    W: Math.round(w * k), H: Math.round(h * k), k };
}
function pngAt(scale) {
  return new Promise((resolve, reject) => {
    const f = exportSvg(scale); if (!f) return reject(new Error("empty"));
    const url = URL.createObjectURL(new Blob([f.text], { type: "image/svg+xml" })), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const c = document.createElement("canvas"); c.width = f.W; c.height = f.H;
        const g = c.getContext("2d"); if (!g) return reject(new Error("canvas"));
        g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, f.W, f.H);
        c.toBlob(bl => { c.width = c.height = 0; bl ? resolve(bl) : reject(new Error("render failed")); }, "image/png");
      } catch (e) { reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("render failed")); };
    img.src = url;
  });
}
async function pngBlob() {
  for (const sc of [1, 0.5, 0.25]) { try { return await pngAt(sc); } catch (e) { if (e.message === "empty") throw e; } }
  throw new Error("render failed");
}
async function save(name, getData) {
  if (!doc.items.length) { say("The drawing is empty.", "warn"); return; }
  try {
    const data = await getData(), blob = data instanceof Blob ? data : new Blob([data], { type: name.endsWith(".svg") ? "image/svg+xml" : "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    say(`Saved ${name} to your downloads folder`, "ok");
  } catch (e) { say("Couldn't save the file.", "warn"); }
}
$("pngBtn").addEventListener("click", () => { say("Rendering the PNG…"); save("steam-drawing.png", pngBlob); });
$("svgBtn").addEventListener("click", () => save("steam-drawing.svg", async () => exportSvg().text));
$("saveBtn").addEventListener("click", () => save("steam-drawing.json", async () => JSON.stringify(doc)));
$("copyBtn").addEventListener("click", async () => {
  if (!doc.items.length) { say("The drawing is empty.", "warn"); return; }
  try { if (!navigator.clipboard || !window.ClipboardItem) throw new Error("no clipboard");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob() })]); say("Copied. Paste it into PowerPoint or Word.", "ok"); }
  catch (e) { say("Copying images is blocked in this view. Use Download PNG.", "warn"); }
});
$("openBtn").addEventListener("click", () => $("openFile").click());
$("openFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (d && d.sdgProject) { importProject(d, f.name); return; } if (d && d.sdgAssemblies) { importAssemblies(d); return; } loadDoc(d); proj.cur = {}; projSave(); fit(); commit(); say(`Opened ${f.name}`, "ok"); } catch (err) { say("That file isn't a drawing saved from this page.", "warn"); } };
  r.readAsText(f); e.target.value = "";
});
let clearArmed = 0;
$("clearBtn").addEventListener("click", () => {
  if (Date.now() - clearArmed < 4000) { doc.items = []; selectIds([]); clearArmed = 0; $("clearBtn").textContent = "Clear"; commit(); say("Cleared. Undo brings it back."); }
  else { clearArmed = Date.now(); $("clearBtn").textContent = "Click again to clear"; setTimeout(() => { $("clearBtn").textContent = "Clear"; }, 4000); }
});

// ---------------------------------------------------------------- projects
// Drawings saved by name into projects, kept in this browser's storage. The open drawing saves itself as you work.
// Export writes a project to one .json file (a backup, or a way to move it to another computer); Open or Import reads it back.
const PKEY = "sdg-projects";
const proj = (() => { try { const p = JSON.parse(localStorage.getItem(PKEY)); if (p && Array.isArray(p.projects)) return Object.assign({ cur: {} }, p); } catch (e) {} return { v: 1, projects: [], cur: {} }; })();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const projOf = id => proj.projects.find(p => p.id === id);
function curDrawing() { const p = projOf(proj.cur.p), d = p && p.drawings.find(q => q.id === proj.cur.d); return d ? { p, d } : null; }
function projSave() {
  try { localStorage.setItem(PKEY, JSON.stringify(proj)); return true; }
  catch (e) { say("Browser storage is full. Export a project and delete it here to make room.", "warn"); return false; }
}
function projAutosave(j) {
  const c = curDrawing(); if (!c) return;
  c.d.doc = JSON.parse(j); c.d.updated = Date.now();
  clearTimeout(projAutosave.t); projAutosave.t = setTimeout(projSave, 300);
}
function projLabel() {
  const c = curDrawing(), el = $("curName");
  if (el) el.innerHTML = c ? `<b>${esc(c.p.name)}</b> › ${esc(c.d.name)}` : "Not saved to a project";
}
const when = t => new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
function freeName(list, base) { let n = base, k = 2; while (list.some(x => x.name === n)) n = `${base} (${k++})`; return n; }
function openDrawing(p, d) {
  loadDoc(d.doc || { items: [] }); proj.cur = { p: p.id, d: d.id }; projSave();
  hist = []; hi = -1; fit(); commit(); requestAnimationFrame(() => { fit(); draw(); });
  say(`Opened ${d.name}`, "ok");
}
function importProject(data, fname) {
  const name = freeName(proj.projects, data.name || fname.replace(/\.json$/i, "").replace(/\.sdgproj$/i, "") || "Imported project");
  const p = { id: uid(), name, drawings: (data.drawings || []).filter(d => d && d.doc && Array.isArray(d.doc.items))
    .map(d => ({ id: uid(), name: d.name || "Drawing", updated: d.updated || Date.now(), doc: d.doc })) };
  proj.projects.push(p); ui.projSel = p.id; projSave(); projDialog();
  say(`Imported project ${name} (${p.drawings.length} drawings).`, "ok");
}
function projDialog() {
  const dlg = $("projDlg");
  if (!projOf(ui.projSel)) ui.projSel = (projOf(proj.cur.p) || proj.projects[0] || {}).id;
  const P = projOf(ui.projSel), pl = $("projList"), dl = $("drwList");
  pl.innerHTML = proj.projects.length ? "" : `<li class="empty">No projects yet. Name one below.</li>`;
  proj.projects.forEach(p => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "item"; b.setAttribute("aria-pressed", p.id === ui.projSel);
    b.innerHTML = `<span>${esc(p.name)}</span><small>${p.drawings.length} drawing${p.drawings.length === 1 ? "" : "s"}</small>`;
    b.addEventListener("click", () => { ui.projSel = p.id; projDialog(); });
    li.appendChild(b); pl.appendChild(li);
  });
  $("drwHead").textContent = P ? `Drawings in ${P.name}` : "Drawings";
  $("drwPane").hidden = !P;
  dl.innerHTML = P && P.drawings.length ? "" : `<li class="empty">No drawings in this project yet.</li>`;
  if (P) [...P.drawings].sort((a, b) => b.updated - a.updated).forEach(d => {
    const li = document.createElement("li"), open = proj.cur.p === P.id && proj.cur.d === d.id;
    li.className = "drw" + (open ? " open" : "");
    li.innerHTML = `<div class="dn"><span></span><small>${open ? "Open now · " : ""}saved ${esc(when(d.updated))} · ${((d.doc && d.doc.items) || []).length} item${((d.doc && d.doc.items) || []).length === 1 ? "" : "s"}</small></div>` +
      `<button type="button" class="btn sm" data-a="open">Open</button><button type="button" class="btn sm" data-a="ren">Rename</button><button type="button" class="btn sm" data-a="del">Delete</button>`;
    li.querySelector(".dn span").textContent = d.name;
    li.querySelector('[data-a="open"]').addEventListener("click", () => { openDrawing(P, d); dlg.close(); });
    li.querySelector('[data-a="ren"]').addEventListener("click", () => { const n = prompt("Drawing name", d.name); if (n && n.trim()) { d.name = n.trim(); projSave(); projDialog(); projLabel(); } });
    li.querySelector('[data-a="del"]').addEventListener("click", () => {
      if (!confirm(`Delete the drawing "${d.name}"? This can't be undone.`)) return;
      P.drawings = P.drawings.filter(q => q !== d); if (open) proj.cur = {}; projSave(); projDialog(); projLabel(); });
    dl.appendChild(li);
  });
  $("drwName").placeholder = P ? freeName(P.drawings, `Drawing ${P.drawings.length + 1}`) : "Drawing name";
}
$("projBtn").addEventListener("click", () => { ui.projSel = proj.cur.p || ui.projSel; projDialog(); $("projDlg").showModal(); });
$("projClose").addEventListener("click", () => $("projDlg").close());
$("projNew").addEventListener("click", () => {
  const n = $("projName").value.trim() || freeName(proj.projects, "Project " + (proj.projects.length + 1));
  const p = { id: uid(), name: freeName(proj.projects, n), drawings: [] }; proj.projects.push(p); ui.projSel = p.id;
  $("projName").value = ""; projSave(); projDialog();
});
$("projName").addEventListener("keydown", e => { if (e.key === "Enter") $("projNew").click(); });
$("drwSave").addEventListener("click", () => {
  const P = projOf(ui.projSel); if (!P) return;
  const d = { id: uid(), name: freeName(P.drawings, $("drwName").value.trim() || $("drwName").placeholder), updated: Date.now(), doc: JSON.parse(JSON.stringify(doc)) };
  P.drawings.push(d); proj.cur = { p: P.id, d: d.id }; $("drwName").value = "";
  if (projSave()) say(`Saved as ${d.name} in ${P.name}. Changes now save to it as you work.`, "ok");
  projDialog(); projLabel();
});
$("drwName").addEventListener("keydown", e => { if (e.key === "Enter") $("drwSave").click(); });
$("drwNew").addEventListener("click", () => {
  const P = projOf(ui.projSel); if (!P) return;
  if (!curDrawing() && doc.items.length && !confirm("The drawing on screen isn't saved to a project. Start a new blank drawing anyway?")) return;
  const d = { id: uid(), name: freeName(P.drawings, $("drwName").value.trim() || $("drwName").placeholder), updated: Date.now(), doc: { v: 1, style: Object.assign({}, doc.style), items: [] } };
  P.drawings.push(d); $("drwName").value = ""; openDrawing(P, d); $("projDlg").close();
});
$("projRename").addEventListener("click", () => { const P = projOf(ui.projSel); if (!P) return; const n = prompt("Project name", P.name);
  if (n && n.trim()) { P.name = n.trim(); projSave(); projDialog(); projLabel(); } });
$("projDelete").addEventListener("click", () => {
  const P = projOf(ui.projSel); if (!P) return;
  if (!confirm(`Delete the project "${P.name}" and its ${P.drawings.length} drawings? Export it first if you want a copy. This can't be undone.`)) return;
  proj.projects = proj.projects.filter(q => q !== P); if (proj.cur.p === P.id) proj.cur = {}; ui.projSel = null; projSave(); projDialog(); projLabel();
});
$("projExport").addEventListener("click", () => {
  const P = projOf(ui.projSel); if (!P) return;
  const data = { sdgProject: 1, name: P.name, exported: new Date().toISOString(), drawings: P.drawings.map(d => ({ name: d.name, updated: d.updated, doc: d.doc })) };
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  a.download = `${P.name.replace(/[^\w .-]+/g, "_")}.sdgproj.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  say(`Exported ${P.name} to your downloads folder.`, "ok");
});
$("projImport").addEventListener("click", () => $("projFile").click());
$("projFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d && d.sdgProject) importProject(d, f.name);
      else if (d && Array.isArray(d.items)) {                 // a single drawing file goes into the selected project
        let P = projOf(ui.projSel);
        if (!P) { P = { id: uid(), name: freeName(proj.projects, "Imported"), drawings: [] }; proj.projects.push(P); ui.projSel = P.id; }
        P.drawings.push({ id: uid(), name: freeName(P.drawings, f.name.replace(/\.json$/i, "")), updated: Date.now(), doc: d });
        projSave(); projDialog(); say(`Added ${f.name} to ${P.name}.`, "ok");
      } else throw new Error("bad");
    } catch (err) { say("That file isn't a project or drawing saved from this page.", "warn"); }
  };
  r.readAsText(f); e.target.value = "";
});

// ---------------------------------------------------------------- copy, paste and saved assemblies
// Both keep items with positions measured from the middle of what was copied, so they can be put down anywhere.
// They live in this browser's storage, so they carry across drawings, projects and tabs (not across computers:
// export assemblies for that).
function packItems(items) {
  const B = items.map(bboxOf), c = [gridSnap((Math.min(...B.map(q => q[0])) + Math.max(...B.map(q => q[2]))) / 2), gridSnap((Math.min(...B.map(q => q[1])) + Math.max(...B.map(q => q[3]))) / 2)];
  return items.map(it => { const o = JSON.parse(JSON.stringify(it)), q = JSON.parse(JSON.stringify(it)); delete q.id; shiftItem(q, o, -c[0], -c[1]); return q; });
}
// put packed items down around (cx, cy); asGroup makes them one group, otherwise their own groups are kept (renumbered)
function placeItems(list, asGroup, at) {
  const c = at || [gridSnap(ui.view.cx), gridSnap(ui.view.cy)], gm = new Map(), g0 = nextGrp(), ids = [];
  const one = asGroup && list.length > 1 ? g0 : null;
  for (const src of list) {
    const it = JSON.parse(JSON.stringify(src)), o = JSON.parse(JSON.stringify(src)); it.id = nextId++;
    if (one) it.grp = one; else if (it.grp) { if (!gm.has(it.grp)) gm.set(it.grp, g0 + gm.size); it.grp = gm.get(it.grp); }
    shiftItem(it, o, c[0], c[1]);
    if (it.type === "pipe" && !PIPE[it.nps]) continue;
    if (it.type === "sym" && !valid(it)) continue;           // a product this copy of the page doesn't have
    doc.items.push(it); ids.push(it.id);
  }
  ui.tool = "select"; ui.draft = null; selectIds(ids); commit();
  return ids.length;
}
const CLIP = "sdg-clip"; let clipMem = null;
function readClip() { let d = null; try { d = JSON.parse(localStorage.getItem(CLIP)); } catch (e) {} d = d || clipMem; return d && Array.isArray(d.items) && d.items.length ? d : null; }
function copySel(cut) {
  const m = selItems().filter(valid); if (!m.length) return;
  const data = { v: 1, items: packItems(m) }; clipMem = data;
  try { localStorage.setItem(CLIP, JSON.stringify(data)); } catch (e) {}
  ui.pasteAt = null;
  if (cut) del();
  say(`${cut ? "Cut" : "Copied"} ${m.length} item${m.length === 1 ? "" : "s"}. Ctrl+V pastes into this drawing or any other.`, "ok");
  panel();
}
function paste() {
  const d = readClip(); if (!d) { say("Nothing copied yet. Select items and press Ctrl+C.", "warn"); return; }
  // paste in the middle of the view; pasting again without moving the view steps each copy down and right
  const c = [gridSnap(ui.view.cx), gridSnap(ui.view.cy)], pa = ui.pasteAt;
  const n = pa && pa.c[0] === c[0] && pa.c[1] === c[1] ? pa.n + 1 : 0; ui.pasteAt = { c, n };
  const k = placeItems(d.items, false, [c[0] + n * 20, c[1] + n * 20]);
  say(k < d.items.length ? `Pasted ${k} of ${d.items.length} items. The rest are products this page doesn't have.` : `Pasted ${k} item${k === 1 ? "" : "s"}.`, k < d.items.length ? "warn" : "ok");
}

const AKEY = "sdg-assemblies";
const asm = (() => { try { const a = JSON.parse(localStorage.getItem(AKEY)); if (a && Array.isArray(a.list)) return Object.assign({ rev: 0 }, a); } catch (e) {} return { v: 1, rev: 0, list: [] }; })();
function asmSave() {
  asm.rev++;
  try { localStorage.setItem(AKEY, JSON.stringify(asm)); return true; }
  catch (e) { say("Browser storage is full. Export your assemblies and delete some to make room.", "warn"); return false; }
}
function saveAssembly() {
  const m = selItems().filter(valid); if (!m.length) return;
  const name = freeName(asm.list, $("asmName").value.trim() || `Assembly ${asm.list.length + 1}`);
  asm.list.push({ id: uid(), name, created: Date.now(), items: packItems(m) });
  if (asmSave()) say(`Saved "${name}" to My assemblies (in the product list). Click it there to add it to any drawing.`, "ok");
  ui.pick.family = MYASM;
  $("asmName").value = ""; panel();
}
function asmThumb(items) {
  const its = items.map((o, j) => Object.assign({}, o, { id: -1 - j })).filter(valid); if (!its.length) return "";
  const B = its.map(bboxOf), b = [Math.min(...B.map(q => q[0])), Math.min(...B.map(q => q[1])), Math.max(...B.map(q => q[2])), Math.max(...B.map(q => q[3]))];
  const pad = Math.max(b[2] - b[0], b[3] - b[1]) * 0.04;
  const body = [...its.filter(i => i.type === "pipe"), ...its.filter(i => i.type !== "pipe")].map(itemSvg).join("");
  return `<svg viewBox="${b[0] - pad} ${b[1] - pad} ${b[2] - b[0] + 2 * pad} ${b[3] - b[1] + 2 * pad}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
}
let asmDrawn = -1;
function asmPanel() {
  if (asmDrawn === asm.rev) return; asmDrawn = asm.rev;
  const box = $("asmList"); box.innerHTML = "";
  $("asmEmpty").hidden = asm.list.length > 0; $("asmExport").disabled = !asm.list.length;
  gradN = 3000;
  asm.list.forEach(a => {
    const w = document.createElement("div"); w.className = "asm";
    w.innerHTML = `<button type="button" class="prod" title="Add to the drawing">${asmThumb(a.items)}<span></span></button>` +
      `<div class="asm-act"><button type="button" class="link" data-a="ren">Rename</button><button type="button" class="link" data-a="del">Delete</button></div>`;
    w.querySelector("span").textContent = a.name;
    w.querySelector(".prod").addEventListener("click", () => {
      const k = placeItems(a.items, true);
      say(k < a.items.length ? `Added ${a.name}, but ${a.items.length - k} item(s) are products this page doesn't have.` : `Added ${a.name}. Drag it into place; it snaps onto pipe and connections.`, k < a.items.length ? "warn" : "ok");
    });
    w.querySelector('[data-a="ren"]').addEventListener("click", () => { const n = prompt("Assembly name", a.name); if (n && n.trim()) { a.name = n.trim(); asmSave(); panel(); } });
    w.querySelector('[data-a="del"]').addEventListener("click", () => { if (confirm(`Delete the assembly "${a.name}"? Drawings that use it keep their copy.`)) { asm.list = asm.list.filter(x => x !== a); asmSave(); panel(); } });
    box.appendChild(w);
  });
}
function importAssemblies(data) {
  const list = (data.list || []).filter(a => a && Array.isArray(a.items) && a.items.length);
  list.forEach(a => asm.list.push({ id: uid(), name: freeName(asm.list, a.name || "Assembly"), created: a.created || Date.now(), items: a.items }));
  asmSave(); panel(); say(`Imported ${list.length} assembl${list.length === 1 ? "y" : "ies"}.`, "ok");
}
$("asmSave").addEventListener("click", saveAssembly);
$("asmName").addEventListener("keydown", e => { if (e.key === "Enter") saveAssembly(); });
$("asmExport").addEventListener("click", () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ sdgAssemblies: 1, exported: new Date().toISOString(), list: asm.list })], { type: "application/json" }));
  a.download = "my-assemblies.sdgasm.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  say("Exported your assemblies to your downloads folder.", "ok");
});
$("asmImport").addEventListener("click", () => $("asmFile").click());
$("asmFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d || !d.sdgAssemblies) throw new Error("bad"); importAssemblies(d); } catch (err) { say("That file isn't an assemblies file saved from this page.", "warn"); } };
  r.readAsText(f); e.target.value = "";
});
$("bCopy").addEventListener("click", () => copySel(false)); $("bPaste").addEventListener("click", paste);

// ---------------------------------------------------------------- bill of materials
// One line per product model, size and connection, with a count; pipe totals by size and schedule (rounded up to
// the next whole foot, or 0.1 m); equipment optional (it is usually the customer's). Numbered in that order.
function bomRows() {
  const sh = doc.sheet, fam = LIB.families, prods = new Map(), eqs = new Map(), pipes = new Map(), NPS = Object.keys(PIPE);
  for (const it of doc.items) {
    if (it.type === "pipe" && sh.pipe) {
      const k = `${it.nps}|${it.sch}|${it.mat || ""}`, L = it.pts.slice(1).reduce((n, p, j) => n + Math.hypot(p[0] - it.pts[j][0], p[1] - it.pts[j][1]), 0);
      const r = pipes.get(k) || { kind: "pipe", name: "Pipe", desc: `Schedule ${it.sch}`, size: it.nps, conn: "", mat: matName(it.mat), ti: "", len: 0, ord: [NPS.indexOf(it.nps), it.sch, matName(it.mat)] };
      r.len += L; pipes.set(k, r);
      for (const t of pipeTurns(it)) {                     // threaded elbows at the pipe's turns are parts too
        const nm = t.n === 45 ? "45° elbow, threaded" : "90° elbow, threaded";
        const ke = t.n === 45 ? `ELB45T|${it.nps}|-|${it.mat || ""}` : `ELBOW90T|${it.nps}|-|${it.mat || ""}`;   // same key as a placed 90° elbow, so they add up
        const re = prods.get(ke) || { kind: "prod", name: nm, desc: "Threaded, Class 3000 forged", size: it.nps, conn: "", mat: matName(it.mat), ti: "ASME B16.11",
          qty: 0, ids: [], ord: [fam.indexOf("Fittings"), nm, TSIZES.indexOf(it.nps), "-", matName(it.mat)] };
        re.qty++; prods.set(ke, re);
      }
      continue;
    }
    if (it.type !== "sym" || !valid(it)) continue;
    const q = LIB.products.find(p => p.id === it.product); if (!q || q.nobom) continue;
    if (q.eq) {
      if (!sh.equip) continue;
      const dims = Object.entries(symOf(it).dims || {}).slice(0, 2).map(([k, v]) => `${k} ${fmtLen(v, null, 1)}`).join(", ");
      const k = `${it.product}|${it.variant}|${dims}`, r = eqs.get(k) || { kind: "eq", name: q.name, desc: dims, size: "", conn: it.variant === "-" ? "" : it.variant, mat: "", ti: "", qty: 0, ids: [], ord: [q.name] };
      r.qty++; r.ids.push(it.id); eqs.set(k, r); continue;
    }
    const vd = q.vlv ? VLV[it.product].desc(it.variant, vlvOpts(it.product, it.o), it.size) : null;
    const k = `${it.product}|${it.size}|${it.variant}|${it.mat || ""}${vd ? "|" + vd : ""}`;
    const r = prods.get(k) || { kind: "prod", name: q.name, desc: vd || q.type, size: it.size === "-" ? "" : it.size, conn: it.variant === "-" ? "" : it.variant, mat: matName(it.mat), ti: q.vlv ? VLV[it.product].std(it.variant) : q.ti || "",
      qty: 0, ids: [], ord: [fam.indexOf(q.family), q.name, q.sizes.indexOf(it.size), String(it.variant), matName(it.mat)] };
    r.qty++; r.ids.push(it.id); prods.set(k, r);
  }
  const cmp = (a, b) => { for (let i = 0; i < a.ord.length; i++) { if (a.ord[i] < b.ord[i]) return -1; if (a.ord[i] > b.ord[i]) return 1; } return 0; };
  const pq = r => doc.style.units === "mm" ? `${(Math.ceil(r.len / 100) / 10).toFixed(1)} m` : fmtLen(Math.ceil(r.len / 304.8 - 1e-6) * 304.8, "ftin", 1);
  const rows = [...[...prods.values()].sort(cmp), ...[...pipes.values()].sort(cmp).map(r => Object.assign(r, { qty: pq(r) })), ...[...eqs.values()].sort(cmp)];
  rows.forEach((r, i) => { r.n = i + 1; });
  return rows;
}
const BOM_COLS = [["n", "Item"], ["qty", "Qty"], ["name", "Product"], ["desc", "Description"], ["size", "Size"], ["conn", "Connection"], ["mat", "Material"], ["ti", "TI sheet"]];
function bomDialog() {
  const rows = bomRows(), t = $("bomTable");
  $("bomPipe").checked = doc.sheet.pipe; $("bomEquip").checked = doc.sheet.equip;
  t.innerHTML = `<thead><tr>${BOM_COLS.map(c => `<th>${c[1]}</th>`).join("")}</tr></thead><tbody>` +
    (rows.length ? rows.map(r => `<tr>${BOM_COLS.map(c => `<td>${esc(r[c[0]])}</td>`).join("")}</tr>`).join("") :
      `<tr><td colspan="${BOM_COLS.length}" class="empty">No products on the drawing yet.</td></tr>`) + `</tbody>`;
  $("bomCopy").disabled = $("bomCsv").disabled = !rows.length;
  if (!$("bomDlg").open) $("bomDlg").showModal();
}
async function copyText(txt) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(txt); return true; } } catch (e) {}
  const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; $("bomDlg").appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); return ok;
}
$("bomBtn").addEventListener("click", bomDialog);
$("bomClose").addEventListener("click", () => $("bomDlg").close());
$("bomPipe").addEventListener("change", e => { doc.sheet.pipe = e.target.checked; commit(); bomDialog(); });
$("bomEquip").addEventListener("change", e => { doc.sheet.equip = e.target.checked; commit(); bomDialog(); });
$("bomCopy").addEventListener("click", async () => {
  const rows = bomRows(), txt = [BOM_COLS.map(c => c[1]), ...rows.map(r => BOM_COLS.map(c => String(r[c[0]]).replace(/\t|\n/g, " ")))].map(l => l.join("\t")).join("\n");
  say(await copyText(txt) ? "Copied the bill of materials. Paste it into Excel, Word or an email." : "Copying is blocked in this view. Use Download CSV.", "ok");
});
$("bomCsv").addEventListener("click", () => {
  const rows = bomRows(), q = v => /[",\n]/.test(v = String(v)) ? `"${v.replace(/"/g, '""')}"` : v;
  const csv = [BOM_COLS.map(c => c[1]), ...rows.map(r => BOM_COLS.map(c => r[c[0]]))].map(l => l.map(q).join(",")).join("\r\n");
  const base = (doc.sheet.f.dwg || doc.sheet.f.title || "steam-drawing").replace(/[^\w .-]+/g, "_").trim() || "steam-drawing";
  save(`${base} BOM.csv`, async () => new Blob(["\ufeff" + csv], { type: "text/csv" }));
});

// ---------------------------------------------------------------- title block, border, BOM table, item numbers
// Laid out from the drawing's own size: u is the text unit (mm). The block (BOM table over the title block) goes
// to the right of the drawing or under it, whichever gives a page closer to letter (landscape or portrait). Nothing here is
// selectable; it is all edited from the side panel and redrawn as the drawing changes.
const SHEET_SIZE = { S: 0.8, M: 1, L: 1.25 };
const BW = 32, BCOL = [2.4, 3.6, 6.2, 11.2, 3.6, 5.0];      // block width and BOM columns, in u
function tbRows(u) {
  const notes = doc.sheet.f.notes ? noteLines(doc.sheet.f.notes, 0.7 * u, (BW - 1) * u) : [];
  return { h1: 3.4 * u, h2: 2.3 * u, notes, h4: notes.length ? 1.3 * u + notes.length * 1.0 * u : 0 };
}
function noteLines(txt, fs, w) {
  const out = [];
  for (const para of String(txt).split(/\n/)) {
    let cur = "";
    for (const wd of para.split(/\s+/).filter(Boolean)) { const t = cur ? cur + " " + wd : wd; if (t.length * 0.53 * fs > w && cur) { out.push(cur); cur = wd; } else cur = t; }
    out.push(cur);
  }
  return out.slice(0, 8);
}
function sheetGeom() {
  const sh = doc.sheet; if (!sh || !(sh.frame || sh.bom || sh.nums)) return null;
  const base = rawBox(); if (!base) return null;
  const u = Math.max(4, Math.min(160, Math.max(base[2] - base[0], base[3] - base[1]) / 85)) * (SHEET_SIZE[sh.size] || 1);
  const rows = bomRows(), num = new Map(); rows.forEach(r => (r.ids || []).forEach(id => num.set(id, r.n)));
  const c = base.slice(), balloons = [];
  if (sh.nums) for (const it of doc.items) {
    if (!num.has(it.id)) continue;
    const b = bboxOf(it), r = 0.85 * u, cx = b[2] + 0.7 * u + r, cy = b[1] - 0.7 * u - r;
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;    // leader lands on the body, part way in from the corner
    balloons.push({ n: num.get(it.id), cx, cy, r, at: [b[2] + (mx - b[2]) * 0.55, b[1] + (my - b[1]) * 0.55] });
    c[0] = Math.min(c[0], cx - r); c[1] = Math.min(c[1], cy - r); c[2] = Math.max(c[2], cx + r); c[3] = Math.max(c[3], cy + r);
  }
  const g = { u, rows, balloons, content: c, frame: null };
  if (!sh.frame && !sh.bom) return g;
  const t = tbRows(u), bw = BW * u, bomH = sh.bom ? 1.9 * u + 1.5 * u + 1.55 * u * Math.max(1, rows.length) : 0;
  const tbH = sh.frame ? t.h1 + 2 * t.h2 + t.h4 : 0, bh = bomH + tbH, m = 2.4 * u, gap = 2.5 * u;
  const right = (() => { const x = c[2] + gap, y1 = Math.max(c[3], c[1] + bh); return { x, y: y1 - bh, f: [c[0] - m, Math.min(c[1], y1 - bh) - m, x + bw + m, y1 + m] }; })();
  const below = (() => { const x = c[2] - bw, y = c[3] + gap; return { x, y, f: [Math.min(c[0], x) - m, c[1] - m, c[2] + m, y + bh + m] }; })();
  const page = c[2] - c[0] >= c[3] - c[1] ? 11 / 8.5 : 8.5 / 11;   // landscape letter for wide drawings, portrait for tall
  const fit = o => Math.abs(Math.log(((o.f[2] - o.f[0]) / (o.f[3] - o.f[1])) / page));
  const pick = fit(right) <= fit(below) ? right : below;
  return Object.assign(g, { frame: pick.f, bx: pick.x, by: pick.y, bw, bomH, tbH, t });
}
function renderSheet() {
  const g = sheetGeom(); if (!g) return "";
  const sh = doc.sheet, u = g.u, ink = "#13233b", mute = "#5b6b7f", lw = 0.07 * u, LW = 0.16 * u, f = v => +v.toFixed(2);
  const T = (x, y, txt, fs, o = {}) => {                    // text, shrunk (then cut short) to fit a width
    txt = String(txt || ""); if (!txt) return "";
    const cw = o.bold ? 0.6 : 0.54; let s = fs;
    if (o.w) { if (txt.length * cw * s > o.w) s = Math.max(fs * 0.72, o.w / (txt.length * cw)); while (txt.length > 2 && txt.length * cw * s > o.w) txt = txt.slice(0, -2) + "…"; }
    return `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${o.fill || ink}"${o.bold ? ' font-weight="700"' : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${esc(txt)}</text>`;
  };
  const L = (x1, y1, x2, y2, w) => `<path d="M${f(x1)},${f(y1)}L${f(x2)},${f(y2)}" stroke="${ink}" stroke-width="${f(w || lw)}"/>`;
  const box = (x, y, w, h, wd) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#ffffff" stroke="${ink}" stroke-width="${f(wd || LW)}"/>`;
  let o = `<g pointer-events="none" font-family="Arial, Helvetica, sans-serif">`;
  for (const b of g.balloons) {
    const dx = b.at[0] - b.cx, dy = b.at[1] - b.cy, d = Math.hypot(dx, dy) || 1;
    o += L(b.cx + dx / d * b.r, b.cy + dy / d * b.r, b.at[0], b.at[1]) + `<circle cx="${f(b.at[0])}" cy="${f(b.at[1])}" r="${f(0.16 * u)}" fill="${ink}"/><circle cx="${f(b.cx)}" cy="${f(b.cy)}" r="${f(b.r)}" fill="#ffffff" stroke="${ink}" stroke-width="${f(lw * 1.4)}"/>` +
      T(b.cx, b.cy + 0.33 * u, b.n, 0.95 * u, { bold: true, anchor: "middle" });
  }
  if (g.frame && sh.frame) { const F = g.frame; o += `<rect x="${f(F[0])}" y="${f(F[1])}" width="${f(F[2] - F[0])}" height="${f(F[3] - F[1])}" fill="none" stroke="${ink}" stroke-width="${f(LW)}"/>`; }
  if (g.frame && sh.bom) {                                    // bill of materials table
    let x = g.bx, y = g.by; const w = g.bw, rows = g.rows, xs = [x]; BCOL.forEach(cw => xs.push(xs[xs.length - 1] + cw * u));
    o += box(x, y, w, g.bomH) + T(x + 0.5 * u, y + 1.3 * u, "BILL OF MATERIALS", 0.8 * u, { bold: true });
    y += 1.9 * u; o += L(x, y, x + w, y, LW);
    ["ITEM", "QTY", "PRODUCT", "DESCRIPTION", "SIZE", "CONNECTION"].forEach((h, i) => { o += T(xs[i] + 0.35 * u, y + 1.0 * u, h, 0.5 * u, { bold: true, fill: mute, w: BCOL[i] * u - 0.6 * u }); });
    y += 1.5 * u; o += L(x, y, x + w, y);
    if (!rows.length) o += T(x + 0.5 * u, y + 1.05 * u, "No products on the drawing yet", 0.7 * u, { fill: mute });
    rows.forEach((r, j) => {
      const yy = y + 1.55 * u * j, vals = [r.n, r.qty, r.name, r.mat ? `${r.desc}, ${r.mat}` : r.desc, r.size, r.conn];
      if (j) o += L(x, yy, x + w, yy);
      vals.forEach((v, i) => { o += T(xs[i] + 0.35 * u, yy + 1.05 * u, v, 0.72 * u, { w: BCOL[i] * u - 0.6 * u, bold: i === 0 }); });
    });
    for (let i = 1; i < xs.length - 1; i++) o += L(xs[i], g.by + 1.9 * u, xs[i], g.by + g.bomH);
  }
  if (g.frame && sh.frame) {                                  // title block
    const x = g.bx, w = g.bw, t = g.t, F = sh.f; let y = g.by + g.bomH;
    o += box(x, y, w, g.tbH);
    const cell = (cx, cy, cw, ch, label, val, big) => T(cx + 0.35 * u, cy + 0.8 * u, label, 0.46 * u, { fill: mute, bold: true, w: cw - 0.7 * u }) +
      T(cx + 0.35 * u, cy + ch - (big ? 0.7 : 0.55) * u, val, (big ? 1.2 : 0.85) * u, { bold: big, w: cw - 0.7 * u });
    const lw0 = sh.logo && LOGO ? 11 * u : 0;
    if (lw0) { const k = Math.min((lw0 - 1.4 * u) / LOGO.w, (t.h1 - 1.2 * u) / LOGO.h), lx = x + (lw0 - LOGO.w * k) / 2, ly = y + (t.h1 - LOGO.h * k) / 2;
      o += `<path d="${LOGO.d}" fill="${LOGO.color}" transform="translate(${f(lx)} ${f(ly)}) scale(${k.toFixed(5)})"/>` + L(x + lw0, y, x + lw0, y + t.h1); }
    o += cell(x + lw0, y, w - lw0, t.h1, "DRAWING TITLE", F.title, true);
    y += t.h1; o += L(x, y, x + w, y);
    o += cell(x, y, w / 2, t.h2, "CUSTOMER", F.customer) + L(x + w / 2, y, x + w / 2, y + t.h2) + cell(x + w / 2, y, w / 2, t.h2, "SITE / UNIT", F.site);
    y += t.h2; o += L(x, y, x + w, y);
    let cx = x; [[11, "DRAWING NO.", F.dwg], [4, "REV", F.rev], [9, "DRAWN BY", F.by], [8, "DATE", F.date]].forEach(([cw, lab, v], i) => {
      if (i) o += L(cx, y, cx, y + t.h2); o += cell(cx, y, cw * u, t.h2, lab, v); cx += cw * u; });
    y += t.h2;
    if (t.notes.length) { o += L(x, y, x + w, y) + T(x + 0.35 * u, y + 0.8 * u, "NOTES", 0.46 * u, { fill: mute, bold: true });
      t.notes.forEach((ln, i) => { o += T(x + 0.35 * u, y + 1.75 * u + i * 1.0 * u, ln, 0.7 * u); }); }
  }
  return o + `</g>`;
}

// side panel wiring for the title block (values are filled in by panel())
const todayStr = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
[["shFrame", "frame"], ["shBom", "bom"], ["shNums", "nums"], ["shLogo", "logo"], ["shPipe", "pipe"], ["shEquip", "equip"]].forEach(([id, k]) =>
  $(id).addEventListener("change", e => {
    const sh = doc.sheet; sh[k] = e.target.checked;
    if (k === "frame" && sh.frame) { if (!sh.f.date) sh.f.date = todayStr(); if (!sh.f.by) { try { sh.f.by = localStorage.getItem("sdg-by") || ""; } catch (err) {} } }
    commit(); if (k === "frame" || k === "bom" || k === "nums") { fit(); draw(); }
  }));
for (const k of Object.keys(SHEET0().f)) $("sh_" + k).addEventListener("input", e => {
  doc.sheet.f[k] = e.target.value; draw();
  if (k === "by") { try { localStorage.setItem("sdg-by", e.target.value); } catch (err) {} }
  clearTimeout(panel.sh); panel.sh = setTimeout(commit, 600);
});

// ---------------------------------------------------------------- shortcuts sheet (? key)
// Keep this list in step with the keydown handler above.
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const KEYS = [
  ["Tools", [["H", "Home: back to the start, Add a product, whole drawing in view"], ["V", "Select"], ["P", "Pipe"], ["T", "Text"], ["D", "Dimension"], ["S", "Shapes and steam effects"], ["Esc", "Cancel what you're drawing, or back to Select"]]],
  ["Editing", [["R", "Rotate"], ["M", "Mirror"], ["Delete|Backspace", "Delete"],
    ["Ctrl+D", "Duplicate"], ["Ctrl+A", "Select everything"], ["Ctrl+G", "Group"], ["Ctrl+Shift+G", "Ungroup"]]],
  ["Copy and undo", [["Ctrl+C", "Copy, works across drawings"], ["Ctrl+X", "Cut"], ["Ctrl+V", "Paste"],
    ["Ctrl+Z", "Undo"], ["Ctrl+Y|Ctrl+Shift+Z", "Redo"]]],
  ["Drawing a pipe", [["0-9", "Type a run length, then Enter to place it"], ["Enter", "Finish the pipe"], ["Guide line", "Dashed orange line: the run lines up with that pipe end or connection. Click there to turn"], ["Shift", "Hold to keep the run horizontal or vertical"],
    ["Double-click", "Finish the pipe"]]],
  ["Shapes", [["Drag", "Draw the shape. A click gives the usual size"], ["Shift", "Keep it square; lines and turning go in 15° steps; corner handles keep the proportions"],
    ["Alt", "Hold to place off the 5 mm grid"], ["Double-click", "Finish a polyline, or edit a shape's text"]]],
  ["Mouse", [["Shift+Click", "Add to or take out of the selection"], ["Shift+Drag", "Box-select on empty sheet; on an item, move it straight across or straight up and down"], ["Alt+Click", "Pick one item inside a group"],
    ["Drag", "Drop a trap, strainer or valve onto a pipe to cut it in"], ["Scroll", "Zoom"], ["?", "This list"]]],
];
function keysDialog() {
  const kb = combo => combo.split("+").map(k => `<kbd>${esc(MAC ? k.replace("Ctrl", "⌘").replace("Alt", "⌥").replace("Shift", "⇧") : k)}</kbd>`).join("+").replace(/^/, '<span class="combo">') + "</span>";
  $("keysBody").innerHTML = KEYS.map(([h, rows]) => `<section><h3>${esc(h)}</h3><dl>` +
    rows.map(([k, d]) => `<dt>${k.split("|").map(kb).join(" or ")}</dt><dd>${esc(d)}</dd>`).join("") + `</dl></section>`).join("");
  $("keysDlg").showModal();
}
$("bKeys").addEventListener("click", keysDialog);
$("keysClose").addEventListener("click", () => $("keysDlg").close());

// ---------------------------------------------------------------- wiring
[["tPipe", "pipe"], ["tText", "text"], ["tArrow", "arrow"], ["tDim", "dim"], ["tShape", "shape"]].forEach(([id, t]) => $(id).addEventListener("click", () => setTool(t)));
// Fittings sit in the toolbar beside Pipe (Mason, 2026-11-18): the button opens the fittings picker; Select goes back to the products
function pickFamily(v) {
  if (document.querySelector(".cols").classList.contains("noside")) setSide(true);   // the picker is in the panel
  const grey = f => f === "Fittings" || f === "Equipment";             // fittings and equipment start out pipe grey
  if (grey(v) && !grey(ui.pick.family)) { ui.pick.prevColor = ui.pick.color; ui.pick.prevMat = ui.pick.mat; ui.pick.color = ui.pipe.color; ui.pick.mat = ui.pipe.mat || ""; }
  if (!grey(v) && grey(ui.pick.family) && ui.pick.prevColor) { ui.pick.color = ui.pick.prevColor; ui.pick.mat = ui.pick.prevMat || ""; }
  ui.pick.family = v;
}
// Home (Mason, 2026-11-30: "sometimes it does not go back to the main screen correctly"): one press back to the start
// state whatever mode the app was left in -- dialogs closed, any pipe / shape / drag in progress dropped, Select
// tool, nothing selected, side panel showing Add a product (first family, Steam traps) scrolled to the top, and the
// whole drawing in view. The drawing itself is not touched.
function goHome() {
  document.querySelectorAll("dialog[open]").forEach(d => d.close());
  if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
  ui.drag = null; ui.draft = null; ui.cursor = null; lastGuide = null;
  ui.tool = "select"; selectIds([]);
  if (ui.pick.family !== LIB.families[0]) pickFamily(LIB.families[0]);
  ui.pick.prevFamily = null;
  if (document.querySelector(".cols").classList.contains("noside")) setSide(true);
  $("side").scrollTop = 0; window.scrollTo(0, 0);
  fit(); refresh(); say("Home: Select tool, Add a product, whole drawing in view.", "ok");
}
$("bHome").addEventListener("click", goHome);
$("tFit").addEventListener("click", () => { if (ui.pick.family !== "Fittings") { ui.pick.prevFamily = ui.pick.family; pickFamily("Fittings"); } setTool("select"); });
$("tSelect").addEventListener("click", () => { if (ui.pick.family === "Fittings") pickFamily(ui.pick.prevFamily && ui.pick.prevFamily !== "Fittings" ? ui.pick.prevFamily : LIB.families[0]); setTool("select"); });
$("addBtn").addEventListener("click", addProduct);
$("bGroup").addEventListener("click", () => { if ($("bGroup").textContent === "Ungroup") ungroup(); else group(); });
$("runLen").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); const t = e.target.value.trim(); if (!t) { finishPipe(); e.target.blur(); return; }
    const L = parseLen(t); if (L) { typedRun(L); e.target.value = ""; } else say(`"${t}" isn't a length I can read. Try 24, 2'-6" or 600mm.`, "warn"); }
  else if (e.key === "Escape") { e.target.value = ""; e.target.blur(); }
});
$("bRot").addEventListener("click", e => rotate(e)); $("bFlip").addEventListener("click", mirror); $("bDup").addEventListener("click", dup); $("bDel").addEventListener("click", del);
$("bUndo").addEventListener("click", () => step(-1)); $("bRedo").addEventListener("click", () => step(1));
$("bIn").addEventListener("click", () => zoom(1.25)); $("bOut").addEventListener("click", () => zoom(0.8)); $("bFit").addEventListener("click", () => { fit(); draw(); });
$("shade").addEventListener("change", e => { doc.style.shade = e.target.checked; commit(); });
// Background (Mason, 2026-11-20): any colour, saved with the drawing in doc.style.bg. The tick box decides whether the
// export gets it (off = see-through); the board shows it while ticked. Picking a colour ticks the box.
$("bgColor").addEventListener("input", e => { doc.style.bg = e.target.value; $("whiteBg").checked = true; draw(); });
$("bgColor").addEventListener("change", e => { doc.style.bg = e.target.value; $("whiteBg").checked = true; commit(); });
$("whiteBg").addEventListener("change", draw);
$("blackLines").addEventListener("change", e => { doc.style.blackLines = e.target.checked; commit(); });
window.addEventListener("resize", draw);
// TI dimensions shown on the selected product(s): on / off, remembered in this browser
try { ui.tiDims = localStorage.getItem("sdg-tidims") === "1"; } catch (e) {}
$("tiDims").addEventListener("change", e => { ui.tiDims = e.target.checked; try { localStorage.setItem("sdg-tidims", ui.tiDims ? "1" : "0"); } catch (err) {} refresh(); });
$("tiDimsAdd").addEventListener("click", () => {
  const add = tiDimItems(selItems(), true).map(d => ({ id: nextId++, type: "dim", a: d.a, b: d.b, mode: d.mode, off: d.off, color: ui.dim.color, size: d.size, tag: d.tag }));
  if (!add.length) { say("No TI dimensions could be located on the selection.", "warn"); return; }
  doc.items.push(...add); commit(); say(`Added ${add.length} dimension line${add.length > 1 ? "s" : ""}. They are ordinary dimensions: drag to adjust, they export with the drawing.`, "ok");
});
// side panel on / off (more room for the board on a small screen); remembered in this browser
function setSide(show) {
  document.querySelector(".cols").classList.toggle("noside", !show);
  $("bSide").textContent = show ? "Hide panel" : "Show panel"; $("bSide").setAttribute("aria-pressed", String(!show));
  try { localStorage.setItem("sdg-side", show ? "1" : "0"); } catch (e) {}
  draw();
}
$("bSide").addEventListener("click", () => setSide(document.querySelector(".cols").classList.contains("noside")));
try { if (localStorage.getItem("sdg-side") === "0") setSide(false); } catch (e) {}

function exampleDoc() {
  // a small drip-leg style run so the sheet does not open empty
  const mk = (product, size, variant, inlet) => {
    const it = { id: nextId++, type: "sym", product, size, variant, color: "#3f86dc", arrow: true, rot: 0, flip: false, x: 0, y: 0 };
    const p = portsOf(it)[0]; it.x += inlet[0] - p[0]; it.y += inlet[1] - p[1]; return it;
  };
  const pipe = (pts) => ({ id: nextId++, type: "pipe", pts, nps: '3/4"', sch: 80, color: "#8d99a8", label: false, cut: false });
  const st = mk("FIG16HP", '3/4"', "screwed", [0, 0]), so = portsOf(st)[1];
  const tr = mk("TD52", '3/4"', "NPT", [so[0] + 110, 0]), to = portsOf(tr)[1];
  const first = pipe([[-230, -150], [-230, 0], [0, 0]]); first.label = true;
  doc.items = [first, pipe([so, [so[0] + 110, 0]]), pipe([to, [to[0] + 160, 0]]), st, tr,
    { id: nextId++, type: "text", x: -230, y: 130, text: "Example layout. Press Clear to start your own.", size: 12, color: "#5b6878" }];
}
let restored = false;
try { const j = localStorage.getItem("sdg-doc"); if (j) { loadDoc(JSON.parse(j)); restored = doc.items.length > 0; } } catch (e) {}
if (!restored) exampleDoc();
fit(); commit();
requestAnimationFrame(() => { fit(); draw(); });
$("ver").textContent = `Version ${BUILD}. ${LIB.products.filter(p => !p.fit).length} products loaded.` + (SDG.failed && SDG.failed.length ? ` ${SDG.failed.length} pack(s) failed to load.` : "");
