#!/usr/bin/env python3
"""Generate the 3D-printable frame for the A11y Simulation Glasses.

The frame holds one insert (see booklet-3d.html) in a slot on the back of the
front: the insert slides down from the top, tab up. All sizes are in mm and
match the paper frame and the inserts in assets/glasses.js.

    python3 3d/make_frame.py

writes 3d/frame-front.stl, 3d/frame-slot.stl, 3d/arm-left.stl, 3d/arm-right.stl and 3d/models.js (the
meshes for the viewer, 3d/index.html). Needs numpy, shapely, manifold3d and
trimesh (pip install numpy shapely manifold3d trimesh).

Print: frame face down, slot pieces lip down, arms flat. No supports. PLA or PETG, 0.2 mm layers.
"""
import base64
import json
import math
from pathlib import Path

import numpy as np
import trimesh
from manifold3d import CrossSection, FillRule, Manifold
from shapely.geometry import Point, Polygon, box
from shapely.affinity import rotate, translate
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent

# ---- Shared with assets/glasses.js (keep in step) --------------------------
APNING = dict(b=48, h=34, r=9)          # lens opening
RAMME_BRO = 20                          # bridge between the openings
RAMME_HOYDE = 48                        # front height
INNLEGG_MARG = 3                        # insert margin around the openings
INNLEGG_SIDE = 4.5                      # larger margin at the outer sides
INNLEGG_NESE = 0.5                      # smaller margin on the nose side
INNLEGG = dict(b=RAMME_BRO + 2 * APNING["b"] + 2 * INNLEGG_SIDE,   # 125
               h=APNING["h"] + 2 * INNLEGG_MARG,                    # 40
               r=APNING["r"] + INNLEGG_MARG, broH=10, broR=2,
               flikB=20, flikH=16)                                # grip tab
ARM_STI = [  # the paper arm outline, same as ARM_STI in glasses.js
    ("M", (0, -8)), ("L", (12, -8)), ("L", (110, -5)),
    ("C", (138, -5), (150, 8), (152, 24)), ("L", (142, 27)),
    ("C", (140, 12), (130, 5), (110, 5)), ("L", (12, 8)), ("L", (0, 8)),
]

# ---- Print parameters (adjust to your printer) ------------------------------
# The front is two parts: the frame plate, and the slot pieces (walls + lip)
# that sit on its back. Each prints flat with no overhang. Total 4 mm.
PLATE = 2.4          # thickness of the frame plate
GAP = 0.4            # slot height for the insert (film/paper is about 0.1 mm)
CLEAR = 0.3          # clearance around the insert in the slot
WALL = 2.0           # width of the slot walls
LIP = 1.2            # thickness of the lip that holds the insert
PIN_R = 1.0          # pins on the frame that locate the slot pieces
PIN_FIT = 0.15       # extra radius of the holes for the pins
BORDER = 1.2         # raised border on the frame that the slot pieces fit inside
BORDER_FIT = 0.15    # play between the border and the slot pieces
LIP_OVER = 1.5       # how far the lip reaches over the insert edge (< INNLEGG_MARG)
FRONT_HB = 73        # half width of the 3D front, out to the hinge ears
RIM = 1.5            # extra rim outside the slot walls
EAR_W = 14           # width of the hinge ear at each end
NOSE_W = 15          # width of the nose opening at its narrowest (glasses: 14-24 mm)
NOSE_FLARE = 2       # how much wider the nose opening is at the bottom edge
NOSE_PAD = 2.4       # width of the extra nose support band
NOSE_PAD_H = 7.0     # how far the nose support reaches back from the plate
ARM_T = 2.0          # arm thickness
TILT = 5             # arms angle down from the front by this much (pantoscopic tilt, degrees)
ARM_Y = -4           # height of the hinge centre (y, negative is up)
# Click hinge: a bar on the front, a C-clip on the arm that snaps over it
BAR_R = 1.6          # bar radius (3.2 mm bar)
CLIP_R = 3.2         # outer radius of the clip; the clip is 2 * CLIP_R thick
HOLE_R = 1.75        # hole in the clip (bar + 0.15 mm all round)
CLIP_OPEN = 2.7      # clip opening, smaller than the bar so it snaps on
CLIP_H = 13.4        # clip height
HINGE_GAP = 0.3      # play between the clip and the lugs above and below it
LUG = 3.0            # thickness of the lugs that carry the bar
BAR_BACK = 6.5       # bar centre behind the back of the plate, far enough that a
                     # folded arm passes behind the nose support
