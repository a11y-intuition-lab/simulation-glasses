#!/usr/bin/env python3
"""Generate a front cover for the A11y Simulation Glasses with the shield on.

The cover sits on the front of the shielded glasses, flush with the outside of
the shield, and is held by a low plug that goes in inside the shield's front
lip. It protects the insert in the frame, and holds the other inserts loose in
a narrow gap between the cover and the glasses; their tabs stick out through a
gap in the top rim. Printed plate down, no supports.

    python3 3d/make_case.py

writes 3d/case-cover.stl. The shapes come from make_frame.py, so the cover
follows any change to the frame or shield. make_frame.py imports this file to
show the cover in the viewer. Needs the same packages as make_frame.py.
"""
import numpy as np
from shapely.geometry import box

import make_frame as F

FIT = 0.15           # play between the plug and the inner edge of the shield lip, per side
RIM = 1.6            # width of the spacer rim, the same as the shield wall
PLATE = 1.2          # cover plate thickness
GAP = 1.4            # room for the loose inserts between the cover and the glasses (about 10 films)
PLUG = 1.0           # width of the plug that goes in inside the shield lip
TAB_GAP = 24         # width of the gap in the top rim that the tabs come out through


def cover():
    """In place as worn (z = 0 is the frame's front face, the shield lip is in front of it).
    Flush with the outside of the shield: a plate and a spacer rim with the shield's
    outline, resting on the shield lip, and a low plug that goes in inside the lip."""
    seg = F.SEG
    outline = F.shield_outline()
    shield_out = outline.buffer(F.SH_CLEAR + F.SH_WALL, quad_segs=seg)
    lip_in = outline.buffer(-F.SH_LIP_IN - FIT, quad_segs=seg)     # inside edge of the shield lip, less play
    z_lip = -F.SH_LIP                                               # front of the shield lip
    z_front = z_lip - GAP - PLATE
    plate = F.slab(shield_out, z_front, z_lip - GAP)
    rim = F.slab(shield_out.difference(shield_out.buffer(-RIM, quad_segs=seg)), z_front, z_lip)
    plug = F.slab(lip_in.difference(lip_in.buffer(-PLUG, quad_segs=seg)), z_front, -0.1)
    # the tabs come out at the top (negative y), through the rim and the plug
    top = shield_out.bounds[1]
    gap = F.slab(box(-TAB_GAP / 2, top - 1, TAB_GAP / 2, lip_in.bounds[1] + PLUG + 1), z_lip - GAP - 0.01, 1)
    return (plate + rim + plug) - gap


def cover_as_printed(c):
    """Plate down."""
    z_front = -F.SH_LIP - GAP - PLATE
    return c.mirror((0, 0, 1)).translate((0, 0, -z_front))


def main():
    c = cover_as_printed(cover())
    t = F.to_trimesh(c)
    assert c.status().name == "NoError" and t.is_watertight, "case-cover"
    t.export(F.HERE / "case-cover.stl")
    print(f"case-cover.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")


if __name__ == "__main__":
    main()
