"""ASME B16.5 flanges, and fitting a traced product's flanges to them (Mason, 2026-11-30).

Every product whose connection names an ASME / ANSI class 150, 300 or 600 (125 and 250 are read as 150 and 300:
B16.1 cast iron flanges share those diameters and drillings) gets its end flanges made to B16.5 after tracing:
    * thickness: raised face height plus flange thickness tf (150 / 300: 1.6 mm face, 600: 6.4 mm face);
    * outside diameter, where the traced one is more than 2.5 mm out;
    * face to face does not change: the extra or missing length comes out of the neck behind the flange, or out of
      the whole body if there is no plain neck to take it.
The flange is found from the silhouette (fill), measuring its height across the pipe going in from each end port.
A raised face is kept if the tracing has one (it is made B16.5 height); if not, the face is part of the flange.
The B16.5 row is also added to the product's dimensions: flange OD, thickness and the bolting.

Table: ASME B16.5-2020, weld neck / raised face. mm. OD, tf (without the raised face), raised face diameter,
bolt circle, number of bolts, bolt diameter (in). Checked 2026-11-30 against Texas Flange (Class 300) and
Project Materials (Class 150, Class 600) tables.
"""
import re

B165 = {
    150: {'1/2"': (88.9, 9.6, 34.9, 60.3, 4, .5), '3/4"': (98.6, 11.2, 42.9, 69.9, 4, .5), '1"': (108.0, 12.7, 50.8, 79.4, 4, .5),
          '1-1/4"': (117.3, 14.3, 63.5, 88.9, 4, .5), '1-1/2"': (127.0, 15.9, 73.0, 98.4, 4, .5), '2"': (152.4, 17.5, 92.1, 120.7, 4, .625),
          '2-1/2"': (177.8, 20.7, 104.8, 139.7, 4, .625), '3"': (190.5, 22.3, 127.0, 152.4, 4, .625), '4"': (228.6, 22.3, 157.2, 190.5, 8, .625),
          '5"': (254.0, 22.3, 185.7, 215.9, 8, .75), '6"': (279.4, 23.9, 215.9, 241.3, 8, .75), '8"': (342.9, 27.0, 269.9, 298.5, 8, .75),
          '10"': (406.4, 28.6, 323.8, 362.0, 12, .875), '12"': (482.6, 30.2, 381.0, 431.8, 12, .875)},
    300: {'1/2"': (95.3, 12.7, 34.9, 66.7, 4, .5), '3/4"': (117.5, 14.3, 42.9, 82.6, 4, .625), '1"': (123.8, 15.9, 50.8, 88.9, 4, .625),
          '1-1/4"': (133.4, 17.5, 63.5, 98.4, 4, .625), '1-1/2"': (155.6, 19.1, 73.0, 114.3, 4, .75), '2"': (165.1, 20.7, 92.1, 127.0, 8, .625),
          '2-1/2"': (190.5, 23.9, 104.8, 149.2, 8, .75), '3"': (209.6, 27.0, 127.0, 168.3, 8, .75), '4"': (254.0, 30.2, 157.2, 200.0, 8, .75),
          '5"': (279.4, 33.4, 185.7, 235.0, 8, .75), '6"': (317.5, 35.0, 215.9, 269.9, 12, .75), '8"': (381.0, 39.7, 269.9, 330.2, 12, .875),
          '10"': (444.5, 46.1, 323.8, 387.4, 16, 1.0), '12"': (520.7, 49.3, 381.0, 450.8, 16, 1.125)},
    600: {'1/2"': (95.3, 14.3, 34.9, 66.7, 4, .5), '3/4"': (117.5, 15.9, 42.9, 82.6, 4, .625), '1"': (123.8, 17.5, 50.8, 88.9, 4, .625),
          '1-1/4"': (133.4, 20.7, 63.5, 98.4, 4, .625), '1-1/2"': (155.6, 22.3, 73.0, 114.3, 4, .75), '2"': (165.1, 25.4, 92.1, 127.0, 8, .625),
          '2-1/2"': (190.5, 28.6, 104.8, 149.2, 8, .75), '3"': (209.6, 31.8, 127.0, 168.3, 8, .75), '4"': (273.1, 38.1, 157.2, 215.9, 8, .875),
          '5"': (330.2, 44.5, 185.7, 266.7, 8, 1.0), '6"': (355.6, 47.7, 215.9, 292.1, 12, 1.0), '8"': (419.1, 55.6, 269.9, 349.3, 12, 1.125),
          '10"': (508.0, 63.5, 323.8, 431.8, 16, 1.25), '12"': (558.8, 66.7, 381.0, 489.0, 20, 1.25)},
}
RF_H = {150: 1.6, 300: 1.6, 600: 6.4}
# products whose "flanged" connection doesn't name the class (from their TI / notes)
UNNAMED = {("FT450", "flanged"): 300}
# skip: ports are not at the flange faces, or the flanges are not end flanges on the pipe
SKIP = {"PTF4", "PC90", "DCV10", "SDCV44"}


