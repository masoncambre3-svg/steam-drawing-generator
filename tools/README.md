# Tracing kit

Python scripts that turn the outline drawing on a Spirax Sarco TI sheet into a product pack.
Needs: Python 3 with `pymupdf`, `opencv-python`, `numpy` (`scikit-image` for raster.py only); and `rsvg-convert` for
previews. apptest.py also needs `playwright` and Chrome.

## Start of a session

1. Get this folder (clone the repo, or unzip the kit the user attaches).
2. The user attaches the TI PDFs for that day's product line. Point `sources.py` at them.
3. Agree the exact models, sizes and connection types before tracing.

## How a product is traced

1. Find the dimension drawing page in the PDF. Check it is vector: `page.get_drawings()` returns strokes.
   If the sheet only has a raster picture (FT450, the US-series strainers), it cannot be traced; redraw by
   hand from the picture and the table, and say so in the product `note`.
2. `ti_trace.collect(pdf, page, clip, outline_lw)` pulls the linework inside a clip box (PDF points).
   Pick the clip so dimension lines, leaders and centre lines fall outside it or are dropped.
   `refgrid.py`-style renders with a labelled grid make this quick: render the region, read coordinates.
3. Map drawing coordinates to millimetres from the TI table. Origin is the inlet connection on the pipe
   centreline, x with the flow, y down. Every size must come out at its table dimensions; check them.
   TI sheets usually have one outline for all sizes, so:
   - scale along the pipe to the face-to-face length
   - stretch or slide the parts that have their own dimension (height, cap depth, handwheel)
   - keep round things round (scale them uniformly as a unit)
4. `ti_trace.assemble(...)` finds the filled silhouette and returns fill + strokes.
5. Add the product to a module here and a builder in `make_packs.py`, then run
   `python3 tools/make_packs.py <family>/<ID>`. That writes the pack, a preview, and `products/index.js`.
6. Render a sheet of every size and look at it before handing over. Check widths and heights against the table.

## Files

- `ti_trace.py`   read vector linework from a PDF page, find the silhouette, helper shapes
- `symbols.py`    steam traps (TD52, TD62M, FT450, IBV-C, BPC32Y, SMC32Y)
- `strainers.py`  Fig 16HP, 16L, 34, 34HP, 36, 36HP; cap slides along the leg to hit dimension B; drain port
- `valves.py`     A3S / A3SS; handwheel scaled as a unit to dimension C
- `pumps.py`      Pivotrol PTF and PTF Top; nozzles and check valves scaled as a unit to dimension A
- `pumps2.py`     PTF4, PPEC (raster), APT10, APT14 / APT14HC / APT14SHC; helpers `_rigid_map` (small parts such as nuts
                  keep their shape where the body is stretched) and `_finish` (silhouette, box, ports from mm chains)
- `universal.py`  universal (two bolt) trap units and the 4-bolt USM90 / UTDS90 (CAD front views, `_cad90`): UFT32, UFT14HC, UBP32, UTDS46M (trap unit only, one port at the
                  connector face), UIB45 / UIB30 / UIB30H (front view on the PC10HP, in and out at the connector ends),
                  UTD52L (CAD front view; the old vectorised picture is `_utd52l`). Also the shared helpers `_chains` (strokes with colour and dash flag),
                  `_pw` (piecewise map), `_finish` (silhouette, box, ports; `hidden` closes gaps without drawing them)
- `connectors.py` STS17.2 trapping stations (four horizontal types) and PC4000 / PC4001 / PC40
- `raster.py`    vectorise a raster TI picture: skeleton to polylines for strokes, filled outer contour for the fill;
                  `render()` for pictures `image()` cannot read (1-bit image masks)
- `manifolds.py`  MSC / MSD manifolds; station count made by repeating 4-station header blocks (see below)
- `separators.py` S5 / S6 (traced; caps keep drawn size, body to H, plugs slid to B and C, nozzles to A) and
                  S4A / S4A-FL (hand-built from helper shapes, all sizes from the TI table)
- `checkvalves.py` DCV41, DCV10, SDCV44, CVS10, Sight Check, LCV (three packs: screwed / SW, ASME flanged, PN flanged)
- `traps2.py`     TDC46M, TD62M-FL (flanged TD62M / TD62LM), TD120M and TD120M-PN, HM34 (raster); flange OD table `OD`;
                  helpers `_rigid` (move a group of chains as one piece, e.g. a flow arrow), `_cut_x` (cut a drawing off at
                  two x values, for welded ends), `_fy_flange` (flange y that still meets the neck)
- `traps3.py`     ball float traps FT14 (screwed and flanged TIs), FTC62, FTC80; `_visible` (keeps only the strokes that
                  print, see notes 2026-11-19), `_axial` (body at one scale, hubs / necks / flanges to A), `_snap`
- `make_packs.py` writes packs, previews, catalog and index
- `gridsheet.py`  every size and variant of the products named, all at ONE scale, wrapped into rows: the preview
                  image to send (`python3 tools/gridsheet.py pumps /tmp/p PTF4,PPEC`)
- `sheet.py`      every size of one family on one sheet (`python3 tools/sheet.py check-valves /tmp/cv`), for the check
                  before handing over and for the preview image the user asks for; `--all` every variant, `--only=A,B`
                  just those products
- `apptest.py`    opens index.html from disk in headless Chrome (playwright) and adds every size and variant of one family
                  through the picker; reports load failures, picks the panel would not take and page errors
- `catalog.json`  families and product order shown in the app
- `sources.py`    where the source PDFs are for this session

## Notes from earlier sessions

- Some sheets (the PTF pump pages) leave a dash pattern set on ordinary outline strokes. Pass
  `short_dash_solid=True` to `collect` so short phase-0 pieces are kept and real dashed lines are dropped.
- Leaders and centre lines that sit inside the outline need explicit `drop` boxes.
- Not traced yet from TI-P207: PTF Top T-Bone (p885, the elevation shows the tee end-on), PTF4 (p901, vector,
  many leaders cross the tank), PTF-HP (p891) and PTF-HTF (p896), whose drawings do not come out of
  `get_drawings()` and need a closer look.

- S5 and S6 sheets carry the same outline at different scales. `separators.py` moves the S6 linework into the S5
  frame (`K6`, `O6`) so one set of landmarks works for both. The S6 cap leaders sit in different spots, see `DROP6`.
- Screwed / SW / BW versions of a flanged-only drawing: cut the nozzle off at the hub where the TI's
  "A Scrd" extension line sits, and close the end with a short line.
- Some sheets draw the outline as filled shapes instead of strokes (S4A 8"-18", TI-P139-03-US). `collect()` only
  reads strokes, so those are redrawn by hand. Check `Counter(d['type'] for d in page.get_drawings())` first:
  lots of `'f'` and few `'s'` means filled outlines.
- Product variants are one list per product, the same for every size. A product whose connections change with size
  (S4A: NPT/SW up to 2", flanged from 2-1/2") has to be split into two packs.
- When checking a pack against the TI table, the fill runs to the outer edge of the stroke and `box` adds another
  half line. Centreline size = box minus two line widths.
- The ports list can carry more than three connections; extras (vent, motive, exhaust) have no direction.
- MSC / MSD (TI-P115-03-US): traced from the 12-station front elevations, p7 and p8, left (no stand) and right
  (with stand) drawings. Every line on those pages is 0.5 pt, so outline vs detail can't be split by width; all of
  it goes in. Station count: the linework is cut into head / one 4-station block / tail at heights just below the
  header joints (only straight header walls cross them; `_band` clips lines and keeps curves whole), then
  N = head + (N/4 - 1) blocks + tail. Scale: one block = 2 x B from the TI table (210 MSC, 160 MSD).
- The p7-8 drawings are "reference only" and the with-stand drawings disagree with their own overall height
  (65", 64-3/4"). The stand leg is cut and moved so the 12-station overall matches the TI number.
