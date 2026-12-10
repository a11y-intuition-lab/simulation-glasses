#!/usr/bin/env python3
"""Generate the 3D-printable frame for the A11y Simulation Glasses.

The frame holds one insert (see booklet-3d.html) in a slot on the back of the
front: the insert slides down from the top, tab up. All sizes are in mm and
match the paper frame and the inserts in assets/glasses.js.

    python3 3d/make_frame.py

writes 3d/frame-front.stl, 3d/arm-left.stl, 3d/arm-right.stl and 3d/models.js (the
meshes for the viewer, 3d/index.html). Needs numpy, shapely, manifold3d and
trimesh (pip install numpy shapely manifold3d trimesh).

Print: front face down, arms flat. No supports. PLA or PETG, 0.2 mm layers.
"""
import base64
import json
import math
from pathlib import Path

import numpy as np
import trimesh
from manifold3d import CrossSection, FillRule, Manifold
from shapely.geometry import Point, Polygon, box
from shapely.affinity import translate
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent

# ---- Shared with assets/glasses.js (keep in step) --------------------------
APNING = dict(b=48, h=34, r=9)          # lens opening
RAMME_BRO = 20                          # bridge between the openings
RAMME_HOYDE = 48                        # front height
INNLEGG_MARG = 3                        # insert margin around the openings
INNLEGG = dict(b=RAMME_BRO + 2 * APNING["b"] + 2 * INNLEGG_MARG,   # 122
               h=APNING["h"] + 2 * INNLEGG_MARG,                    # 40
               r=APNING["r"] + INNLEGG_MARG, broH=10, broR=2)
ARM_STI = [  # the paper arm outline, same as ARM_STI in glasses.js
    ("M", (0, -8)), ("L", (12, -8)), ("L", (110, -5)),
    ("C", (138, -5), (150, 8), (152, 24)), ("L", (142, 27)),
    ("C", (140, 12), (130, 5), (110, 5)), ("L", (12, 8)), ("L", (0, 8)),
]

# ---- Print parameters (adjust to your printer) ------------------------------
PLATE = 2.0          # thickness of the front plate
GAP = 0.8            # slot height for the insert (film/paper is about 0.1 mm)
CLEAR = 0.3          # clearance around the insert in the slot
WALL = 2.0           # width of the slot walls
LIP = 1.2            # thickness of the lip that holds the insert
LIP_OVER = 1.5       # how far the lip reaches over the insert edge (< INNLEGG_MARG)
FRONT_HB = 73        # half width of the 3D front, out to the hinge ears
RIM = 1.5            # extra rim outside the slot walls
EAR_W = 14           # width of the hinge ear at each end
NOSE_PAD = 2.4       # width of the extra nose support band
NOSE_PAD_H = 7.0     # how far the nose support reaches back from the plate
ARM_T = 3.0          # arm thickness
ARM_Y = -4           # height of the hinge centre (y, negative is up)
# Click hinge: a bar on the front, a C-clip on the arm that snaps over it
BAR_R = 1.6          # bar radius (3.2 mm bar)
CLIP_R = 3.2         # outer radius of the clip; the clip is 2 * CLIP_R thick
HOLE_R = 1.75        # hole in the clip (bar + 0.15 mm all round)
CLIP_OPEN = 2.7      # clip opening, smaller than the bar so it snaps on
CLIP_H = 13.4        # clip height
HINGE_GAP = 0.3      # play between the clip and the lugs above and below it
LUG = 3.0            # thickness of the lugs that carry the bar
BAR_BACK = 5.5       # bar centre behind the back of the plate
SEG = 24             # segments per quarter circle / curve


