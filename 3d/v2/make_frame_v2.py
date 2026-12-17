#!/usr/bin/env python3
"""Generate version 2 of the 3D-printable frame for the A11y Simulation Glasses.

v2 has the shield built into the front, so there are fewer parts: the front
with the shield, the slot piece and two arms. The hinges sit at the back edge
of the shield's side walls, so the arms fold in across the open back, as on
safety glasses. The arms are shorter by as much as the hinges moved back, so
they reach the ears as before.

Everything else comes from ../make_frame.py (v1), so the inserts, the slot
piece are the same for both versions. v2 has no front lip on the shield (it only
held the loose v1 shield in place), and its wall is built straight onto the
frame edge, so it ends neatly at the nose. It has its own front cover, held by
a tongue in the nose opening.

    python3 3d/v2/make_frame_v2.py

writes 3d/v2/frame-front.stl, frame-slot.stl, arm-left.stl, arm-right.stl and
models.js (the meshes for the viewer, 3d/v2/index.html).

Print: front face down (walls up), slot piece lip down, arms flat. No supports.
"""
import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from manifold3d import CrossSection, FillRule, Manifold
from shapely.affinity import rotate
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import make_frame as F  # noqa: E402

# ---- v2 changes to the slot and the insert (v1 keeps its own values) ------
# A wider slot, so the inserts slide in easily, and an insert with only straight
# edges (the same outline as innleggKant in assets/glasses.js), so it is easy
# to cut out. The shared functions in make_frame.py read these at call time.
F.GAP = 0.6          # slot height: 3 layers at 0.2 mm (v1: 0.4)
F.CLEAR = 0.5        # play round the insert in the slot (v1: 0.3)
# Pin hinge: a piece of 1.75 mm filament through the two lugs on the front and a closed
# eye on the arm. Nothing snaps on, so nothing has to flex across the print layers.
PIN_D = 1.75         # filament diameter
LUG_HOLE_R = 0.97   # hole in the lugs: the pin goes in by hand and stays put
EYE_HOLE_R = 1.15   # hole in the arm's eye: 0.27 mm play round the pin, so the arm swings freely
PIN_STOP = 0.8      # the hole in the lower lug stops this far above its underside
F.HINGE_GAP = 0.5   # play between the eye and the lugs above and below it (v1: 0.3) ...
F.CLIP_H = 13.0     # ... with the lugs where they were, the eye is 0.4 mm lower (v1: 13.4)
F.BORDER_FIT = 0.3   # play between the slot piece and the raised border on the front (v1: 0.15)
F.PIN_FIT = 0.25     # extra radius of the slot piece's holes for the pins (v1: 0.15)
SLOT_WALL_FIT = 0.3  # play between the slot piece and the shield wall, which is part of the front in v2
FAS = 10             # straight cut across each outer corner of the insert
FAS_NESE = 8         # ... and across the lower corners beside the nose


_insert_v1 = F.insert_shape


def insert_shape_v2(grow=0.0):
    """The insert outline without its tab, grown by `grow` (mitred, so the slot keeps straight walls).
    Larger growths are the frame's outline, rim and border: they keep v1's rounded shape and size."""
    if grow > 1.5:
        return _insert_v1(grow - (F.CLEAR - 0.3))
    b, h = F.INNLEGG["b"], F.INNLEGG["h"]
    hb, hh = b / 2, h / 2
    ix = F.RAMME_BRO / 2 - F.INNLEGG_NESE
    yb = -hh + F.INNLEGG["broH"]
    pts = [(-hb + FAS, -hh), (hb - FAS, -hh), (hb, -hh + FAS), (hb, hh - FAS), (hb - FAS, hh),
           (ix + FAS_NESE, hh), (ix, hh - FAS_NESE), (ix, yb), (-ix, yb), (-ix, hh - FAS_NESE),
           (-ix - FAS_NESE, hh), (-hb + FAS, hh), (-hb, hh - FAS), (-hb, -hh + FAS)]
    shape = Polygon(pts)
    return shape.buffer(grow, join_style=2) if grow else shape