FOLD_STEP = ARM_T + 0.6   # the other hinge sits this much further back, so its
                          # arm folds over the first one
# Optional shield: a wall round the frame that blocks the view outside the lenses
SH_CLEAR = 0.2       # play between the frame edge and the shield wall
SH_WALL = 1.6        # shield wall thickness
SH_LIP = 1.2         # front lip that rests on the frame's front face
SH_LIP_IN = 2.0      # how far the lip reaches in over the frame rim
SH_SLIT = (PLATE - 0.6, PLATE + GAP + 0.8)   # the slit for the inserts in the shield's top wall (z)
# how far the shield reaches back: one smooth curve along the top and one along
# the bottom, from the middle out to the sides. It rises steeply near the corners
# and flattens towards the middle (a superellipse: 2 is a quarter ellipse, closer
# to 1 is straighter). (depth in the middle, where the curve starts, exponent)
SH_SNAP = 0.35       # how far the snap hooks reach in behind the front plate
SH_CORNER = 5        # extra depth at the top and bottom near the corners
SH_CORNER_X = (34, 58)   # ... growing from nothing over the eyes to full here
SH_SIDE = 45         # depth at the sides
SH_SIDE_X = 74       # ... reached here, at the ends of the front
SH_TOP = (10, 0, 2.0)       # 10 mm over the nose
SH_BOTTOM = (PLATE + NOSE_PAD_H, 0, 2.0)   # as deep as the nose support beside the nose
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
    ix = RAMME_BRO / 2 - INNLEGG_NESE
    lenses = [rrect(s * (ix + hb) / 2, 0, hb - ix, h, r) for s in (-1, 1)]
    strip = box(-ix - 1, -hh, ix + 1, -hh + INNLEGG["broH"])
    shape = unary_union(lenses + [strip])
    # fillets where the strip meets the lens areas
    shape = shape.buffer(INNLEGG["broR"], quad_segs=SEG).buffer(-INNLEGG["broR"], quad_segs=SEG)
    return shape.buffer(grow, quad_segs=SEG) if grow else shape


def openings():
    apx = RAMME_BRO / 2 + APNING["b"] / 2
    return unary_union([rrect(s * apx, 0, APNING["b"], APNING["h"], APNING["r"]) for s in (-1, 1)])


def bridge_top():
    """Fills the dip between the lens areas so the top edge runs straight over the bridge."""
    top = -INNLEGG["h"] / 2 - (CLEAR + WALL + RIM)
    return box(-RAMME_BRO - 2, top, RAMME_BRO + 2, -INNLEGG["h"] / 2 + INNLEGG["broH"])


def front_outline():
    """Follows the insert: round lens rims joined by a bridge along the top,
    with a small ear at each end for the hinge."""
    rim = insert_shape(CLEAR + WALL + RIM)
    half = CLIP_H / 2 + HINGE_GAP + LUG
    ears = [rrect(s * (FRONT_HB - EAR_W / 2), ARM_Y, EAR_W, 2 * half + 2, 2.5) for s in (-1, 1)]
    out = unary_union([rim, bridge_top()] + ears)
    out = out.buffer(3, quad_segs=SEG).buffer(-3, quad_segs=SEG)   # soften the joins
    return out.difference(nose_opening())


def nose_opening():
    """U-shaped opening under the bridge: NOSE_W wide at the top of the U,
    widening towards the bottom edge."""
    w = NOSE_W / 2
    y0 = -INNLEGG["h"] / 2 + INNLEGG["broH"] + CLEAR + WALL + RIM + w   # centre of the round top
    yb = RAMME_HOYDE / 2 + 1
    return unary_union([Point(0, y0).buffer(w, quad_segs=SEG),
                        Polygon([(-w, y0), (w, y0), (w + NOSE_FLARE / 2, yb), (-w - NOSE_FLARE / 2, yb)])])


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