def flange_class(model, variant):
    if model in SKIP:
        return None
    if (model, variant) in UNNAMED:
        return UNNAMED[(model, variant)]
    m = re.search(r'(?:ASME|ANSI|Class)\s*(\d+)', variant or "")
    if not m or "/" in variant or "clamp" in variant.lower():
        return None
    return {125: 150, 150: 150, 250: 300, 300: 300, 600: 600}.get(int(m.group(1)))


def _frac(v):
    """inches to the nearest 1/16 as 2-3/8\" """
    n = round(v * 16)
    w, r = divmod(n, 16)
    if not r:
        return f'{w}"'
    from math import gcd
    g = gcd(r, 16)
    return (f"{w}-" if w else "") + f'{r // g}/{16 // g}"'


def dims_for(cls, size):
    od, tf, rf, bc, n, bd = B165[cls][size]
    return {f"Flange OD (B16.5 Class {cls})": od, "Flange thickness incl. raised face": round(tf + RF_H[cls], 1),
            "Bolting": f"{n} x {_frac(bd)} studs on a {_frac(bc / 25.4)} bolt circle"}


# ------------------------------------------------------------------ measuring the traced flange
def _profile(polys, x0, sgn, smax, step=0.2):
    """height of the silhouette across the pipe centreline at x0 + sgn*s, for s = step .. smax"""
    from shapely.geometry import Polygon, LineString
    from shapely.ops import unary_union
    g = unary_union([p for p in (Polygon(q).buffer(0) for q in polys if len(q) >= 3) if not p.is_empty])
    out = []
    s = step
    while s <= smax:
        x = x0 + sgn * s
        seg = g.intersection(LineString([(x, -5000), (x, 5000)]))
        h = 0
        if not seg.is_empty:
            iv = sorted((min(c[1] for c in p.coords), max(c[1] for c in p.coords)) for p in getattr(seg, "geoms", [seg]) if p.length > 0)
            m = []
            for a, b in iv:
                if m and a <= m[-1][1] + 0.6:
                    m[-1] = (m[-1][0], max(b, m[-1][1]))
                else:
                    m.append((a, b))
            for a, b in m:
                if a <= 0.5 and b >= -0.5:
                    h = b - a
        out.append((s, h))
        s += step
    return out


def _measure(prof, od, T):
    """face (raised face depth), flange back, outside diameter, neck end, neck height -- all as s from the port.
    T: the B16.5 thickness with raised face, used only to know where to look for the back of the flange."""
    band = lambda h: 0.8 * od <= h <= 1.15 * od + 3
    start = next((s for s, h in prof if s <= od * 0.6 and band(h)), None)
    if start is None:
        return None
    H = dict(prof)
    ss = [s for s, _ in prof]
    # back of the flange: the first place past 0.4 T where the height leaves the flange top height (5%, at least 3 mm)
    # for good -- to the neck or the body. A slow slope across the flange top (some tracings) stays within that.
    ref = next((h for s, h in prof if s >= start + 0.4 * T), None)
    back = None
    for i in range(len(ss) - 3):
        s0 = ss[i]
        if s0 < start + 0.4 * T or s0 > start + 2 * T:
            continue
        tol = max(3, 0.05 * ref)
        if all(abs(H[ss[j]] - ref) > tol for j in range(i, i + 3)):
            back = s0
            break
        ref = ref if abs(H[s0] - ref) > 1 else H[s0]       # follow a slope
    if back is None:
        return None
    top = [h for s, h in prof if start <= s < back - 0.3]
    mx = max(top)
    f0 = next(s for s, h in prof if s >= start and h >= 0.97 * mx)
    f0 = start if f0 - start < 0.5 else f0               # a raised face shows as a lower start, not a slope
    rf = start - 0.1 if start > 0.5 else 0.0
    # plain neck behind the flange: until the height grows past 1.25x the smallest height just behind the flange
    after = [(s, h) for s, h in prof if s > back + 0.3]
    neck_end, neck_h = back, None
    if after:
        hmin = min(h for s, h in after[:max(1, int(len(after) * 0.25))])
        neck_h = hmin
        for s, h in after:
            if h > max(hmin * 1.25, hmin + 3):
                break
            neck_end = s
    return dict(rf=rf, back=back, od=mx, odmin=min(top), neck_end=neck_end, neck_h=neck_h)