def bezier(p0, p1, p2, p3, n=SEG):
    t = np.linspace(0, 1, n + 1)[1:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return list(map(tuple, (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3))


def rrect(cx, cy, b, h, r):
    return box(cx - b / 2 + r, cy - h / 2 + r, cx + b / 2 - r, cy + h / 2 - r).buffer(r, quad_segs=SEG)


def nose_notch(yb):
    """The frame's nose curve (neseKurve in glasses.js) closed below yb."""
    pts = [(9, yb)] + bezier((9, yb), (8, yb - 5), (4, yb - 12), (0, yb - 12)) \
        + bezier((0, yb - 12), (-4, yb - 12), (-8, yb - 5), (-9, yb))
    return Polygon(pts + [(-9, yb + 5), (9, yb + 5)])


def insert_shape(grow=0.0):
    """The insert outline without its tab (innleggKant in glasses.js), grown by `grow`."""
    b, h, r = INNLEGG["b"], INNLEGG["h"], INNLEGG["r"]
    hb, hh = b / 2, h / 2
    ix = RAMME_BRO / 2 - INNLEGG_MARG
    apx = RAMME_BRO / 2 + APNING["b"] / 2
    lens_b = APNING["b"] + 2 * INNLEGG_MARG
    lenses = [rrect(s * apx, 0, lens_b, h, r) for s in (-1, 1)]
    strip = box(-ix - 1, -hh, ix + 1, -hh + INNLEGG["broH"])
    shape = unary_union(lenses + [strip])
    # fillets where the strip meets the lens areas
    shape = shape.buffer(INNLEGG["broR"], quad_segs=SEG).buffer(-INNLEGG["broR"], quad_segs=SEG)
    return shape.buffer(grow, quad_segs=SEG) if grow else shape


def openings():
    apx = RAMME_BRO / 2 + APNING["b"] / 2
    return unary_union([rrect(s * apx, 0, APNING["b"], APNING["h"], APNING["r"]) for s in (-1, 1)])


def front_outline():
    """Follows the insert: round lens rims joined by a bridge along the top,
    with a small ear at each end for the hinge."""
    rim = insert_shape(CLEAR + WALL + RIM)
    half = CLIP_H / 2 + HINGE_GAP + LUG
    ears = [rrect(s * (FRONT_HB - EAR_W / 2), ARM_Y, EAR_W, 2 * half + 2, 2.5) for s in (-1, 1)]
    out = unary_union([rim] + ears)
    return out.buffer(3, quad_segs=SEG).buffer(-3, quad_segs=SEG)   # soften the joins


def to_cs(poly):
    """shapely (y down) -> manifold CrossSection (y up)."""
    polys = poly.geoms if poly.geom_type == "MultiPolygon" else [poly]
    contours = []
    for p in polys:
        if p.is_empty:
            continue
        contours.append([(x, -y) for x, y in list(p.exterior.coords)[:-1]])
        for hole in p.interiors:
            contours.append([(x, -y) for x, y in list(hole.coords)[:-1]])
    return CrossSection([np.array(c) for c in contours], FillRule.EvenOdd)


def slab(poly, z0, z1):
    return Manifold.extrude(to_cs(poly), z1 - z0).translate((0, 0, z0))


def front():
    hh = RAMME_HOYDE / 2
    fr = front_outline()
    plate = fr.difference(openings())

    # Slot: walls round the insert, a lip over its edge, open at the top
    ins_c = insert_shape(CLEAR)
    top_open = box(-FRONT_HB + WALL + 2, -hh - 1, FRONT_HB - WALL - 2, -INNLEGG["h"] / 2 + 1.5)
    walls = insert_shape(CLEAR + WALL).difference(ins_c).difference(top_open)
    # outer walls run up to the top edge to guide the insert in
    hb_i = INNLEGG["b"] / 2
    for s in (-1, 1):
        x0, x1 = sorted((s * (hb_i + CLEAR), s * (hb_i + CLEAR + WALL)))
        walls = walls.union(box(x0, -hh, x1, 0))
    # keep the whole path of the insert clear, from above the frame down to
    # where it stops (the round top corners would otherwise catch on the walls)
    path = unary_union([translate(ins_c, 0, -0.25 * k) for k in range(0, 200)])
    walls = walls.difference(path).intersection(fr)
    lip = insert_shape(CLEAR + WALL).difference(insert_shape(-LIP_OVER)).difference(top_open)
    lip = lip.union(walls).intersection(fr).difference(openings().buffer(0.5))

    # Nose support: a band along the underside of the bridge, reaching back
    # from the plate, kept clear of the insert slot
    nose = box(-RAMME_BRO, -INNLEGG["h"] / 2 + INNLEGG["broH"] - 4, RAMME_BRO, hh + 1)
    pad = fr.difference(fr.buffer(-NOSE_PAD, quad_segs=SEG)).intersection(nose)
    pad = pad.difference(insert_shape(CLEAR + 0.5)).difference(openings())

    body = slab(plate, 0, PLATE)
    body += slab(walls, PLATE, PLATE + GAP)
    body += slab(lip, PLATE + GAP, PLATE + GAP + LIP)
    body += slab(pad, PLATE, PLATE + NOSE_PAD_H)

    # Hinges: two lugs at each end carry a bar; a low stop block in front of
    # the clip stops the arm from opening past straight
    bz = PLATE + BAR_BACK
    for sd in (-1, 1):
        x0 = sd * (FRONT_HB - CLIP_R)
        xa, xb = sorted((x0 - sd * CLIP_R, sd * FRONT_HB))
        half = CLIP_H / 2 + HINGE_GAP
        for y0, y1 in ((ARM_Y - half - LUG, ARM_Y - half), (ARM_Y + half, ARM_Y + half + LUG)):
            body += slab(box(xa, y0, xb, y1).intersection(fr), PLATE, bz + BAR_R + 1.2)
        sa, sb = sorted((x0, sd * FRONT_HB))
        body += slab(box(sa, ARM_Y - half, sb, ARM_Y + half), PLATE, bz - CLIP_R - 0.25)
        bar = Manifold.cylinder(CLIP_H + 2 * HINGE_GAP + 2 * LUG - 0.2, BAR_R, BAR_R, 48, True)
        body += bar.rotate((90, 0, 0)).translate((x0, -ARM_Y, bz))
    return body


def arm_polygon():
    pts, cur = [], None
    for cmd, *ps in ARM_STI:
        if cmd in ("M", "L"):
            cur = ps[0]
            pts.append(cur)
        else:
            pts += bezier(cur, *ps)
            cur = ps[-1]
    return Polygon(pts)


def clip_profile():
    """The clip seen along the hinge axis: x = along the arm (0 = front end),
    z = across the arm (0 = outer side, where the arm lies; the opening faces
    inwards). The inner front corner is round so the arm can fold in; the
    square outer front corner meets the stop block when the arm is open."""
    c = CLIP_R
    body = unary_union([Point(c, c).buffer(c, quad_segs=SEG), box(c, 0, 2 * c, 2 * c), box(0, 0, 2 * c, c)])
    return body.difference(Point(c, c).buffer(HOLE_R, quad_segs=SEG)) \
               .difference(box(c - CLIP_OPEN / 2, c, c + CLIP_OPEN / 2, 2 * c + 1))


def arm():
    """One arm as printed, flat, clip opening up. This is the right arm; the
    left arm is its mirror image. The arm lies on the outside of the hinge."""
    reach = 2 * CLIP_R + 6          # keep the arm low near the hinge so it clears the lugs
    poly = arm_polygon().difference(box(-1, -30, reach, -CLIP_H / 2)).difference(box(-1, CLIP_H / 2, reach, 30))
    poly = poly.difference(box(-1, -30, 2 * CLIP_R - 0.01, 30))
    flat = slab(poly, 0, ARM_T)
    prof = clip_profile()
    cs = CrossSection([np.array(list(prof.exterior.coords)[:-1])] +
                      [np.array(list(h.coords)[:-1]) for h in prof.interiors], FillRule.EvenOdd)
    # extrude the profile along the hinge axis (the arm's height, y)
    clip = Manifold.extrude(cs, CLIP_H).rotate((90, 0, 0)).translate((0, CLIP_H / 2, 0))
    return flat + clip


def to_trimesh(m):
    mesh = m.to_mesh()
    return trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3],
                           faces=np.asarray(mesh.tri_verts), process=False)