def front(hinges=True):
    """Returns (frame, slot), both in place as worn: z = 0 is the front face,
    the slot pieces sit on the back of the plate. hinges=False leaves out the
    hinges (v2 puts them on the shield instead)."""
    hh = RAMME_HOYDE / 2
    fr = front_outline()

    # Nose support: a band along the underside of the bridge, reaching back
    # from the plate, kept clear of the insert slot
    nose = box(-RAMME_BRO, -INNLEGG["h"] / 2 + INNLEGG["broH"] - 4, RAMME_BRO, hh + 1)
    pad = fr.difference(fr.buffer(-NOSE_PAD, quad_segs=SEG)).intersection(nose)
    pad = pad.difference(insert_shape(CLEAR + 0.5)).difference(openings())

    # Slot pieces: walls round the insert and a lip over its edge. Nothing at
    # the top middle, and the whole path of the insert is kept clear, from
    # above the frame down to where it stops.
    ins_c = insert_shape(CLEAR)
    rim = insert_shape(CLEAR + WALL + RIM).union(bridge_top()).intersection(fr)
    centre = box(-RAMME_BRO / 2 - 4, -hh - 1, RAMME_BRO / 2 + 4, -INNLEGG["h"] / 2 + INNLEGG["broH"] + 3)
    keep_out = centre.union(pad.buffer(0.3, quad_segs=SEG))
    path = unary_union([translate(ins_c, 0, -0.25 * k) for k in range(0, 200)])
    # a raised border round the outside of the frame holds the slot pieces in place
    border = fr.difference(fr.buffer(-BORDER, quad_segs=SEG)).intersection(insert_shape(CLEAR + WALL + RIM + 0.5))
    border = border.difference(path).difference(keep_out)
    border = unary_union([g for g in getattr(border, "geoms", [border]) if g.area > 2])
    inside = rim.difference(border.buffer(BORDER_FIT, quad_segs=SEG))
    walls = inside.difference(path).difference(keep_out)
    # the lip follows the openings 0.5 mm out, but goes right up to them beside the
    # nose, where there is little room between the opening and the nose support
    near_nose = box(-RAMME_BRO / 2 - 6, -INNLEGG["h"] / 2 + INNLEGG["broH"], RAMME_BRO / 2 + 6, hh + 1)
    keep_view = openings().buffer(0.5, quad_segs=SEG).difference(near_nose).union(openings())
    lip = inside.difference(keep_view).difference(pad.buffer(0.15, quad_segs=SEG))
    # join the two halves with a band down the bridge to the nose root, where it
    # meets the nose support. It stays out of the lens openings. Over the insert it
    # is in the lip layer only, so the insert slides in underneath; below the
    # insert it is full depth.
    ap_top = -APNING["h"] / 2
    band = inside.intersection(unary_union([box(-FRONT_HB - 1, -hh - 1, FRONT_HB + 1, ap_top - 0.5),
                                            box(-RAMME_BRO / 2, -hh - 1, RAMME_BRO / 2, hh)]))
    band = band.difference(openings().buffer(0.5, quad_segs=SEG)).difference(pad.buffer(0.3, quad_segs=SEG))
    band = band.difference(border.buffer(BORDER_FIT, quad_segs=SEG))
    lip = lip.union(band)
    walls = walls.union(band.difference(path))
    hb_i = INNLEGG["b"] / 2
    yb = INNLEGG["h"] / 2 + CLEAR + 2.0
    pins = [Point(sd * x, y) for sd in (-1, 1) for x, y in ((hb_i + CLEAR + 1.8, 0), (22, yb), (46, yb))]
    holes = unary_union([p.buffer(PIN_R + PIN_FIT, quad_segs=SEG) for p in pins])
    slot = slab(walls.difference(holes), PLATE, PLATE + GAP) + slab(lip.difference(holes), PLATE + GAP, PLATE + GAP + LIP)

    body = slab(fr.difference(openings()), 0, PLATE)
    body += slab(pad, PLATE, PLATE + NOSE_PAD_H)
    body += slab(unary_union([p.buffer(PIN_R, quad_segs=SEG) for p in pins]), PLATE, PLATE + GAP + LIP - 0.1)
    body += slab(border, PLATE, PLATE + GAP + LIP)

    # Hinges: two lugs at each end carry a bar; a low stop block in front of
    # the clip stops the arm from opening past straight
    for sd in ((-1, 1) if hinges else ()):
        bz = bar_z(sd)
        x0 = sd * (FRONT_HB - CLIP_R)
        xa, xb = sorted((x0 - sd * CLIP_R, sd * FRONT_HB))
        half = CLIP_H / 2 + HINGE_GAP
        for y0, y1 in ((ARM_Y - half - LUG, ARM_Y - half), (ARM_Y + half, ARM_Y + half + LUG)):
            body += slab(box(xa, y0, xb, y1).intersection(fr), PLATE, bz + BAR_R + 1.2)
        sa, sb = sorted((x0, sd * FRONT_HB))
        body += slab(box(sa, ARM_Y - half, sb, ARM_Y + half), PLATE, bz - CLIP_R - 0.25)
        bar = Manifold.cylinder(CLIP_H + 2 * HINGE_GAP + 2 * LUG - 0.2, BAR_R, BAR_R, 48, True)
        body += bar.rotate((90, 0, 0)).translate((x0, -ARM_Y, bz))
    return body, slot


