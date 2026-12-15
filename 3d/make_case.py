#!/usr/bin/env python3
"""Generate a case for the inserts of the A11y Simulation Glasses.

A slotted box like a card index: one slot per lens (1-7), each wide enough for
the two copies of lenses 5, 6 and 7. The inserts stand upright, tab up. The
slots step up towards the back, so each tab rises above the one in front and
its number can be read. A sleeve, closed at one end, slides over the box from
the side as a lid; the box's end plate, as large as the sleeve, closes the open
end and is the handle for pulling the box out.

    python3 3d/make_case.py

writes 3d/case-box.stl and 3d/case-sleeve.stl. make_frame.py also imports this
file to show the case in the viewer. Needs numpy, manifold3d and trimesh.

Print: box standing on its base, sleeve on its closed end. No supports.
"""
from pathlib import Path

import numpy as np
import trimesh
from manifold3d import CrossSection, FillRule, Manifold

HERE = Path(__file__).resolve().parent

# ---- The insert (INNLEGG in assets/glasses.js and make_frame.py) -----------
INS_B = 125          # width
INS_H = 40           # height without the tab
TAB_H = 16           # grip tab (flikH)

# ---- Case ------------------------------------------------------------------
N = 7                # slots, one per lens
SLOT = 1.6           # slot width: two films (about 0.1 mm each) with room to spare
DIV = 1.2            # divider thickness
WALL = 1.6           # outer walls
FLOOR = 1.2          # floor under the front slot
STEP = 4             # each slot floor is this much higher than the one in front
SIDE_CLEAR = 0.8     # play at each end of the insert
SHOW = 22            # how much of each insert (tab included) rises above the wall in front of it
SLEEVE_CLEAR = 0.3   # play between box and sleeve, per side
SLEEVE_WALL = 1.6
END = 2.0            # end plate of the box, which closes the sleeve

IN_W = INS_B + 2 * SIDE_CLEAR
OUT_W = IN_W + 2 * WALL
OUT_D = 2 * WALL + N * SLOT + (N - 1) * DIV
TOP = FLOOR + (N - 1) * STEP + INS_H + TAB_H   # top of the tab in the back slot


def cube(x0, y0, z0, x1, y1, z1):
    return Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))


def slot_y(i):
    """Front face (y) of slot i; slot 0 is at the front."""
    return WALL + i * (SLOT + DIV)


def floor_z(i):
    return FLOOR + i * STEP


def box():
    """x = along the insert, y = front to back, z = up. A stepped profile in the
    y-z plane, extruded along x, with the slots cut out of it."""
    wall_h = lambda i: floor_z(i) + INS_H + TAB_H - SHOW   # top of the wall in front of slot i
    # outline: base, back wall, then down the steps to the front wall
    pts = [(0, 0), (OUT_D, 0), (OUT_D, wall_h(N - 1) + STEP)]
    for i in reversed(range(N)):
        y_back = OUT_D - WALL if i == N - 1 else slot_y(i + 1) - DIV
        y_front = 0 if i == 0 else slot_y(i) - DIV
        pts += [(y_back, wall_h(i)), (y_front, wall_h(i))]
    # CrossSection works in (x, y): use (y, z) here, then turn so it lies along x
    prof = CrossSection([pts], FillRule.NonZero)
    body = Manifold.extrude(prof, OUT_W).rotate((90, 0, 90))   # (y, z, x) -> (x, y, z)
    for i in range(N):
        body -= cube(WALL, slot_y(i), floor_z(i), OUT_W - WALL, slot_y(i) + SLOT, TOP + 10)
    # end plate: flush with the outside of the sleeve at the sides and top; the
    # bottom stays level with the box base so the box stands flat
    c, t = SLEEVE_CLEAR, SLEEVE_WALL
    body += cube(OUT_W - 0.01, -c - t, 0, OUT_W + END, OUT_D + c + t, TOP + c + t)
    return body


def sleeve():
    """A tube closed at one end, lying along x like the box; printed on its closed end."""
    c = SLEEVE_CLEAR
    in_d, in_h, in_w = OUT_D + 2 * c, TOP + 2 * c, OUT_W + c
    t = SLEEVE_WALL
    outer = cube(0, 0, 0, in_w + t, in_d + 2 * t, in_h + 2 * t)
    inner = cube(t, t, t, in_w + t + 1, in_d + t, in_h + t)
    return outer - inner


def to_trimesh(m):
    mesh = m.to_mesh()
    return trimesh.Trimesh(np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts), process=False)


def sleeve_as_printed(s):
    """Stand the sleeve on its closed end (x = 0 down)."""
    return s.rotate((0, 90, 0)).translate((0, 0, 0))


def case_assembled(box_m):
    """The box with one insert in each slot, for the viewer: shows the stepped tabs."""
    plates = Manifold()
    for i in range(N):
        y = slot_y(i) + SLOT / 2 - 0.15
        z = floor_z(i)
        plates += cube(WALL + SIDE_CLEAR, y, z, WALL + SIDE_CLEAR + INS_B, y + 0.3, z + INS_H)
        mid = OUT_W / 2
        plates += cube(mid - 10, y, z + INS_H, mid + 10, y + 0.3, z + INS_H + TAB_H)
    return box_m, plates


def main():
    b, s = box(), sleeve()
    for name, man in (("case-box", b), ("case-sleeve", sleeve_as_printed(s))):
        t = to_trimesh(man)
        assert man.status().name == "NoError" and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")


if __name__ == "__main__":
    main()