F.insert_shape = insert_shape_v2
_bridge_v1 = F.bridge_top


def bridge_top_v2():
    """The top of the frame over the bridge, at v1's size (it is computed from CLEAR)."""
    c, F.CLEAR = F.CLEAR, 0.3
    try:
        return _bridge_v1()
    finally:
        F.CLEAR = c


F.bridge_top = bridge_top_v2
FUNNEL = 0.6         # the slit in the top wall flares this much up and down at the outside of the wall ...
FUNNEL_IN = 1.5      # ... and narrows evenly to the slot height this far in under the slot piece's lip
FOOT = 0.5           # small chamfer round the front edge against "elephant's foot" on the first layers

# ---- Hinges on the shield --------------------------------------------------
OUTER = F.front_outline().bounds[2] + F.SH_CLEAR + F.SH_WALL    # outside of the side wall (74.8)
WALL_IN = OUTER - F.SH_WALL                                      # inside of the side wall
MOUNT_Z = F.SH_SIDE                                              # back edge of the side wall (45)
BAR_BACK = 4.0       # bar centre behind the back edge; the folded arms pass behind the shield
SUPPORT = 8          # the hinge blocks reach this far forward along the wall, sloping in
NOSE_KEEP = 12.5     # the nose support is kept this far out from the middle
SHORTEN = (MOUNT_Z + BAR_BACK) - F.bar_z(1)   # how much shorter the arms are than in v1


# ---- Front cover: a separate part, flush with the shield --------------------
COVER_PLATE = 1.2    # cover plate thickness
COVER_GAP = 2.0      # room for the loose inserts between the cover and the front (a set of 10 films, with room to spare)
COVER_RIM = 1.6      # spacer rim round the edge, on the end of the shield wall
TAB_GAP = 24         # gap in the top rim that the tabs of the inserts come out through
TONGUE_FIT = 0.15    # play between the cover's tongue and the sides of the nose opening
SKIRT = 6            # the cover's rim and tongue reach this far back over / into the front
SKIRT_T = 1.2        # thickness of the rim's skirt, which goes round the outside of the shield wall
SKIRT_FIT = 0.15     # play between the skirt and the shield wall
TONGUE_DEPTH = SKIRT


def outer_outline():
    """Outside of the v2 shield: the frame outline grown by the wall, with the nose open."""
    return F.front_outline().buffer(F.SH_CLEAR + F.SH_WALL, quad_segs=F.SEG).difference(F.nose_opening())


def skirt_ring():
    """The skirt: a band round the outside of the shield wall, except at the nose."""
    o = outer_outline()
    return o.buffer(SKIRT_FIT + SKIRT_T, quad_segs=F.SEG).difference(o.buffer(SKIRT_FIT, quad_segs=F.SEG)) \
        .difference(F.nose_opening().buffer(1, quad_segs=F.SEG))


def cover():
    """In place as worn: in front of the front face (z < 0). Held by a tongue shaped
    like the nose opening, which goes into it; it lies between the lens areas of the inserts."""
    seg = F.SEG
    # the cover's outline runs smooth and straight along the bottom between the
    # lenses, as along the top, instead of following the nose
    outer = outer_outline()
    apx = F.RAMME_BRO / 2 + F.APNING["b"] / 2          # centre of each lens opening
    bottom = outer.convex_hull.intersection(box(-apx, 0, apx, 40))
    outer = outer.union(bottom).union(F.nose_opening()).buffer(3, quad_segs=seg).buffer(-3, quad_segs=seg)
    outer = outer.buffer(SKIRT_FIT + SKIRT_T, quad_segs=seg)   # out to the skirt round the shield
    # the tongue fills the nose opening in the frame plate, round top and all
    nose = F.nose_opening().intersection(F.front_outline().envelope)
    z0 = -COVER_GAP - COVER_PLATE
    rim_w = COVER_RIM + SKIRT_FIT + SKIRT_T          # out over the skirt and onto the end of the wall
    body = F.slab(outer, z0, -COVER_GAP) + F.slab(outer.difference(outer.buffer(-rim_w, quad_segs=seg)), z0, 0)
    body += F.slab(nose.buffer(-TONGUE_FIT, quad_segs=seg), -COVER_GAP - 0.01, TONGUE_DEPTH)
    # the skirt: the rim carries on back round the outside of the shield wall
    body += F.slab(skirt_ring(), -0.01, SKIRT)
    top = outer.bounds[1]
    # the gap for the tabs goes right through the top rim and the skirt
    body -= F.slab(box(-TAB_GAP / 2, top - 1, TAB_GAP / 2, top + rim_w + 1), -COVER_GAP - 0.01, SKIRT + 0.01)
    return body