def depth_profile(d0, x0, n, steps=120):
    """(x, depth) across the whole width, left to right, for one shield curve."""
    xs = np.linspace(0, 80, steps * 2 + 1)
    t = np.clip((xs - x0) / (SH_SIDE_X - x0), 0, 1)
    ds = d0 + (SH_SIDE - d0) * (1 - (1 - t ** n) ** (1 / n))
    # reach further back towards the face near the corners, the sides stay as they are
    c = np.clip((xs - SH_CORNER_X[0]) / (SH_CORNER_X[1] - SH_CORNER_X[0]), 0, 1)
    ds = np.minimum(SH_SIDE, ds + SH_CORNER * c * c * (3 - 2 * c))
    return [(-x, d) for x, d in zip(xs[::-1], ds[::-1])] + [(x, d) for x, d in zip(xs[1:], ds[1:])]


def shield_outline():
    """The frame outline the shield fits round: the front with the nose filled in."""
    bottom = INNLEGG["h"] / 2 + CLEAR + WALL + RIM
    outline = unary_union([front_outline(), nose_opening().intersection(box(-30, -30, 30, bottom))])
    return outline.buffer(1, quad_segs=SEG).buffer(-1, quad_segs=SEG)


def insert_way_out():
    """Where an insert and its tab pass on the way up and out of the slot."""
    ih = INNLEGG["h"] / 2
    fb = INNLEGG["flikB"] / 2
    tab = box(-fb, -ih - INNLEGG["flikH"], fb, -ih + 1)   # the grip tab (flikB, flikH in glasses.js)
    ins = unary_union([insert_shape(CLEAR), tab]).buffer(SH_CLEAR + 0.3, quad_segs=SEG)
    return unary_union([translate(ins, 0, -1.0 * k) for k in range(0, 61)])


def snap_catches(sd):
    """The shield's snap catches on side sd: small hooks on the inside of the
    shield's top and bottom wall by the hinge ear. Putting the shield on, the
    frame goes in through the open back; the hooks ride over the edge of the
    front plate and click in behind it, so the plate is held between them and
    the front lip. Manifold y is up."""
    outline = shield_outline()
    xa, xb = FRONT_HB - 6, FRONT_HB - 2          # where the ear edge is straight
    catches = None
    for u in (1, -1):                                            # top, bottom
        xm = sd * (xa + xb) / 2
        # the plate edge (manifold y) at the middle of the hook
        cut = outline.intersection(box(xm - 0.01, -60, xm + 0.01, 60))
        edge = -cut.bounds[1] if u > 0 else -cut.bounds[3]
        tip = edge - u * SH_SNAP
        base = edge + u * (SH_CLEAR + 0.6)
        z0, flat = PLATE + 0.1, 0.6
        ramp = abs(base - tip)
        prof = Polygon([(z0, base), (z0, tip), (z0 + flat, tip), (z0 + flat + ramp, base)])
        prof = prof if prof.exterior.is_ccw else Polygon(list(prof.exterior.coords)[::-1])
        m = Manifold.extrude(CrossSection([np.array(list(prof.exterior.coords)[:-1])], FillRule.EvenOdd), xb - xa)
        m = m.rotate((0, -90, 0)).translate((xb, 0, 0))         # x from xa to xb
        m = m if sd > 0 else m.mirror((1, 0, 0))
        catches = m if catches is None else catches + m
    return catches


