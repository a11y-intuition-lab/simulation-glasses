#!/usr/bin/env python3
"""Generate the 3D-printable frame for the A11y Simulation Glasses.

The frame holds one insert (see booklet-3d.html) in a slot on the back of the
front: the insert slides down from the top, tab up. All sizes are in mm and
match the paper frame and the inserts in assets/glasses.js.

    python3 3d/make_frame.py

writes 3d/frame-front.stl, 3d/arm.stl (print two) and 3d/models.js (the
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
from shapely.geometry import Polygon, box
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
GAP = 0.6            # slot height for the insert (film/paper is about 0.1 mm)
CLEAR = 0.3          # clearance around the insert in the slot
WALL = 2.0           # width of the slot walls
LIP = 1.2            # thickness of the lip that holds the insert
LIP_OVER = 2.0       # how far the lip reaches over the insert edge (< INNLEGG_MARG)
FRONT_HB = 73        # half width of the 3D front (paper front is 70; wider for the arm sockets)
CORNER = 5           # corner radius of the front
NOSE_PAD = 2.4       # width of the extra nose support band
NOSE_PAD_H = 7.0     # how far the nose support reaches back from the plate
ARM_T = 3.0          # arm thickness
ARM_Y = -4           # height of the arm hinge (y, negative is up)
SOCKET_W = 9         # socket block width (x)
SOCKET_DEPTH = 12    # socket block height above the plate
SLOT_FIT = 0.3       # extra room in the arm slot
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
    hh = RAMME_HOYDE / 2
    return rrect(0, 0, 2 * FRONT_HB, RAMME_HOYDE, CORNER).difference(nose_notch(hh))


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
    walls = walls.intersection(fr)
    lip = insert_shape(CLEAR + WALL).difference(insert_shape(-LIP_OVER)).difference(top_open)
    lip = lip.union(walls).intersection(fr).difference(openings().buffer(0.5))

    # Nose support: a band along the nose curve reaching back from the plate,
    # kept clear of the insert slot
    notch = nose_notch(hh)
    pad = notch.buffer(NOSE_PAD, quad_segs=SEG).difference(notch).intersection(fr)
    pad = pad.difference(insert_shape(CLEAR + 0.5)).difference(openings())

    body = slab(plate, 0, PLATE)
    body += slab(walls, PLATE, PLATE + GAP)
    body += slab(lip, PLATE + GAP, PLATE + GAP + LIP)
    body += slab(pad, PLATE, PLATE + NOSE_PAD_H)

    # Arm sockets: a block at each end with a slot open to the back
    for s in (-1, 1):
        xa, xb = sorted((s * (FRONT_HB - SOCKET_W), s * FRONT_HB))
        blk = box(xa, ARM_Y - 10, xb, ARM_Y + 10).intersection(fr)
        body += slab(blk, PLATE, PLATE + SOCKET_DEPTH)
        xc = s * (FRONT_HB - SOCKET_W / 2)
        slot = box(xc - (ARM_T + SLOT_FIT) / 2, ARM_Y - 8 - SLOT_FIT / 2,
                   xc + (ARM_T + SLOT_FIT) / 2, ARM_Y + 8 + SLOT_FIT / 2)
        body -= slab(slot, PLATE + 2, PLATE + SOCKET_DEPTH + 1)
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


def arm():
    return slab(arm_polygon(), 0, ARM_T)


def to_trimesh(m):
    mesh = m.to_mesh()
    return trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3],
                           faces=np.asarray(mesh.tri_verts), process=True)


def assembled(fr, ar):
    """Arms placed in the sockets, for the viewer only."""
    parts = [fr]
    for s in (-1, 1):
        xc = s * (FRONT_HB - SOCKET_W / 2)
        a = to_trimesh(ar)
        # arm drawn in x (length) / y (height, down) / z (thickness):
        # length -> +z (backwards), height -> -y, thickness -> x
        rot = np.array([[0, 0, 1, 0], [0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1]], dtype=float)
        a.apply_transform(rot)
        a.apply_translation((xc - ARM_T / 2, -ARM_Y, PLATE + 2))
        parts.append(a)
    return trimesh.util.concatenate([to_trimesh(fr)] + parts[1:])


def pack(mesh):
    v = mesh.vertices.astype(np.float32)
    f = mesh.faces.astype(np.uint32)
    return {"v": base64.b64encode(v.tobytes()).decode(), "f": base64.b64encode(f.tobytes()).decode(),
            "bounds": mesh.bounds.round(2).tolist()}


def main():
    fr, ar = front(), arm()
    for name, man in (("frame-front", fr), ("arm", ar)):
        t = to_trimesh(man)
        assert t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")
    models = {"assembled": pack(assembled(fr, ar)), "front": pack(to_trimesh(fr)), "arm": pack(to_trimesh(ar))}
    (HERE / "models.js").write_text(
        "// Generated by make_frame.py. Do not edit.\nwindow.GLASSES_MODELS = " + json.dumps(models) + ";\n")
    print("models.js written")


if __name__ == "__main__":
    main()