def cover_as_printed(c):
    """Plate down, pins up."""
    m = c.mirror((0, 0, 1))
    return m.translate((0, 0, -m.bounding_box()[2]))


def bar_z(sd):
    """Depth of the hinge bar centre on side sd (+1 or -1); the left one sits further
    back so its arm folds over the right one."""
    return MOUNT_Z + BAR_BACK + (F.FOLD_STEP if sd < 0 else 0)


def hinge_block(sd, y0, y1, x_in, z_top):
    """A block on the inside of the side wall's back end, from y0 to y1 (shapely y),
    reaching in to x_in and back to z_top. Its underside slopes up to the wall so it
    prints without support (the front is down on the bed)."""
    xs = sorted((sd * WALL_IN, sd * OUTER))
    wall_part = F.slab(box(xs[0], y0, xs[1], y1), MOUNT_Z - SUPPORT, z_top)
    xi = sorted((sd * x_in, sd * OUTER))
    full = F.slab(box(xi[0], y0, xi[1], y1), MOUNT_Z - 1, z_top)
    return Manifold.batch_hull([wall_part, full])


def funnel():
    """Where the insert goes in at the top: a slit through the wall, level with the slot, that
    flares towards the outside and narrows evenly to the slot height in under the lip of the
    slot piece, in 0.2 mm steps that follow the frame edge. Cut from the wall and the slot piece."""
    seg = F.SEG
    outline, way_out = F.front_outline(), F.insert_way_out()
    t = F.SH_CLEAR + F.SH_WALL + 0.5            # out past the outside of the wall
    cut, d = Manifold(), -FUNNEL_IN
    while d < t:
        e = FUNNEL * (d + FUNNEL_IN) / (F.SH_CLEAR + F.SH_WALL + FUNNEL_IN)
        ring = way_out.intersection(outline.buffer(d + 0.21, quad_segs=seg).difference(outline.buffer(d, quad_segs=seg)))
        if not ring.is_empty:
            cut += F.slab(ring, F.PLATE - e, F.PLATE + F.GAP + e)
        d += 0.2
    return cut


def shield_wall():
    """The shield wall, built straight onto the edge of the frame: it follows the frame
    outline, nose opening included, so it ends at the nose where the nose support
    (as deep as the wall there) carries on. Same depth curve, insert slit and inside
    as the v1 shield (see F.shield), with a funnel at the slit."""
    seg = F.SEG
    outline = F.front_outline()
    ring = outer_outline().difference(outline.buffer(-0.05, quad_segs=seg))

    def depth_body(curve, upper):
        prof = Polygon(F.depth_profile(*curve) + [(80, -1), (-80, -1)])
        cs = CrossSection([np.array(list(prof.exterior.coords)[:-1])], FillRule.EvenOdd)
        m = Manifold.extrude(cs, 60).rotate((90, 0, 0))
        return m.translate((0, 60, 0)) if upper else m
    wall = F.slab(ring, 0, 50) ^ (depth_body(F.SH_TOP, True) + depth_body(F.SH_BOTTOM, False))
    way_out = F.insert_way_out()
    wall -= funnel()
    # funnel: the slit is wider at the outside of the wall and narrows to the slot
    # (no inside ridge as on the v1 shield: here the wall is part of the front)
    return wall