# ------------------------------------------------------------------ warping the drawing
def _pw(knots):
    """piecewise linear map through [(from, to), ...] (sorted by from); outside: shift by the end offsets"""
    ks = sorted(knots)

    def f(v):
        if v <= ks[0][0]:
            return v + ks[0][1] - ks[0][0]
        for (a, A), (b, Bv) in zip(ks, ks[1:]):
            if v <= b:
                return A + (Bv - A) * (v - a) / (b - a) if b > a else Bv
        return v + ks[-1][1] - ks[-1][0]
    return f


def plan(model, size, variant, polys, pin, pout):
    """Work out how to make the end flanges B16.5. polys: the silhouette; pin / pout: inlet and outlet ports.
    Returns (P, dims, note): P maps a drawing point to its new place; dims are added to the product's dimensions.
    None when the product has no class 150 / 300 / 600 end flanges this can fit."""
    cls = flange_class(model, variant)
    if not cls:
        return None
    sizes = [q.strip() for q in str(size).split(" x ")]
    sin, sout = sizes[0], sizes[-1]
    if sin not in B165[cls] or sout not in B165[cls]:
        return None
    if abs(pin[1] - pout[1]) > 0.5 or abs(pin[1]) > 0.5 or pout[0] <= pin[0]:
        return None                                       # only straight-through, left to right, on the centreline
    X0, X1 = pin[0], pout[0]
    L = X1 - X0
    ends = []
    for sz, x, sgn in ((sin, X0, 1), (sout, X1, -1)):
        od, tf, *_ = B165[cls][sz]
        m = _measure(_profile(polys, x, sgn, min(L / 2, od * 0.9)), od, RF_H[cls] + tf)
        if not m:
            return None
        ends.append((sz, x, sgn, od, tf, m))
    # x: face stays, raised face -> B16.5 height (if drawn), back of flange -> face + B16.5 thickness,
    # the difference taken out of the plain neck behind it (or out of the body between the flanges)
    knots, changed = [], False
    for sz, x, sgn, od, tf, m in ends:
        rfh = RF_H[cls]
        t_rf, t_back = (rfh if m["rf"] > 0.3 else 0.0), rfh + tf
        d = t_back - m["back"]
        changed |= abs(d) > 0.5 or (m["rf"] > 0.3 and abs(m["rf"] - rfh) > 0.5)
        knots += [(x, x)]
        if m["rf"] > 0.3:
            knots += [(x + sgn * m["rf"], x + sgn * t_rf)]
        knots += [(x + sgn * m["back"], x + sgn * t_back)]
        if m["neck_end"] - m["back"] > abs(d) * 1.5 + 1:   # room in the neck: the neck end stays put
            knots += [(x + sgn * m["neck_end"], x + sgn * m["neck_end"])]
    fx = _pw(knots)
    # y: outside diameter, only inside the flange and only if the tracing is more than 2.5 mm out
    yfix = []
    for sz, x, sgn, od, tf, m in ends:
        if abs(m["od"] - 1.2 - od) > 2.5 or m["od"] - m["odmin"] > 3:   # silhouettes run ~1.2 mm over the line centre;
                                                          # a sloping flange top is squared off
            face, bk = x - sgn * 1.2, x + sgn * (RF_H[cls] + tf + 0.3)  # the outline sits a little outside the port
            lo, hi = sorted((face, bk))
            r_in = (m["neck_h"] or od * 0.4) / 2
            yfix.append((lo, hi, r_in, m["od"] / 2, (od + 1.2) / 2))
            changed = True

    def P(p):
        X = fx(p[0])
        y = p[1]
        for lo, hi, r_in, r_old, r_new in yfix:
            if lo <= X <= hi and abs(y) > r_in:
                k = (abs(y) - r_in) / (r_old - r_in) if r_old > r_in else 1
                k = 1 if k > 0.85 else k                  # the outer edge goes to the B16.5 diameter, square
                y = (1 if y > 0 else -1) * (r_in + k * (r_new - r_in))
        return (X, y)
    note = f"Class {cls}: " + ", ".join(
        f"{e[0]} {'in' if e[2] > 0 else 'out'} {e[5]['back']:.1f}->{RF_H[cls] + e[4]:.1f} thick" +
        (f", OD {e[5]['od'] - 1.2:.0f}->{e[3]:.0f}" if abs(e[5]['od'] - 1.2 - e[3]) > 2.5 or e[5]["od"] - e[5]["odmin"] > 3 else "") for e in ends)
    return (P if changed else (lambda p: (p[0], p[1]))), dims_for(cls, sin), (note if changed else None)


