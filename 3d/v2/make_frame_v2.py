#!/usr/bin/env python3
"""Generate version 2 of the 3D-printable frame for the A11y Simulation Glasses.

v2 has the shield built into the front, so there are fewer parts: the front
with the shield, the slot piece and two arms. The hinges sit at the back edge
of the shield's side walls, so the arms fold in across the open back, as on
safety glasses. The arms are shorter by as much as the hinges moved back, so
they reach the ears as before.

Everything else comes from ../make_frame.py (v1), so the inserts, the slot
piece are the same for both versions. v2 has no front lip on the shield (it only
held the loose v1 shield in place), so it has its own front cover, held by two
pins in holes in the front face.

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
from shapely.geometry import Polygon, box

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import make_frame as F  # noqa: E402

# ---- Hinges on the shield --------------------------------------------------
OUTER = F.shield_outline().bounds[2] + F.SH_CLEAR + F.SH_WALL   # outside of the side wall (74.8)
WALL_IN = OUTER - F.SH_WALL                                      # inside of the side wall
MOUNT_Z = F.SH_SIDE                                              # back edge of the side wall (45)
BAR_BACK = 4.0       # bar centre behind the back edge; the folded arms pass behind the shield
SUPPORT = 8          # the hinge blocks reach this far forward along the wall, sloping in
SHORTEN = (MOUNT_Z + BAR_BACK) - F.bar_z(1)   # how much shorter the arms are than in v1


# ---- Front cover: a separate part, flush with the shield --------------------
COVER_PLATE = 1.2    # cover plate thickness
COVER_GAP = 1.4      # room for the loose inserts between the cover and the front (about 10 films)
COVER_RIM = 1.6      # spacer rim round the edge, on the end of the shield wall
TAB_GAP = 24         # gap in the top rim that the tabs of the inserts come out through
PIN_X = 68           # two pins, outside the inserts (125 mm wide), into holes in the front face
PIN_R = 1.0
PIN_FIT = 0.15       # play round the pins in the holes
PIN_HOLE_D = 1.2     # hole depth in the 2.4 mm frame plate
PIN_LEN = 1.0        # how far the pins reach into the holes


def cover():
    """In place as worn: in front of the front face (z < 0)."""
    seg = F.SEG
    outer = F.shield_outline().buffer(F.SH_CLEAR + F.SH_WALL, quad_segs=seg)
    z0 = -COVER_GAP - COVER_PLATE
    body = F.slab(outer, z0, -COVER_GAP) + F.slab(outer.difference(outer.buffer(-COVER_RIM, quad_segs=seg)), z0, 0)
    top = outer.bounds[1]
    body -= F.slab(box(-TAB_GAP / 2, top - 1, TAB_GAP / 2, top + COVER_RIM + 1), -COVER_GAP - 0.01, 0.01)
    for sd in (-1, 1):
        body += Manifold.cylinder(COVER_GAP + PIN_LEN + 0.01, PIN_R, PIN_R, 32).translate((sd * PIN_X, 0, -COVER_GAP - 0.01))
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


def front_v2():
    """The front with the shield built in, in place as worn, and the slot piece."""
    fr, slot = F.front(hinges=False)
    sh = F.shield(hinges=False)
    # fill the play between the frame edge and the shield wall, except at the insert slit
    outline = F.shield_outline()
    fill = outline.buffer(F.SH_CLEAR + 0.05, quad_segs=F.SEG).difference(F.front_outline().buffer(-0.05, quad_segs=F.SEG)) \
        .difference(F.nose_opening().buffer(2, quad_segs=F.SEG))    # shield_outline has the nose filled in
    fill = F.slab(fill, 0, F.PLATE) - F.slab(F.insert_way_out(), F.SH_SLIT[0], F.SH_SLIT[1])
    # no front lip: it only held the loose v1 shield against the frame, so cut
    # everything in front of the frame's front face
    body = (fr + sh + fill).trim_by_plane((0, 0, 1), 0)
    # blind holes in the front face for the cover's pins
    for sd in (-1, 1):
        body -= Manifold.cylinder(PIN_HOLE_D + 0.01, PIN_R + PIN_FIT, PIN_R + PIN_FIT, 32).translate((sd * PIN_X, 0, -0.01))
    half = F.CLIP_H / 2 + F.HINGE_GAP
    for sd in (-1, 1):
        bz = bar_z(sd)
        x0 = sd * (OUTER - F.CLIP_R)
        # two lugs carry the bar; a stop block in front of the clip stops the arm
        # from opening past straight
        for y0, y1 in ((F.ARM_Y - half - F.LUG, F.ARM_Y - half), (F.ARM_Y + half, F.ARM_Y + half + F.LUG)):
            body += hinge_block(sd, y0, y1, OUTER - 2 * F.CLIP_R, bz + F.BAR_R + 1.2)
        body += hinge_block(sd, F.ARM_Y - half, F.ARM_Y + half, OUTER - F.CLIP_R, bz - F.CLIP_R - 0.25)
        bar = Manifold.cylinder(F.CLIP_H + 2 * F.HINGE_GAP + 2 * F.LUG - 0.2, F.BAR_R, F.BAR_R, 48, True)
        body += bar.rotate((90, 0, 0)).translate((x0, -F.ARM_Y, bz))
    return body, slot


def arm_polygon_v2():
    """The v1 arm outline with the straight part shortened by SHORTEN."""
    x_a, x_b = 12, 110            # the straight part of ARM_STI
    k = (x_b - x_a - SHORTEN) / (x_b - x_a)

    def fx(x):
        return x if x <= x_a else (x_a + (x - x_a) * k if x <= x_b else x - SHORTEN)
    return Polygon([(fx(x), y) for x, y in F.arm_polygon().exterior.coords])


def arm_v2():
    """As F.arm(), with the shorter outline. Printed flat; this is the right arm."""
    c = F.CLIP_R
    reach = 2 * c + 6
    poly = rotate(arm_polygon_v2(), F.TILT, origin=(c, 0))
    poly = poly.difference(box(-9, -30, reach, -F.CLIP_H / 2)).difference(box(-9, F.CLIP_H / 2, reach, 30))
    poly = poly.difference(box(-9, -30, 2 * c - 0.01, 30))
    flat = F.slab(poly, 0, F.ARM_T)
    prof = F.clip_profile()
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
    printed = F.shield_as_printed(body)
    cv = cover()
    print(f"cover overlap with the front: {(cv ^ body).volume():.2f} mm³")
    for name, man in (("frame-front", printed), ("frame-slot", F.slot_as_printed(slot)), ("cover", cover_as_printed(cv)),
                      ("arm-right", ar), ("arm-left", ar.mirror((0, 1, 0)))):
        t = F.to_trimesh(man)
        assert man.status().name == "NoError" and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")
    assembled = lambda fold: trimesh.util.concatenate(
        [F.to_trimesh(body), F.to_trimesh(slot)] + [F.to_trimesh(a) for a in arms_in_place(ar, fold)])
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