def shield(hinges=True):
    """Optional add-on, in place as worn: the frame goes in through its open back and
    rests on the front face with a thin lip. Prints lip down, walls up."""
    outline = shield_outline()
    outer = outline.buffer(SH_CLEAR + SH_WALL, quad_segs=SEG)
    wall = slab(outer.difference(outline.buffer(SH_CLEAR, quad_segs=SEG)), 0, 50)
    lip = slab(outer.difference(outline.buffer(-SH_LIP_IN, quad_segs=SEG)).difference(openings().buffer(1, quad_segs=SEG)),
               -SH_LIP, 0)
    # depth seen from above, one curve for the top half and one for the bottom
    # half (manifold y is up): shallow at the forehead, deepest at the sides
    def depth_body(curve, upper):
        prof = Polygon(depth_profile(*curve) + [(80, -SH_LIP - 1), (-80, -SH_LIP - 1)])
        cs = CrossSection([np.array(list(prof.exterior.coords)[:-1])], FillRule.EvenOdd)
        m = Manifold.extrude(cs, 60).rotate((90, 0, 0))          # y from -60 to 0
        return m.translate((0, 60, 0)) if upper else m
    sd = SH_SIDE
    side = depth_body(SH_TOP, True) + depth_body(SH_BOTTOM, False)
    body = (wall + lip) ^ side
    # room for the nose, and a notch beside each hinge so the clip can turn
    body -= slab(nose_opening().buffer(2, quad_segs=SEG), -SH_LIP - 1, sd + 1)
    # an opening in the top, in front of and level with the slot, so inserts
    # can be changed with the shield on; the frame itself blocks the view there
    # a slit in the top wall, level with the slot, so inserts can be changed with
    # the shield on; the front lip and a narrow band of wall stay in front of it
    way_out = insert_way_out()
    body -= slab(way_out, SH_SLIT[0], SH_SLIT[1])
    # an inside lip just behind the slot piece, so light has two edges to get past;
    # it snaps over the frame edge like the hooks, sloping off towards the back
    z = PLATE + GAP + LIP + 0.1
    for reach, length in ((SH_SNAP, 0.5), (SH_SNAP - 0.15, 0.4), (SH_SNAP - 0.3, 0.4)):
        ridge = outline.buffer(SH_CLEAR + 0.4, quad_segs=SEG).difference(outline.buffer(-reach, quad_segs=SEG))
        body += slab(ridge.intersection(way_out.buffer(-0.3, quad_segs=SEG)), z, z + length)
        z += length
    # hinges=False (v2): no openings for the front hinges, no snap catches, no room for the arms
    half = CLIP_H / 2 + HINGE_GAP
    for s_ in ((-1, 1) if hinges else ()):
        xa, xb = sorted((s_ * (FRONT_HB - 1), s_ * (FRONT_HB + 5)))
        body -= slab(box(xa, ARM_Y - half, xb, ARM_Y + half), 0.01, bar_z(s_) + CLIP_R + 1.5)
        body += snap_catches(s_)
        # the tilted arm runs close to the deep side wall: keep a little room for it
        ar = arm()
        for d in (0, -1):
            a = ar.transform(arm_placement(s_, d)[:3])
            body -= a + a.translate((0, -0.4, 0)) + a.translate((-s_ * 0.3, 0, 0))
    return body


def shield_as_printed(sh):
    return sh.translate((0, 0, -sh.bounding_box()[2]))