- Very dense sheets (p7 has 18,000 strokes, mostly near-zero pieces) make huge packs. `manifolds.simplify()`
  flattens each chain and runs Douglas-Peucker at 0.25 mm, and `parts(..., dec=1)` writes one decimal. That took
  MSC from about 5 MB to 1.6 MB with no visible change. Use both for any big assembly drawing.
- `parts()` passes any extra product keys through. `sizeLabel` (e.g. "Stations", "Model") and `variantLabel`
  change the panel labels in the app.
- app/logo.js is the vector logo from the cover of TI-P146-05 (11 filled paths, nonzero fill). Any TI cover has
  the same logo if it ever needs redoing.
- Still to do from TI-P115-03-US: 1-1/2" header and Class 300 flanges (only the drawn 2" Class 150 flange is
  shown), the bare-body side view on p6, and the no-trap MSC. Connectors still without a pack: PC10 / PC10HP on
  their own (TI-P128-10), PC20 (TI-P128-15), PC3_ (TI-P128-02).

- Check valves (TI-P601-18, P601-32-US, P154-10-US, P029-16, P029-21, P022-01), 2026-11-16:
  - Read landmarks (faces, centreline, extents) from the vectors, not from a refgrid picture: print each collected chain's
    bbox (`np.vstack([T.flat(sg) for sg in segs])`). Reading the grid picture was off by several points more than once.
  - `collect()` only keeps a chain whose bbox sits inside the clip (+0.5 pt). A top edge drawn in one stroke with a
    dimension extension line drops out silently (SDCV44 top at y 624.7; LCV flanged left raised face at x 327.25).
    Compare the collected extents with the picture before mapping.
  - Several of these drawings are not to scale (DCV10: the face to face comes out 30% short if x and y share a scale).
    Scale along and across the pipe separately and set each from the table.
  - Wafer and sanitary valves (DCV10, SDCV44, CVS10) are drawn with the flow up the page. They are turned with
    X = (y_inlet - y) * k, Y = (x - x_centre) * k (a true rotation, not a mirror), so the TI flow arrow ends up pointing +x.
  - SDCV44 radii are mapped piecewise (bore C, recess D, body A from the table); the hinge pin and plug stay round.
  - Sight Check: the TI drawing cannot hit B and C at once (the tube would run into the body). A, B and D are exact; the
    tube and cap are one piece scaled to fit B, so C comes out short. Said in the product note.
  - CVS10: clamp lips keep their drawn shape and the body between them stretches to A (the 1/2" is 40 long and 25 across).
  - LCV table on p10 has merged cells. Check which rows a value spans from the word positions
    (`page.get_text('words')`, compare y with the row labels): ASME 125 and ASME 150 7-1/4" covers 1/2" to 1".
  - Packs cannot have a different variant list per size (`variantsFor` exists only for the built-in fittings in app.js),
    so LCV is three packs: screwed / SW (1/2"-2"), ASME flanged (no 1-1/4"), PN flanged (1/2"-4" incl. 1-1/4").
  - The product button shows `name.split(" /")[0]`; keep that part different for every product in a family.
  - LCV flanged: flange chains (by x range) scale about the centreline to the flange OD (ASME B16.5, EN 1092-1); the body
    scales with A below the neck and stretches above it so the bolt tops land on B.
  - Not done from these sheets: LCV with JIS / KS flanges, DCV10 PN25 (no dimensions on the US sheet), the SDCV44 and
    DCV10 end elevations.
  - App test: `python3 tools/apptest.py "Check valves"` placed all 109 symbols with no errors. After each add it calls
    `selectIds([]); refresh(); panel()` so the picker comes back (Escape does not reset it).

- Universal traps and connectors (TI-P712-01, P127-01, P187-03, P113-01, P113-03, P614-04-US, P128-22, P128-33),
  2026-11-16:
  - Trap units (UFT14HC, UBP32, UTDS46M) are drawn as the TI draws them, face on the left and body running +x, so they
    are the mirror of UFT32. The port is the outermost face (spigot or gasket), where the TI's length starts.
  - None of these TI drawings are to scale both ways. Set x and y separately, and inside a view set the parts that
    have their own dimension separately (UBP32 spigot to A; UIB connector to D and A, bucket to E and C).
  - UIB45 draws the PC10HP grey, UIB30 draws it dashed. `_chains(..., dashed=True)` keeps dashed strokes and says
    which they are, so the connector can be told apart from the trap and drawn solid.
  - UIB views: parts of the connector that lie on its round body keep their shape (`_on_circle`); its end blocks
    stretch to A. The connector's round body hides the top of the bucket and lip, so those are closed with `hidden`
    lines for the silhouette only.
  - STS17.2 tables give overall sizes (A end face to end face, B centreline to the lowest point), and the arrows on
    the DBB drawings point somewhere else; the table is right (the drawings at the C scale match it). Scale from C,
    stretch only the screwed end pieces (inner end at the start of the end hex, xLi / xRi) for A and the DBB bleed
    end for B. Pieces that only partly lie in the stretch zone must move rigidly (levers, nuts) or the outline
    opens: only chains inside the end piece band (yc +- hb) are stretched.
  - Pages 8 to 12 of TI-P128-22 draw every line as its own path, so chains are single segments; map point by point.
  - Not done from TI-P128-22: DBB USV and DBB USV DSH (p11, p12; the table's A is the overall length over the
    vertical valves' levers and the inlet is on a vertical end), and every flanged version (ASME 150 / 300, PN40),
    which the TI only draws with screwed ends. Flanged would need flanges added at each end (and the DBB bleed end).
  - PC4000 / PC4001: the only complete view is the side view with the pipe end on. In and out are the same point
    (the app then offers no drop inline); a third port is the trap connector face. The PC4001 sheet hides a copy of
    the bypass valve under the white body: drop black (grey 0) strokes inside the body.
  - UTD52L (TI-P614-04-US) is a raster picture. `raster.py` vectorises it; mask dimension lines, centre lines and
    lettering first (white boxes), use thresh 170 because some edges are drawn grey. The connector face to face is
    not in the TI; it is measured from the picture. Its connector is sold separately (TI-2-519-US).
  - Families can be reordered in catalog.json; Pipeline connectors sits after Steam traps.
  - App test: `apptest.py "Steam traps"` placed 65, `apptest.py "Pipeline connectors"` placed 30, no errors.

- TD traps, HM34, 4-bolt traps and connectors (TI-P187-04, P068-20, P150-11, 2-404-US, P805-01, P804-01, P806-01,
  P127-03-US), 2026-11-16:
  - TI-P068-08 (TD62M / TD62LM screwed / SW) was attached too; that is the existing TD62M pack and was not changed.
    It only lists "screwed"; SW has the same outline and could be added as a second variant.
  - Flanged traps: a flange chain is one whose bbox lies outside the flange back (allow 0.4 pt: the TD62M flange back
    edge is drawn slightly skew). Flange y is scaled to the real OD, but `_fy_flange` keeps the body scale up to the neck
    joint so neck and flange still meet. Flange OD from B16.5 / EN 1092-1 / JIS B 2220 (`traps2.OD`).
  - Flange thickness is not in any of these TIs. TDC46M and TD120M keep it in proportion to the drawn flange and let the
    necks take up the rest of the length. TD62M-FL has almost no neck, so its body keeps its drawn width and the flange
    takes up the rest of B (that comes out close to B16.5 thickness plus raised face: 600 thicker than 300).
  - TD120M BW / SW: the TI draws the flanged trap only; `_cut_x` cuts the necks at the TI's B extension lines and the
    end is closed with a short line. PN160 / PN250 have no DN20, so they are a second pack (TD120M-PN).
  - Several TIs merge table cells (TD120M A, B1, PN250 B2; TDC46M B). The rendered page shows which rows a value spans.
  - HM34 (TI-2-404-US) is a 1-bit CCITT image mask: `raster.image()` cannot read it, so `raster.render()` renders the area
    at the picture's own resolution (765 px across). The outer wall on the picture has a break (x 200, y 546-578);
    `HM34_FIX` paints it in before vectorising. Crop with at least the silhouette `close` (27 px) of white margin round
    the drawing: `cv2.morphologyEx` treats the image edge as filled and the fill runs out to the crop edge otherwise.
    The picture is not to scale (x 0.30 mm/px, y 0.24-0.25), so x is set from A and y from F and G.
  - USM90 / UTDS90: the trap's spigot is about 5 mm below the PC90 pipe centreline. The port is put at the pipe
    centreline, read from the TI's third view (trap on its connector, same y as the side view), so a trap snaps onto the
    PC90 side view's trap face and lines up as the TI shows. UTDS90's B and C cannot both be met at one y scale.
  - PC90: front view flow is right to left (TI arrow), so in is the right end and out is at x = -A. Drop-inline handles
    it (it flips the product so in faces upstream); tested both pipe directions. Class 600 / 900 weld neck flanges are
    built from B16.5 (`connectors.WN`); the TI's B for flanged is exactly OD/2 + 77, which checks the diameters.
  - PC90 side view: the flange circle is drawn only where it is not behind the body (`hidden` closes the fill).
  - TI-P127-03-US: every line is its own tiny path (about 1,000 per view), drawn at 0.21 pt; pieces do not quite meet,
    so `_finish(..., close=10)` (new optional argument, default 3 as before). Leaders inside a view are dropped by
    size, not just by box, because the plug's own short edges sit inside the leader's box. Stray dots are left out
    when finding the end faces (one sat beyond the right face and moved the outlet port).
  - Fix (later the same day): UPC-ST came out with its body short of both ports (about 4 mm a side on 1/2", 20 mm on
    1"). Each end face on p3 is one straight segment, so only its two end points exist, and the end face search trimmed
    the band (+0.5 / -1.5 pt) and threw both away. The straight view now keeps the band's edges. Lesson: when finding a
    face from points in a band, check a long straight face still has a point inside it, and compare every finished
    size's box with its ports on the sheet (the red dots), not just the A label.
  - Not done: the PC90 BD adaptor's own shape (drawn as the blank cap, 2 mm shorter as the table gives), the universal
    connectors' end views, UTD52H / UTD52SL / UTD52SH (TI-P017-12-US, not attached), and a socket weld variant for the
    old TD62M pack.
  - App test: `apptest.py "Steam traps"` placed 122, `apptest.py "Pipeline connectors"` placed 88, no errors. Also
    tested in the page from disk: drop-inline for every new inline product in both pipe directions (in upstream, both
    pipes joined), and USM90 / UTDS90 / UTDS46M snapping onto the PC90 side view trap face.

- Product groups and panel height, 2026-11-16:
  - `catalog.json` families can have `groups` (name + product IDs). `make_packs.write_index()` puts them in
    `products/index.js` as `groups: {family: [[name, [ids]]]}`; the loader keeps them in `SDG.groups` and the picker
    shows a second chip row (`#groups`) under the families. A family without groups shows no second row. A product
    left out of every group goes under "Other" (and `--index` prints a warning), so new packs never disappear.
  - Groups now: Steam traps (Thermodynamic, Float & thermostatic, Inverted bucket, Thermostatic, Universal trap
    units), Pipeline connectors (Trapping stations, 2-bolt, 4-bolt), Check valves (Disc, Lift, Sight check).
  - `apptest.py` clicks the product's group chip before its button. Run it after changing groups.
  - The left panel is held to the drawing board's height on screens wider than 900 px (`#side` height 0 /
    min-height 100% in a stretched grid row) and scrolls inside itself.
  - Universal trap units should not have pipe sizes: the size list is the model / pressure rating (UFT32-4.5 ...).
    UIB30, UIB30H, UIB45 still list 1/2" to 1" because they are drawn on the PC10HP connector, whose length changes
    with size. To fix: trace the bucket without the connector (port at the connector centreline, like USM90) and make
    the PC10HP front view its own connector pack. Needs TI-P113-01, TI-P113-03 and TI-P128-10.

- Universal traps on front-view connectors, 2026-11-16 (Mason's call): every connector is a front view, pipe left to
  right, inlet on the left, trap face looking out of the page (STS17.2, universal strainer / straight, PC90). A trap
  goes on as its view from the front of the connector, sitting over it, not as a side view (the app cannot turn a
  drawing out of the page). Connectors carry a third connection point at the centre of the trap face's bolts; the
  trap's front view has its only point there, so dragging it near snaps it on.
  - PC90 / PC90 BW: mirrored from the TI (which flows right to left); trap point at the 4-bolt centre, 54 from the
    inlet and 5.5 below the pipe centreline (p5 holes found by raster: the hole circles are inside big paths).
  - PC90 side view removed (Mason doesn't need side views yet). `_pc90side` is still in connectors.py.
  - USM90 "Front view, on connector": built from TI view D (flange face) as seen from the other side: body circle
    C 64 in front, flange outline D 67 and lower holes only outside it. Height comes out 79.3 against B 79.
  - Later the same day:
    - PC4000 / PC4001 / PC40: front view, handwheels facing you, trap on the back. Traced from TI-P128-33 page 1
      (one illustration per model, same scale, three-quarter view), scaled by handwheel G 95 (0.779 mm/pt). In / out
      160 apart at hub height is an estimate (no face to face on the TI). Trap point in the middle is a "behind" port.
    - "Behind" ports: a port key ending " behind" in a tracer makes make_packs write `behind: [index]` on the symbol;
      the app (`behindIds` / `backFirst` in app.js) draws anything snapped to that point before the connector.
    - UBP32 is now its round end view only (TI-P127-01 p4, plate C 68, screws 50.3 apart, origin at the screw centre).
    - Universal straight / strainer connectors have a trap point at the centre of their two trap bolts
      (`UPC_BOLTS`, found by raster, mapped through `_upc_map.f`). Straight: bolts vertical, 51.3 apart (turn UBP32
      90 degrees). Strainer: bolt line at about 55 degrees, which 90 degree turns cannot match.
    - UTDS90 "Front view, on connector" is BUILT, not traced (its TI has no such view): heights from the side view,
      USM90's 4-bolt flange, widths across assumed (cap 64, body 54, strainer housing 40, screw rows 40 apart).
    - PC4000 / PC4001 / PC40 then taken out of the library (Mason: the front view is too much of a guess). The
      tracer and note are still in connectors.py (DATA entry commented out).
- Products from Spirax CAD (2026-11-17, PC4000): when the TI has no usable view, Mason can send the 2D CAD (a zip of
  DWG files, one per view: front, back, left, right, top, bottom, iso). They are 1:1 mm, already flattened, visible
  edges on layer MAIN-1, hidden on MAIN-2. Steps:
  1. Build LibreDWG (not in the image, not on apt): curl the release from
     github.com/LibreDWG/libredwg/releases/download/0.13.3/libredwg-0.13.3.tar.xz, `./configure --disable-bindings
     --disable-docs --prefix=/tmp/ldwg/inst && make -j8 && make install` (about 3 min), then
     `LD_LIBRARY_PATH=/tmp/ldwg/inst/lib /tmp/ldwg/inst/bin/dwg2dxf -y -o front.dxf <front>.dwg`. `pip install ezdxf`.
  2. Measure ports on the other views (top view for end faces, left view for the bore centre) with ezdxf.
  3. `tools/cad_extract.py front.dxf tools/cad/<ID>-front.json --origin <inlet x> <centreline y>` keeps MAIN-1,
     joins and simplifies the lines (5668 pieces -> 273 polylines, 54 KB) and flips y to the tracers' y-down mm.
  4. The tracer just loads the JSON (see `_pccad` in connectors.py); no PDF needed to rebuild.
  - PC4000 is back (2-bolt connectors group) from the CAD of PC4000 L-R DN15 1/2" SW: face to face 124 (= TI C),
    trap bolts 50.5 apart vertical on the centreline, trap point mid length marked "behind". 3/4" and NPT use the
    same drawing (one dimension row on the TI); the hub engraving reads DN15 SW. PC4001 / PC40 not done (no CAD).
  - PC4000 3/4" now has its own CAD (PC4000 L-R DN20 3/4" SW, 5896) in tools/cad/PC4000-DN20-front.json; `PC_CAD` in
    connectors.py is a dict by size. Measured the same as DN15: end faces 124 apart (top view), centreline CAD y 48.07
    (left view: socket bore 27.2, through bore 17.8, boss 44), trap bolts 10.5 at 50.5 apart. Only the hub engraving
    differs. NPT still uses the SW drawing of its size. When a new size arrives as CAD, add it to `PC_CAD` the same way.
  - LibreDWG build takes about 7 min here (configure + make -j8), not 3. Start it in the background first.
  - Pair test used (tested 2026-11-17, all four PC4000 symbols): UBP32 and UFT32-10 put 3 mm off the trap point snap
    onto it and are in `behindIds`; drop inline on a pipe drawn left to right and right to left leaves in on the
    upstream pipe and out on the downstream one (flip on the reversed pipe). UFT32 is still its side view, so it looks
    wrong on the PC4000 front view until its front view is traced.
  - Product notes are no longer shown in the app (Mason: too long, pushed the panel down). Keep writing them in the
    tracers: they are the record of what was set from the TI and what was assumed, for the next session.
  - Still to do: front views for UIB30 /
    UIB45 (UTD52L done from CAD 2026-11-18) (TI-P113-01 / -03); a trap point on STS17.2 (TI-P128-22).
  - Test a new pair with /tmp-style playwright: add the connector, add the trap a few mm off the trap point, check
    portsOf(trap)[0] equals portsOf(connector)[2]; then drop the connector on pipes both ways (applyInline).

- UFT32 front view from CAD (2026-11-17, zip "UFT32": uft32-4_5_connector_5300 front / top / left DWG):
  - The DWG is the trap unit only, with its two connector bolts and nuts (no connector). The "front" view looks at the
    connector side (bolt hexes and spigot visible), body B 94 round. Pack = that view, one point at the bolt centre
    (`_uft32cad` in universal.py, tools/cad/UFT32-front.json, origin CAD x -89.32, y 121.03). Front DWG has arcs, not
    only lines; cad_extract handles them.
  - Measured: bolts 50.8 apart vertical (PC4000 CAD says 50.5; snapping uses the centre, so it doesn't matter); left
    view dome end to connector face 168.5 = TI A; top view body 94 = TI B. All five ratings use the 4.5 CAD.
  - The side view is gone from the pack (variant still "-", so old drawings load, now showing the front view).
    `Universal._side()` still builds it from TI-P146-05 if it is ever wanted back.
  - On UPC-ST / UPC-STR the trap point is not "behind", so UFT32 sits in front of the connector; strictly you would
    then see the dome end, not the bolt side. Outline is the same circle. A "back" DWG would give the dome end.
  - LibreDWG build took about 6 min. `pip install pymupdf ezdxf --break-system-packages` was needed in a fresh image.
  - Pair test (scripts like the one described above, view scale 2 so 3 mm is inside the 11 px snap): UFT32 every
    rating snaps onto PC4000 1/2" / 3/4", UPC-ST and UPC-STR; on PC4000 it is in `behindIds` and drawn first. PC4000
    with the trap on, dropped inline on pipes drawn both ways: in upstream, out downstream, trap still on its point.
    `apptest.py "Steam traps"` placed 124, no errors.

- UFT14HC front view from CAD (2026-11-17, zip "UFT14": uft14hc-4_5_connector_5011 front / top / left DWG):
  - Same set-up as UFT32: trap unit with its two connector bolts, origin CAD x -89.32, y 121.03 (the bolt / spigot
    centre is at the same CAD point in both downloads). `_uft14hccad` in universal.py, tools/cad/UFT14HC-front.json.
    The TI side view tracer `_uft14hc` is kept but no longer used.
  - Measured: bolts 50.8 apart vertical (= TI E); flange r 33.5 (D 67); left view dome end (r 80 arc, x -179.84) to
    spigot end face (x 25.16) = 205 = A; dome end to body collar face 152.7 (C 153); top view body 110 = B, collar 111.
    In the left view the vertical line at x -170.29 is the dome seam, not the end: the dome end is the arc's extreme.
  - The body axis sits 24.85 above the spigot (connector) centreline, so the port is not at the box centre. In test
    scripts place a product by its port (`q = portsOf(T)[0]; T.x += target - q`), not by `x, y`: those are the box
    centre, and a 25 mm offset is outside the 11 px snap.
  - All three ratings (4.5, 10, 14) use the 4.5 CAD.
  - Tests: `apptest.py "Steam traps"` placed 124, no errors. Pair test: every UFT14HC rating snaps onto PC4000 1/2" and
    3/4", UPC-ST and UPC-STR (all sizes); drawn behind on PC4000, in front on UPC. PC4000 dropped inline on pipes drawn
    both ways (in upstream, out downstream), then UFT14HC snapped on its trap point.

- UTDS46M and UTDS46M BDV2 front views from CAD (2026-11-17, zips "UTDS46M" and "UTDS46M_WITH_BDV2":
  utds46m_connector_1200 and _1251 front / top / left DWG). Mason's message said "UTS46M"; both zips are UTDS46M, so the
  plain one replaced the UTDS46M pack and the BDV2 one is a new product, UTDS46M-BDV2 (button "UTDS46M BDV2"), next to it
  in Universal trap units.
  - Same set-up as UFT32: trap unit with its two connector bolts, front view = connector side. Both downloads share one
    CAD frame: origin CAD x 37.79, y 11.25 (flange / spigot centre = bolt centre). `_utds46mcad` in universal.py,
    tools/cad/UTDS46M-front.json and UTDS46M-BDV2-front.json. The old TI side-view tracer `_utds46m` is kept, unused.
  - Measured: bolt hexes at y 36.65 / -14.15, 50.8 apart vertical; flange r 33.5 (67); top view cap r 31.5 (63 = TI);
    left view cap top 55.8 above the spigot centreline (TI 56); spigot face x 100.05 to strainer cap end x -9.60 = 109.65
    (the old TI tracer scaled this to 113; not visible in the front view, so it doesn't matter here). BDV2: outlet end
    44.45 below the centreline in the front view, 51.45 past the strainer cap in the left view.
  - The BDV2 outlet is NOT a port: a second port straight below the trap point would make canInline() offer drop-inline
    for the trap. If a blowdown point is ever wanted, it needs a third port with a direction, or a change in canInline.
  - Tests: `apptest.py "Steam traps"` placed 125, no errors. Pair test (playwright, view scale 2, trap put 3 mm off): both
    snap onto every PC4000 / UPC-ST / UPC-STR size and variant with 0.000 error, behind on PC4000, in front on UPC.
    PC4000 1/2" and 3/4" dropped inline on pipes drawn both ways (in upstream, out downstream), then each trap snapped on.

- UTD52L front view from CAD (2026-11-18, utd52l_connector_173c front / top / left DWG, sent loose, not zipped):
  - Mason's message said "replace current USM 90 and UTDS90" but only the UTD52L DWGs were attached (looks like a leftover
    from his message template). Read as: replace the UTD52L pack; USM90 / UTDS90 untouched. The product line in his
    template was not filled in, so model / group were taken from the file name and the existing catalog entry.
  - Same set-up as UFT32 / UTDS46M: trap unit with its two connector bolts, front view = connector side. Origin CAD x
    -87.27, y 12.21 (flange r 33.5 and spigot circles centre = bolt centre). `_utd52lcad` in universal.py,
    tools/cad/UTD52L-front.json (169 pieces -> 24 polylines). Old picture tracer `_utd52l` kept, reads `_UTD52L_TI`.
  - Measured: bolt hexes at y 37.61 / -13.19, 50.8 apart; flange 67; cap top 48.11 above the spigot centreline; left
    view spigot face x -47.81 to body end x -115.51 = 67.7. No TI table attached this time, so not checked against it
    (the old TI's 1.5" cap-to-centreline is to the connector pipe centreline, not the spigot, so it doesn't compare).
  - Size is now "UTD52L" (sizeLabel Model, variant "-"); old drawings with `UTD52L|1/2"|Strainer connector` show it as
    missing.
  - Tests: `apptest.py "Steam traps"` placed 117, no errors. Pair test (/home/claude/work/pair2.py style, view scale 2, trap
    3 / 2 mm off): snaps with 0.000 error onto every PC4000 / UPC-ST / UPC-STR size and variant (22), behind on PC4000,
    in front on UPC. PC4000 1/2" and 3/4" dropped inline on pipes drawn both ways (in upstream, both pipe pieces kept),
    then the trap snapped on. In a test, put the connector's port midpoint within the pipe's inline tolerance (0.8 x OD
    for 1/2") or findInline returns nothing.
  - LibreDWG build took about 5 min (background).

- 2026-11-18: HM34 removed from the library (Mason). Pack and catalog entries deleted, DATA entry removed from
  traps2.py; `_hm34` and the raster settings are left in place unused. Drawings that had one show it as missing.
- 2026-11-18 (Mason asked for app changes this time):
  - Pipe audit. PIPE (app.js) OD and Sch 40 / 80 walls match ASME B36.10 for every size. Fixed the 3/4" long-radius
    elbow (B16.9 centre to end 29, was 38). Added 14", 16", 18", 20", 24" pipe, elbows, tees, reducers (the S4A-FL
    separator lists 14" to 18"). Port check (playwright, /home/claude/work/portfit.py style: for each product and size,
    the filled height 1.5 mm inside each end face vs the pipe OD): 495 drawings checked. End hubs narrower than the
    pipe they take, still to fix when their TIs are attached (the PDFs were not in this session):
    TD120M 1" butt / socket weld 27.3 vs 33.4 (one body for all sizes), UPC-ST 1" 30.5 vs 33.4, STS17-SB 1" 32.3 vs
    33.4, IBV-C 3" screwed / flanged 76 / 66 vs 88.9 (same hub as 2"). CVS10 3/4" ASME clamp 25 vs 26.7 is fine (clamp
    ends are tube sizes). HM34, UIB30/30H, UTD52L, UPC-STR flag only because their ports are offset or angled.
  - Fittings moved out of the family chips to a "Fittings" button in the toolbar beside Pipe (`#tFit`, `pickFamily`).
    Select takes the picker back to the previous family. LIB.families still contains "Fittings" (BOM ordering).
  - Colours: 19 presets. Materials (`MATERIALS`: carbon steel, stainless steel, bronze): a Material chip row above
    Color for products and pipe; picking one sets `mat` and the material colour; changing colour afterwards keeps `mat`.
    BOM: Material column in the dialog / CSV, appended to the description in the table on the drawing. BUILD 14.
  - FT450 rebuilt (`ft450_geom`, symbols.py) from Mason's TI screenshot (raster, 3/4" shown): cover plate = hull of six
    bolt lugs, dome showing at the shoulders, cast passage and lever, boss. Picture coordinates are in `_FTP` /
    `_FT_TOP` / `_FT_BOT` / `_FT_LEVER`. Plate from C up to 4 % of B + C under the dome top (B); width 0.87 x height,
    clamped 0.6 to 0.88 A. Hubs 1.5 x pipe OD. Flanged: class 300 OD and thickness at A1.

- USM90 and UTDS90 front views from CAD (2026-11-17, zips "USM90" and "UTDS90": usm90 / utds90 front / top / left DWG):
  - Replace the TI-built front view and the side view (both packs now have one variant, "Front view, on connector", so
    drawings with the old front view still load; old "Side view" items will not). `_cad90` in universal.py,
    tools/cad/USM90-front.json and UTDS90-front.json. `_usm90` / `_utds90` (TI tracers) are kept, unused.
  - Both downloads share one CAD frame with the spigot at CAD (0, 0), which is also the centre of the four connector
    bolts (hexes at +-22.27, +-22.27: a 44.54 square; the PC90 TI holes are 44.6). So `--origin 0 0`, port at (0, 0).
  - Front view = connector side (bolts and spigot visible), same as UFT32 / UTDS46M. On the PC90 the trap point is not
    "behind", so the trap sits in front of the connector; strictly you would see its far side. A "back" DWG would fix it.
  - Measured against the TIs: USM90 flange 66.5 (D 67), body r 32 about (0, 14) (C 64), body top to flange bottom 79.7
    (B 79), spigot face x 3.8 to dome end x -110.48 = 114.3 (A 115; dome arc centre -58.18, r 52.3). UTDS90 flange 66.5
    (C 67), cap plate 94 across and 94 long (A 94), spigot face to body end 118.8 (D 119), cap screw tops 67 above the
    spigot where the TI says B 64 (CAD taken as right).
  - Pair test (playwright script as described under PC4000: view scale 2, trap put 3 mm / 2 mm off its point): both traps snap with
    0.000 error onto every PC90 and PC90-BW size and connection (44 cases). Each PC90 dropped inline on pipes drawn both
    ways (in upstream, out downstream; reversed pipe flips it), then the trap snapped onto the moved trap point.
    `apptest.py "Steam traps"` placed 123 (two fewer variants), no errors.
  - LibreDWG build took about 5 min this time (background, started first).
  - Later the same day: sizes 1/2", 3/4", 1" were added and then taken out again (Mason). Final: one size, the model
    name (sizeLabel "Model"), variant "-", like UTDS46M. The trap unit is the same for every PC90 size and its TI has
    one set of dimensions, so no pipe sizes on these. Mason read the CAD front view as "connector attached": the 4-lobed plate and hex bolts are the trap's
    own flange and cap screws (no PC90 in the CAD), but from the connector side it looks like the PC90 body. A "back" DWG
    (body side, which is also what you'd really see on the PC90 front view) would fix that; asked for it.

- Pumps (TI-P207-10-US, TI-P208-02-US, TI-P612-02, TI-P612-28), 2026-11-16:
  - Pumps now have groups in catalog.json: Pressure powered pumps (PTF, PTF-TOP, PTF4, PPEC) and Automatic pump
    traps (APT10, APT14, APT14HC, APT14SHC). make_packs builds pumps.py and pumps2.py together; pumps2 packs use dec=1.
  - PTF4 (p5): the whole outline is one 0.36 pt path of 23,800 items that carries a centre-line dash pattern but prints
    solid. New `collect(..., ignore_dash=True)` keeps it. Leaders are 0.5 pt (max_lw 0.4 drops them); grey 0.13 pt
    lines are centre lines and seams. The drawn in / out centre line (0.36 pt, y 468.2) is dropped by hand. Ports at
    the companion flange hub ends; x from L, y from N; A (ref only) comes out 1015 against 1002.
  - APT14 (p9 right view): one outline, drawn at APT14 proportions, used for APT14, HC and SHC. Height in three bands
    (base-centreline B, centreline-motive C, motive-top E), body stretched along the pipe to A for the flange picked;
    flanges keep drawn thickness, OD from EN 1092-1 PN16 / B16.5 Cl150 / JIS 10K (`FLANGE_OD`). Screwed: flanges cut
    at their backs. The inlet check end that sticks out I past the inlet face is left off. HC / SHC stretch the body
    about 1.35x; `_rigid_map` keeps the nuts and bosses round.
  - APT10 (p5 left view): in and out are on the end face one above the other, so it is the side view mirrored, both
    ports facing left (in above out). No drop inline. Every line is its own path. Exhaust point is a guess (hidden
    behind the motive strainer).
  - PPEC (p5 iron, p6 steel): the drawings are 1-bit image masks; `pymupdf.Pixmap(doc, xref)` gives n=1 alpha only,
    so ink = 255 - samples (`_ppec_image`). Dimension lines are IN the picture: painted out with white boxes
    (`PPEC_PIC`), centre-line dashes cleared row by row where paper is just above and below. Short skeleton pieces
    are kept when they join two others (pixel steps on long lines) and dropped when they are spurs; without that the
    outlines come out dashed and the fill does not close. Regions (inlet check, body, outlet check) are vectorised and
    mapped separately; the iron 1-1/2" uses the lift check the TI draws 100 px lower. Iron P is longer than M+A+N:
    drawn as nipples. Steel M / N run from the body flange face to the stud ends; ports at the hub ends.
  - Pumps have 4 to 6 ports (in, out, motive, exhaust ...), so drop-inline is off for them, as for the PTF.
  - Tests: `apptest.py "Pumps"` placed 23, no errors. Pipes snapped to in and out followed the pump when it was moved
    (PTF4, APT10, APT14, APT14SHC, PPEC iron and steel).
  - Not done: PTF4 vent assist outlets and gauge connections as ports; PPEC plan view and the BSP / SW options;
    APT14 side view (D, F) and withdrawal H; APT10 front view (in / out face you there).

- Ball float traps FT14, FTC62, FTC80 (TI-S02-03, TI-S02-26, TI-P179-13, TI-P179-02-US), 2026-11-19:
  - Mason's template still had the placeholders for products / sizes / view; read as the example values (FT14, FTC62,
    FTC80, every size and connection on the TIs, the view the TI dimension drawing shows). All three are one pack each
    with the connection as the variant (FT14 screwed and flanged come from two TIs but share sizes, so one pack).
  - View: the front elevation with the pipe connections left and right (the drawing that carries A). Side / end views
    are not drawn. All TIs draw R-L (FTC62 arrow on the cover); drawings are mirrored so in is at x = 0.
  - TI-P179-13 p8 (FTC62) holds HIDDEN COPIES of the linework, offset 28.35 pt across and 17 pt down, that do not print
    (covered or clipped). `get_drawings()` returns them all. `traps3._visible` renders the page (zoom 6) and keeps a
    stroke only where there is ink under it: fully inked chains keep their own segments, partly inked ones are cut into
    the inked pieces. Pieces of a chain with less than half its length inked are kept only if 8 pt or longer (a hidden
    copy shows ink where it happens to lie on a printed line). Dimension lines that lie on the outline need drop boxes,
    which `_visible` applies to the cut pieces too. Use `_visible` for any sheet whose plot shows doubled outlines.
  - Flange faces and backs are drawn up to 0.7 pt skew; inside a stretched neck that turns into a visible lean.
    `_snap` puts points within 0.7 pt of a face / back x on it (FTC62).
  - Hub / neck lengths take up A; the body keeps the scale from the tabled height (FT14 B, FTC62 F). The FTC62
    screwed hubs come out shorter than drawn (A 190 against 212 at the F scale).
  - FT14 screwed 1": drawn hub is 31 mm at B scale, under the 1" pipe OD, so `_ft14_hub` redraws its top / bottom
    lines at 42 mm (1.25 x OD, assumed) running in to the cover edge, and the end faces at that height.
  - FTC80: drawn to scale (3.13 mm/pt both ways); A SW and A ASME 600 1-1/2" match exactly. B and D come out 424 / 113
    at that scale, so the feet are shortened 2.5 and the dome stretched 8.7 (between the boss top and the cover bolts)
    to hit B 430 / D 110.5. Flanges and necks are DASHED on the TI: `_chains(..., dashed=True)` reads them and they are
    drawn solid for ASME 600. "plug": everything above the cover boss (the BDV2) is left off and a 19 mm hex plug is
    drawn up to B 390 (about 6 mm tall; size assumed).
  - Flange OD: EN 1092-1 PN16 / PN100, B16.5 Class 150 / 600, JIS B 2220 20K (`traps3.OD`). Thickness scales with the
    drawn flange (not the standard).
  - Checks: every size and variant measured from the stroke centrelines (A port to port, B / F / D, flange OD) matches
    the table (`/home/claude/work/check.py` style: build `traps3.Trap`, flatten `strokes`). `apptest.py "Steam traps"`
    placed 149, no errors. Drop-inline test (playwright): all 32 symbols dropped on a pipe drawn each way, in on the
    upstream pipe end, out on the downstream, both pipe ends followed the trap when it moved (64 cases, none failed).
  - Not done: FT14V (vertical connections), FT14-C needle valve, FTC62 / FTC80 side and end views, FTC80 PN100 (no
    dimensions on the US sheet), BDV2 outlet and drain as ports.

- App changes, 2026-11-19 (Mason asked: threaded fittings at pipe turns, a reservoir, a page that fits small screens):
  - `THD` (app.js): ASME B16.11 Class 3000 threaded fittings, A (90 / tee), C (45), band OD H, 1/4" to 4" (checked against
    wermac.org). A pipe's `joint` is "thd" or "bw"; `pipeJoint()` defaults to threaded up to 2" when unset. Threaded pipes are
    drawn with sharp corners (`pipePath(..., "thd")`) and `pipeTurns` / `pipeFit` draw an elbow at each turn (two legs + round
    back, line pass then fill pass so the union has one outline). 45° turns use C. bomRows counts them; a 90° turn uses the
    same key as a placed ELBOW90T so the two add up. New products ELBOW90T and TEET in Fittings.
  - RESERVOIR in equipment.js: fields can carry `show(prm, variant)`; app.js skips hidden ones (one size box per nozzle, up to
    6 top / 6 bottom). Selects blur on change so the field list rebuilds. Vertical = the horizontal drawing turned; nozzles on a
    head get extra stub so their faces sit in one plane. Bottom vent has a dashed internal riser (assumed; ask Mason if he
    meant something else). Flanged nozzles can overlap on a small head; that is the sizes entered.
  - Layout (app.css, end of file): over 900 px wide the page is the window's height (`.wrap` 100dvh, grid row minmax(0,1fr),
    `.board` flex 1), no max width. Compact mode under 1440 px wide or 860 px tall; under 720 px tall the header and hints are
    hidden. "Hide panel" (`setSide`, remembered as sdg-side) hides #side; picking a family brings it back.
  - Tested in playwright at 1280x720, 1536x864, 2560x1440: page height = window height, no page scroll, board 552 / 652 / 1266
    px tall. apptest "Steam traps" 149, no errors. apptest "Equipment" reports "items without geometry" for every equipment
    item: its check uses lookup(), which does not build equipment; they draw (symOf).

- TI dimensions on the drawing, 2026-11-19 (Mason: "I have no clue what A, B, C, D and E point to"; mm column removed):
  - Packs hold the TI values (dims) but not where they are measured. `dimSpots(s)` (app.js) uses `s.dimLines` when a pack or
    builder gives them (`{key: [[x, y], [x, y], dir]}`, dir = [dx, dy] outward, false = drawn in place, missing = nearest side if
    the line is near one), else matches each value to the drawing: in-out connection, overall width / height, centreline to top
    / bottom (1 %, 0.8 mm), then chords through the fill polygons at 61 x and 61 y positions, each piece the line crosses plus
    the overall span (0.6 %, 0.5 mm). A spot already used by another dimension of the same value is skipped. Fills with arcs or
    curves (built-in fittings) get no chords: give them dimLines (fitGeom does; the reservoir does).
  - Located 1999 of 2358 table values across all packs. Under 75 %: the pumps (PTF, PTF-TOP, PTF4, PPEC, APT10/14), IBV-C,
    FT450, BPC32Y, the universal trap units and connectors, FIG16L, DCV10, SDCV44, MSC / MSD: their dimensions are to internal
    features or to parts of a view. Chord matches are found by value, so on a busy drawing one can land on the wrong feature
    (PTF D looked doubtful). When a TI is attached again, have the tracer write `dimLines` into each symbol (make_packs `parts()`
    does not pass them yet: add them to the dict it returns) so that product is exact.
  - Overlay: `dimOverlay()` in draw() only (not renderAll), so it never exports. `tiDimItems(items, forReal)`; "Add them as
    dimension lines" makes dim items with `tag` (letter); dimSvg prints "tag = length" for those.
  - Reservoir: vertical taken out (Mason). Old drawings with variant "horizontal" / "vertical" draw as the horizontal one.
  - Flange sizes on the reservoir: Mason said the 3/4" and 2" flanges looked the same. In the app (picker and selected item,
    playwright) they come out at B16.5 Class 150 OD, 98 and 152. Asked him which drawing showed it.

## Conventions the app relies on

- Symbol key: `ID|size|variant`, sizes written like `3/4"` and `1-1/2"`.
- `ports`: inlet first, outlet second. A third port with a direction in degrees is a drain (strainer cap).
- Default color is blue; the app recolors, so packs carry geometry only.
- Flanged products: flange diameter from ASME B16.5 when the TI does not give it. Say so in `note`.

## Editor notes (sticky pipe, drop-inline, assemblies)

- Sticky connections are worked out from positions, not stored links: `takeSnap()` records every product's
  connection points and every pipe's points at each commit/load; `reconnect()` moves pipe ends that were on a
  connection that has since moved. A pipe whose points changed for any other reason is left alone. Tolerance is
  0.6 mm (`CTOL`), so pipe ends must be snapped exactly onto connections (snapping already does this).
- Drop-inline uses the first two ports of a product as in and out. It only offers itself when those two are
  straight through (the line between them is horizontal or vertical in the pack's own coordinates) and the product
  has at most 3 ports. **Keep "in" then "out" as the first two ports in every new pack** so new products get it.
- Pipe joining (2026-11-18, `joinPipes`): a new pipe, a dragged pipe end or a moved pipe that ends on the end of
  exactly one other pipe of the same NPS and schedule is merged into that pipe (it keeps its direction, colour,
  material, label); straight-through points are dropped (`dropStraight`), so a corner gets the pipe tool's bend and a
  straight joint loses its seam. Not joined on a product connection, or where 3+ pipe ends meet. Tees (a pipe ending
  on another's centreline) are left as they are.
- Shift (2026-11-18): drawing a pipe, runs go horizontal / vertical only (`snapPoint(..., hv)`); dragging a pipe end
  keeps it level / plumb with the point next to it; moving anything (one item or a selection) locks to the axis the
  mouse has moved further along, snapping only to connections in line, else the grid along that axis.
- Mirror swaps in and out in place for products whose in and out are level (same y in the pack), so an inline
  product stays on its pipe.
- Assemblies (`sdg-assemblies`) and the clipboard (`sdg-clip`) are in localStorage with positions relative to the
  middle of what was saved. A product missing from the library on paste is skipped with a warning.
- The shortcuts sheet (? key) is built from the KEYS list in app.js. Add a line there whenever a shortcut is added
  to the keydown handler.
- Title block / BOM (`doc.sheet`): `bomRows()` builds the list from the drawing (product name, type and TI come
  from the pack metadata, so give new packs a clear `type`). `sheetGeom()` lays it out from the drawing size and
  `renderSheet()` draws it as part of `renderAll()`, so exports include it. `docBox()` includes the frame;
  `rawBox()` is the drawing alone. Pipe bends from the pipe tool are not items and are not counted.
- Shapes (2026-11-20, `app/shapes.js`, loaded by loader.js before app.js): `type: "shape"` items. Box kinds (rect,
  rbox, ellipse, callout, wisps = flash steam, plume, cloud, drops, water) are placed by centre `x, y` with `w, h, rot`
  (any angle) and `flip`; a callout also has `tail` (drawing coordinates). Path kinds (line, poly) have `pts`, and
  poly has `closed` / `smooth` (Catmull-Rom). Style: `fill` / `stroke` ("" = none), `sw`, `dash`, `op` (whole-shape
  opacity), `z` layer: "back" (under pipes), "pipes" (over pipes, under products), "front" (over everything except
  the title block) — see `renderAll()`. Order within a layer is doc order (Bring to front / Send to back).
  Effects are drawn from w, h and `n` only, never random, so they look the same every redraw. Cloud, plume and a
  filled callout draw outlines at 2x width under the fills, so overlapping pieces read as one outline.
  Handles: `shapeSelSvg` (data-h "0"-"7" resize, "rot", "tail", or point index), `shapeDragHandle` does the maths in
  the shape's own frame (the opposite side stays put). `ui.shape.st` remembers the style per kind for new shapes.
  Clicking Water level or Flash steam onto a pipe fits it in that run's bore (`shapeIntoPipe` in app.js).
  Anything that moves items must handle `pts` (pipes and path shapes) and `tail`; `shiftItem` and `rotateSet` do.
- Background colour (2026-11-20): `doc.style.bg`, applied when the "Background" box is ticked (board and exports).
- Missing products in groups (2026-11-20): `selectIds` drops items that can't be drawn; `hiddenMates` carries them
  along when their group moves, ungroups or is deleted.
- Pipe is always 45 / 90 (2026-11-20, Mason): no Alt free angle any more. `snapPoint` only snaps to a connection or
  pipe end from a previous point when it lies on a 45° direction (`onDir`); otherwise the run stays on its direction.
  Guide lines (`guideSources`): open pipe ends (along the run and square to it), open product connections and the
  draft's own points (level and plumb). The run stops where it crosses one (nearest source wins on a tie) and
  `lastGuide` is drawn orange from the source to the cursor; open pipe ends' runs are drawn faint while the pipe tool
  is on. Dragging a pipe end swings it in 45° steps about the next point; dragging a turn uses `snapCorner` (both runs
  stay 45 / 90). `reconnect`: a 2-point pipe with one end on a moved product keeps its direction (the free end moves
  too) or, held at both ends, gets a square offset (two turns half way). Old drawings with angled runs are untouched.
- Shapes fixes (2026-11-20): a click that wobbles under 8 screen px is a click (usual size); a shape with no fill is
  clickable inside (`data-inner`) but anything underneath wins unless the shape is already selected; Shapes opens a
  hidden side panel.
- Flanges to ASME B16.5 (2026-11-30, Mason: "make sure those are the actual sizes"): `tools/flanges.py` holds the
  B16.5 table for Class 150 / 300 / 600 (OD, tf, raised face, bolt circle, bolts; 125 -> 150 and 250 -> 300) and
  fits every product whose connection names one of those classes (plus FT450 "flanged" = Class 300; skips PTF4,
  PC90, wafer valves). It measures the traced flange from the silhouette going in from each end port (start of the
  flange-sized run, back = first place the height leaves the flange top by 5% / 3 mm), then warps x piecewise:
  face stays, raised face -> B16.5 height if one is drawn, back -> B16.5 thickness incl. face, the difference taken
  from the plain neck (or the body between the flanges). Face to face never changes. The OD is squared to B16.5
  where it was > 2.5 mm out or the traced flange top slopes. It also adds "Flange OD", "Flange thickness incl.
  raised face" and "Bolting" to the product's dimensions.
  Run on built packs (no PDFs needed): `python3 tools/flanges.py` (all) or with pack paths; a second run changes
  nothing (checked). It is also called from `make_packs.parts()`, so a re-trace gets the same flanges.
  First run changed 176 drawings across 18 products; before it, ODs were already right except FTC80 (+4 / +5 mm),
  thicknesses were up to 8 mm out (TD120M, LCV-FL, TDC46M, TD62M-FL, FIG34/36, S5/S6, S4A-FL 150).
- Home button (2026-11-30): `goHome()` in app.js, button #bHome and the H / Home keys: closes dialogs, drops any draft or drag, Select tool, clears the selection, first family (Steam traps), side panel shown and scrolled up, fit. Doesn't change the drawing.
- 45° turns (2026-11-30): R / Rotate = 90°, Shift+R / Shift+click = 45° (`rotate(e)`, `rotateSet(m, deg)`; a dimension that isn't aligned becomes aligned on a 45° group turn). The selected product's panel has an Angle row (#symRot, 0-315° chips; an odd angle from a pipe drop shows as its own chip). Product geometry was already angle-general (symXform, symBox, ports).
- Any angle (2026-11-30): the Angle row also has a box (#symRotVal) taking any angle, wrapped to 0-360 (360 -> 0, -30 -> 330). snapTargets gives a straight-through product's inlet / outlet an outward direction (4th value), so a pipe started there may leave in line with the product at its angle (the extraDir path in snapPoint); later runs are 45 / 90 again.
- Snap and match angle (2026-11-30, Mason: strainer blowdown): `symPortAngles(it)` gives each connection its outward direction in the symbol frame (pack direction, e.g. FIG34 blowdown 46.2°, or along a straight-through product for in / out); `snapTargets` carries the world direction as a 3rd value for product ports and pipe ends. `snapSym` turns the dragged product so its connection faces the target (rot = target + 180 - own, trying flip / no flip, the one nearest the present angle wins), then slides it on. The move handler starts every frame from the product's original rot / flip, so pulling it away restores the angle. Equipment is never turned. Shift-drag (line lock) does not turn.
- U-tube exchanger cutaway (2026-11-30, Mason: "look a little more realistic", fluids coloured, stall): `utube` in
  app/equipment.js now returns `layers` ([colour, path] in drawing order; "metal" = the item colour with its
  gradient) instead of a single fill: metal bodies, fluid spaces, metal over fluid (tubesheet, partition, baffles,
  impingement plate, studs), tube walls, tube bores. `symInner` draws `layers` when present; `layerFill` shades each
  fluid colour top to bottom like the metal. Settings: `fluids` Coloured / Plain, `cond` Normal / Stalled, `lvl` %
  of the inside height (from the bottom) the condensate reaches on the steam side (`clipY` splits a space at the
  level). Steam #ee6b5f, product #5fbf6a, condensate #4c93e2. Old drawings get the defaults (coloured, normal). The
  level is in the exchanger's own frame: right for a horizontal exchanger, not for one turned vertical.

- Views of products, 2026-12-09 (Mason: "not every configuration will just be showing the front view if piping is going
  in different directions"). Started with the general valves (app/valves.js), which are built in code, so every size gets
  them at once:
  - `VIEW` option (front / top / end) on GATE, GLOBE and CV, kept in `it.o` like the other valve options. Old drawings have
    no view and load as front. `desc()` leaves the view out, so the bill of materials puts all views on one line.
  - The builders draw the front view as before, keep their numbers in `g`, and hand off to `handTop` / `handEnd` /
    `cvTop` / `cvEnd`. Front output was checked byte for byte against the previous build (384 symbols, no change).
  - End view: origin at the pipe centre, both ports there (no direction, so no drop-inline; snapping works). Built from
    the inlet: body behind, bonnet and top works, inlet flange (`flangeEnd`: bolt holes straddle the centrelines, as the
    front view's hidden lines) or hex end (`bossEnd`, corner up so it is E high as in the front view) last. Yoke legs lie
    along the pipe, so end on the near leg is one column hiding the gland and stem. Gate bodies and bonnet flanges are
    wider across the pipe (1.1 OD + 40) than along it; globe ones are round. CV positioner shows behind the yoke; its
    tubing and air port are behind the casing and not drawn.
  - Top view: drawn from the lowest part up. Handwheel from above = spokes (3 / 4 / 5 by size) + rim as a ring with a
    hole (`ring`: inner circle wound the other way; `add` takes several polygons). No thin lines in top views: strokes go
    over every fill, and the handwheel covers most of the valve. Flange hidden bolt lines off (`flange(..., hid=false)`).
  - Fittings "Pipe, end on" (PIPEEND): OD circle, dot toward / cross away, both ports at the centre, `nobom`.
  - Tests: every valve, size, end, option and view built in the page (1,152 symbols, no errors); top view drops into a pipe
    and cuts it, end view does not; pipe end snaps onto the end view point and a pipe on it follows when the valve moves.
  - Next: views for traced packs. Needs an app change (a View row for packs: symbols keyed product|size|variant|view, or
    views as their own packs) and a source drawing per view: Spirax CAD zips (front / top / left DWG) first, TI end or plan
    views where the sheet has them (PPEC plan, FTC62 / FTC80 end, APT14 side).

- Top and side views for traced packs, 2026-12-09 (Mason resent the CAD zips: USM90, UTDS90, UTDS46M, UTDS46M_WITH_BDV2,
  UFT14, UFT32, PC4000; UTD52L was not in this batch, so it is still front only).
  - The DWGs are now kept in tools/cad/dwg/<zip name>/ (not deployed: .vercelignore drops tools). Convert with LibreDWG as
    above; the build took about 8 min on 2 cores.
  - Pack format: product.views = ["front", "top", "side"]; the other views' symbols are keyed "ID|size|variant|view". The
    app (symKey, prodOf, the #views chip row, it.view) falls back to the first view for an item with no view or one the
    product lacks. make_packs builds the extra views for any universal.DATA / connectors.DATA entry with "views".
  - Side = the CAD "left" DWG. Third-angle projection, same as the front: what faces you in the front view is at the
    BOTTOM of the top view and on the RIGHT of the side view. So the trap units' connector side is bottom / right, and the
    PC4000's trap face (its back) is top / left; a trap snapped there lines up as in the real assembly.
  - Trap unit port: the outer face of the flange stack (the 67 / 66.5 plates) on the spigot axis, with a direction out of
    the trap (top 90, side 0). Spigot and connector bolts stick out past it; the PC4000 trap point is "behind", so the
    connector covers them. Origins in universal.py (`_cadview`), PC4000 in connectors.py (`_pccadview`): trap face 23.01
    from the pipe axis, top view ports in (0, 0), out (124, 0), trap (62, -23.01, 270); side view in = out = (0, 0), trap
    (-23.01, 0, 180). DN20 CAD used for both sizes. `parts()` now passes a third port value (direction) through for any port.
  - Checks: front symbols of all seven packs identical to before. Pair test (/home/claude/work/pairview.py style): UFT32,
    UFT14HC, UTDS46M, UTDS46M BDV2 put 2-3 mm off the PC4000 trap point in each view snap with 0.000 error, no turn, drawn
    behind. PC4000 top view dropped into pipes drawn both ways (in upstream, flipped on the reversed pipe); side view does
    not drop inline. USM90 / UTDS90 top and side are standalone (the PC90 has no CAD views). apptest "Pipeline connectors"
    and "Steam traps": no errors.
  - Still front only: UTD52L (resend its DWGs), PC90 / PC90-BW and the UPC connectors (no CAD; a trap's top / side view has
    nothing to snap to on those yet), and every TI-traced product.
  - PC4000 handwheels see-through (Mason: "grey all the way through"): `assemble(..., holes=[points])` in ti_trace.py cuts
    the enclosed areas round those points out of the silhouette and writes them as holes (wound the other way, so the
    app's nonzero fill leaves them empty; RETR_CCOMP). Without holes it works as before, so no other pack changed.
    `_finish(..., holes=)` passes them on. PC4000 points are in `PC_HOLES` (connectors.py): front 2 per wheel (the outer
    sectors; the inner ones have the valve body behind them and stay filled), side 2, top 4 slivers. To find points for
    another product: number the enclosed areas (/home/claude/work/regions.py: wall image as assemble builds it, connected
    components, the most interior pixel of each) and pick the ones that are air. A point on a line raises an error.
  - Floating blowdown valve on the PC4000 side view (Mason): the left DWG has the left edge of the blowdown valve neck
    drawn twice; cad_extract joined the two copies into a there-and-back chain that simplified to a point, so the outline
    had a gap and the silhouette fill leaked round the neck. cad_extract.py now keeps one copy of a repeated line. All
    top / side JSONs re-extracted with it; the front JSONs were left as they were (their packs are unchanged). Check for
    this kind of leak by eye on a large render: an island count does not catch it (the part is still joined).