def assembled(fr, ar):
    """The arms clipped on the bars, open, for the viewer only."""
    bz = PLATE + BAR_BACK
    a = to_trimesh(ar)
    # print frame -> worn: x (along arm) -> z (backwards), z (across) -> x (inwards), y stays
    m = np.array([[0, 0, -1, FRONT_HB], [0, 1, 0, -ARM_Y], [1, 0, 0, bz - CLIP_R], [0, 0, 0, 1]], float)
    right = a.copy(); right.apply_transform(m)
    left = right.copy(); left.apply_transform(np.diag([-1.0, 1, 1, 1]))
    return trimesh.util.concatenate([to_trimesh(fr), right, left])


def pack(mesh):
    v = mesh.vertices.astype(np.float32)
    f = mesh.faces.astype(np.uint32)
    return {"v": base64.b64encode(v.tobytes()).decode(), "f": base64.b64encode(f.tobytes()).decode(),
            "bounds": mesh.bounds.round(2).tolist()}


def main():
    fr, ar = front(), arm()
    for name, man in (("frame-front", fr), ("arm-right", ar), ("arm-left", ar.mirror((0, 1, 0)))):
        t = to_trimesh(man)
        assert man.status().name == "NoError" and man.genus() >= 0 and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")
    models = {"assembled": pack(assembled(fr, ar)), "front": pack(to_trimesh(fr)), "arm": pack(to_trimesh(ar))}
    (HERE / "models.js").write_text(
        "// Generated by make_frame.py. Do not edit.\nwindow.GLASSES_MODELS = " + json.dumps(models) + ";\n")
    print("models.js written")


if __name__ == "__main__":
    main()