def fit(s):
    """Make the end flanges of traced symbol s (fill, strokes, ports, d, x0..h) B16.5. Returns a note, or None."""
    if "in" not in s.ports or "out" not in s.ports:
        return None
    r = plan(getattr(s, "model", ""), s.size, getattr(s, "variant", ""), s.fill, s.ports["in"], s.ports["out"])
    if not r:
        return None
    P, dims, note = r
    s.fill = [[P(p) for p in poly] for poly in s.fill]
    s.strokes = [(lw, [tuple([sg[0]] + [P(q) for q in sg[1:]]) for sg in segs]) for lw, segs in s.strokes]
    for k, v in list(s.ports.items()):
        if k not in ("in", "out"):
            s.ports[k] = P(v)
    xs = [p[0] for poly in s.fill for p in poly]
    ys = [p[1] for poly in s.fill for p in poly]
    if xs:
        x0, y0 = min(xs), min(ys)
        s.x0, s.y0, s.w, s.h = x0, y0, max(xs) - x0, max(ys) - y0
    s.d = dict(s.d, **dims)
    return note


# ------------------------------------------------------------------ built packs (no tracing needed)
_NUM = r"-?\d+(?:\.\d+)?"


def _warp_path(d, P, dec=2):
    """apply P to every point of an SVG path made of M / L / C commands with absolute x,y pairs"""
    def rep(m):
        x, y = P((float(m.group(1)), float(m.group(2))))
        return f"{x:.{dec}f},{y:.{dec}f}"
    return re.sub(rf"({_NUM}),({_NUM})", rep, d)


def fit_pack(path):
    """Make the flanges in one built pack (products/<family>/<ID>/<ID>.js) B16.5, in place. Returns notes."""
    import json
    src = open(path).read()
    head, body = src.split("SDG.register(", 1)
    data = json.loads(body.rsplit(");", 1)[0])
    pid, notes = data["product"]["id"], []
    for key, sym in data["symbols"].items():
        _, size, variant = key.split("|")
        if len(sym.get("ports", [])) < 2:
            continue
        polys = [[(float(a), float(b)) for a, b in re.findall(rf"({_NUM}),({_NUM})", sub)] for sub in re.findall(r"M[^M]+", sym["fill"])]
        r = plan(pid, size, variant, polys, sym["ports"][0], sym["ports"][1])
        if not r:
            continue
        P, dims, note = r
        sym["dims"] = dict(sym.get("dims") or {}, **dims)
        if note:
            sym["fill"] = _warp_path(sym["fill"], P)
            sym["strokes"] = [[lw, _warp_path(d, P)] for lw, d in sym["strokes"]]
            if sym.get("arrow"):
                sym["arrow"][0] = _warp_path(sym["arrow"][0], P)
            sym["ports"] = sym["ports"][:2] + [[round(v, 2) for v in P(q[:2])] + list(q[2:]) for q in sym["ports"][2:]]
            pts = [(float(a), float(b)) for a, b in re.findall(rf"({_NUM}),({_NUM})", sym["fill"])]
            x0, y0 = min(p[0] for p in pts), min(p[1] for p in pts)
            sym["box"] = [round(x0, 2), round(y0, 2), round(max(p[0] for p in pts) - x0, 2), round(max(p[1] for p in pts) - y0, 2)]
            notes.append(f"{key}: {note}")
    body = json.dumps(data, separators=(",", ":"))
    open(path, "w").write(head + f"SDG.register({body});\n")
    return data, notes


if __name__ == "__main__":
    # python3 tools/flanges.py products/strainers/FIG34/FIG34.js ...   (no arguments: every pack)
    import glob, os, sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    packs = sys.argv[1:] or sorted(p for p in glob.glob(os.path.join(root, "products", "*", "*", "*.js")))
    for p in packs:
        data, notes = fit_pack(p)
        for n in notes:
            print(n)