def front_v2():
    """The front with the shield built in, in place as worn, and the slot piece."""
    fr, slot = F.front(hinges=False)
    # keep the slot piece clear of the shield wall (in v1 the shield was loose)
    slot ^= F.slab(F.front_outline().buffer(-SLOT_WALL_FIT, quad_segs=F.SEG), 0, 10)
    slot -= funnel()      # the funnel carries on as a chamfer on the front edge of the lip
    # the v1 nose support also runs along the bottom edge beside the nose; the wall
    # does that job in v2, so cut it down there to the height of the slot border
    beside = F.front_outline().buffer(-0.01).intersection(
        box(-F.RAMME_BRO - 1, -30, -NOSE_KEEP, 30).union(box(NOSE_KEEP, -30, F.RAMME_BRO + 1, 30)))
    fr -= F.slab(beside, F.PLATE + F.GAP + F.LIP, F.PLATE + F.NOSE_PAD_H + 1)
    body = fr + shield_wall()
    # a small stepped chamfer round the front edge, against elephant's foot
    o = outer_outline()
    for k in range(4):
        w = FOOT * (1 - k / 4)
        body -= F.slab(o.buffer(1).difference(o.buffer(-w, join_style=2)), -0.01 + k * FOOT / 4, (k + 1) * FOOT / 4)
    half = F.CLIP_H / 2 + F.HINGE_GAP
    for sd in (-1, 1):
        bz = bar_z(sd)
        x0 = sd * (OUTER - F.CLIP_R)
        # two lugs carry the bar; a stop block in front of the clip stops the arm
        # from opening past straight
        for y0, y1 in ((F.ARM_Y - half - F.LUG, F.ARM_Y - half), (F.ARM_Y + half, F.ARM_Y + half + F.LUG)):
            body += hinge_block(sd, y0, y1, OUTER - 2 * F.CLIP_R, bz + F.BAR_R + 1.2)
        body += hinge_block(sd, F.ARM_Y - half, F.ARM_Y + half, OUTER - F.CLIP_R, bz - F.CLIP_R - 0.25)
        # the hole for the pin: from the top of the upper lug down to just above the underside of the lower lug
        y_top, y_bot = -F.ARM_Y + half + F.LUG, -F.ARM_Y - half - F.LUG
        hole = Manifold.cylinder(y_top - y_bot - PIN_STOP + 1, LUG_HOLE_R, LUG_HOLE_R, 32)
        body -= hole.rotate((-90, 0, 0)).translate((x0, y_bot + PIN_STOP, bz))
    return body, slot


def arm_polygon_v2():
    """The v1 arm outline with the straight part shortened by SHORTEN."""
    x_a, x_b = 12, 110            # the straight part of ARM_STI
    k = (x_b - x_a - SHORTEN) / (x_b - x_a)

    def fx(x):
        return x if x <= x_a else (x_a + (x - x_a) * k if x <= x_b else x - SHORTEN)
    return Polygon([(fx(x), y) for x, y in F.arm_polygon().exterior.coords])


def eye_profile():
    """As F.clip_profile(), closed all round, with a hole for the pin."""
    c = F.CLIP_R
    body = unary_union([Point(c, c).buffer(c, quad_segs=F.SEG), box(c, 0, 2 * c, 2 * c), box(0, 0, 2 * c, c)])
    return body.difference(Point(c, c).buffer(EYE_HOLE_R, quad_segs=F.SEG))


def pins():
    """The two filament pins in place (for the pictures only)."""
    half = F.CLIP_H / 2 + F.HINGE_GAP
    y_top, y_bot = -F.ARM_Y + half + F.LUG, -F.ARM_Y - half - F.LUG
    out = Manifold()
    for sd in (-1, 1):
        pin = Manifold.cylinder(y_top - y_bot - PIN_STOP, PIN_D / 2, PIN_D / 2, 24)
        out += pin.rotate((-90, 0, 0)).translate((sd * (OUTER - F.CLIP_R), y_bot + PIN_STOP, bar_z(sd)))
    return out