def slot_as_printed(slot):
    """Turned over, lip down on the bed."""
    m = slot.rotate((0, 180, 0))
    return m.translate((0, 0, -m.bounding_box()[2]))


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
    poly = rotate(arm_polygon(), TILT, origin=(CLIP_R, 0))   # angle the arm down (y is down)
    poly = poly.difference(box(-9, -30, reach, -CLIP_H / 2)).difference(box(-9, CLIP_H / 2, reach, 30))
    poly = poly.difference(box(-9, -30, 2 * CLIP_R - 0.01, 30))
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


def bar_z(sd):
    """Depth of the hinge bar centre on side sd (+1 or -1)."""
    return PLATE + BAR_BACK + (FOLD_STEP if sd < 0 else 0)


def arm_placement(sd, fold=0.0):
    """4x4 matrix that puts the printed right arm (sd = +1) or the mirrored left
    arm (sd = -1) on its hinge, folded in by `fold` degrees."""
    bz, x0 = bar_z(sd), FRONT_HB - CLIP_R
    # print frame -> worn: x (along arm) -> z (backwards), z (across) -> x (inwards), y stays
    m = np.array([[0, 0, -1, FRONT_HB], [0, 1, 0, -ARM_Y], [1, 0, 0, bz - CLIP_R], [0, 0, 0, 1]], float)
    t = np.radians(fold)
    r = np.array([[np.cos(t), 0, -np.sin(t), 0], [0, 1, 0, 0], [np.sin(t), 0, np.cos(t), 0], [0, 0, 0, 1]])
    to0, back = np.eye(4), np.eye(4)
    to0[0, 3], to0[2, 3], back[0, 3], back[2, 3] = -x0, -bz, x0, bz
    m = back @ r @ to0 @ m
    if sd < 0:
        m = np.diag([-1.0, 1, 1, 1]) @ m   # mirror: the left arm is the mirrored part
    return m


def assembled(fr, slot, ar, fold=0.0):
    """The arms clipped on the bars, open or folded, for the viewer only."""
    a = to_trimesh(ar)
    right = a.copy(); right.apply_transform(arm_placement(1, fold))
    left = a.copy(); left.apply_transform(arm_placement(-1, fold))
    return trimesh.util.concatenate([to_trimesh(fr), to_trimesh(slot), right, left])


def pack(mesh):
    v = mesh.vertices.astype(np.float32)
    f = mesh.faces.astype(np.uint32)
    return {"v": base64.b64encode(v.tobytes()).decode(), "f": base64.b64encode(f.tobytes()).decode(),
            "bounds": mesh.bounds.round(2).tolist()}


def main():
    (fr, slot), ar = front(), arm()
    printed_slot = slot_as_printed(slot)
    sh = shield()
    for name, man in (("frame-front", fr), ("frame-slot", printed_slot), ("frame-shield", shield_as_printed(sh)),
                      ("arm-right", ar), ("arm-left", ar.mirror((0, 1, 0)))):
        t = to_trimesh(man)
        assert man.status().name == "NoError" and man.genus() >= 0 and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")
    models = {"assembled": pack(assembled(fr, slot, ar)), "folded": pack(assembled(fr, slot, ar, 90)),
              "shielded": pack(trimesh.util.concatenate([assembled(fr, slot, ar), to_trimesh(sh)])),
              "front": pack(to_trimesh(fr)), "shield": pack(to_trimesh(shield_as_printed(sh))),
              "slot": pack(to_trimesh(printed_slot)), "arm": pack(to_trimesh(ar))}
    # The front cover (make_case.py), as printed and on the shielded glasses
    import make_case
    cv = make_case.cover()
    models["case"] = pack(to_trimesh(make_case.cover_as_printed(cv)))
    models["covered"] = pack(trimesh.util.concatenate([assembled(fr, slot, ar), to_trimesh(sh), to_trimesh(cv)]))
    (HERE / "models.js").write_text(
        "// Generated by make_frame.py. Do not edit.\nwindow.GLASSES_MODELS = " + json.dumps(models) + ";\n")
    print("models.js written")


if __name__ == "__main__":
    main()