def arm_v2():
    """As F.arm(), with the shorter outline. Printed flat; this is the right arm."""
    c = F.CLIP_R
    reach = 2 * c + 6
    poly = rotate(arm_polygon_v2(), F.TILT, origin=(c, 0))
    poly = poly.difference(box(-9, -30, reach, -F.CLIP_H / 2)).difference(box(-9, F.CLIP_H / 2, reach, 30))
    poly = poly.difference(box(-9, -30, 2 * c - 0.01, 30))
    flat = F.slab(poly, 0, F.ARM_T)
    # a closed eye round the pin instead of v1's snap clip
    prof = eye_profile()
    cs = CrossSection([np.array(list(prof.exterior.coords)[:-1])] +
                      [np.array(list(h.coords)[:-1]) for h in prof.interiors], FillRule.EvenOdd)
    clip = Manifold.extrude(cs, F.CLIP_H).rotate((90, 0, 0)).translate((0, F.CLIP_H / 2, 0))
    return flat + clip


def arm_placement(sd, fold=0.0):
    """As F.arm_placement(), for the hinges on the shield."""
    bz, x0 = bar_z(sd), OUTER - F.CLIP_R
    m = np.array([[0, 0, -1, OUTER], [0, 1, 0, -F.ARM_Y], [1, 0, 0, bz - F.CLIP_R], [0, 0, 0, 1]], float)
    t = np.radians(fold)
    r = np.array([[np.cos(t), 0, -np.sin(t), 0], [0, 1, 0, 0], [np.sin(t), 0, np.cos(t), 0], [0, 0, 0, 1]])
    to0, back = np.eye(4), np.eye(4)
    to0[0, 3], to0[2, 3], back[0, 3], back[2, 3] = -x0, -bz, x0, bz
    m = back @ r @ to0 @ m
    if sd < 0:
        m = np.diag([-1.0, 1, 1, 1]) @ m
    return m


def arms_in_place(ar, fold=0.0):
    return [ar.transform(arm_placement(sd, fold)[:3]) for sd in (1, -1)]


def main():
    body, slot = front_v2()
    ar = arm_v2()
    # check that the arms clear the front, open and folded
    for fold in (0, 90):
        for a in arms_in_place(ar, fold):
            v = (a ^ body).volume()
            print(f"arm folded {fold}°: overlap with the front {v:.2f} mm³")
    for a in arms_in_place(ar, 0):
        print(f"pins: overlap with the front {(pins() ^ body).volume():.2f} mm³, with an arm {(pins() ^ a).volume():.2f} mm³")
    print(f"pin length {F.CLIP_H + 2 * F.HINGE_GAP + 2 * F.LUG - PIN_STOP:.1f} mm")
    printed = F.shield_as_printed(body)
    cv = cover()
    print(f"cover overlap with the front: {(cv ^ body).volume():.2f} mm³, with the slot piece: {(cv ^ slot).volume():.2f} mm³")
    for name, man in (("frame-front", printed), ("frame-slot", F.slot_as_printed(slot)), ("cover", cover_as_printed(cv)),
                      ("arm-right", ar), ("arm-left", ar.mirror((0, 1, 0)))):
        t = F.to_trimesh(man)
        assert man.status().name == "NoError" and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")
    assembled = lambda fold: trimesh.util.concatenate(
        [F.to_trimesh(body), F.to_trimesh(slot), F.to_trimesh(pins())] + [F.to_trimesh(a) for a in arms_in_place(ar, fold)])
    models = {"assembled": F.pack(assembled(0)), "folded": F.pack(assembled(90)),
              "covered": F.pack(trimesh.util.concatenate([assembled(0), F.to_trimesh(cv)])),
              "cover": F.pack(F.to_trimesh(cover_as_printed(cv))),
              "front": F.pack(F.to_trimesh(printed)), "slot": F.pack(F.to_trimesh(F.slot_as_printed(slot))),
              "arm": F.pack(F.to_trimesh(ar))}
    (HERE / "models.js").write_text(
        "// Generated by make_frame_v2.py. Do not edit.\nwindow.GLASSES_MODELS = " + json.dumps(models) + ";\n")
    print(f"models.js written (arms {SHORTEN:.1f} mm shorter than v1)")


if __name__ == "__main__":
    main()
