#!/usr/bin/env python3
"""Generate a flat case for the inserts of the A11y Simulation Glasses.

A shallow tray and a press-on lid, both printed flat with no supports, so the
case prints quickly. The inserts lie stacked in the tray, tab and all: ten film
inserts are only about 1 mm thick. The lid has a grip edge that sticks out on
one long side, for prising it off.

    python3 3d/make_case.py

writes 3d/case-tray.stl and 3d/case-lid.stl. make_frame.py also imports this
file to show the case in the viewer. Needs numpy, manifold3d and trimesh.
"""
from pathlib import Path

import numpy as np
import trimesh
from manifold3d import CrossSection, JoinType, Manifold

HERE = Path(__file__).resolve().parent

# ---- The insert (INNLEGG in assets/glasses.js and make_frame.py) -----------
INS_B = 125          # width
INS_H = 40 + 16      # height with the grip tab (h + flikH)

# ---- Case ------------------------------------------------------------------
CLEAR = 0.8          # play round the inserts
DEPTH = 2.5          # inside depth; with the lid on, 1.5 mm is left: room for about 12 films
WALL = 1.2
FLOOR = 0.8          # tray floor and lid plate
R = 3                # corner radius outside
PLUG_H = 1.0         # the lid's plug, which presses into the tray
PLUG_W = 0.8
FIT = 0.15           # play between plug and tray wall, per side
GRIP = 3             # how far the lid sticks out on one long side

IN_W = INS_B + 2 * CLEAR
IN_D = INS_H + 2 * CLEAR
OUT_W = IN_W + 2 * WALL
OUT_D = IN_D + 2 * WALL


def rrect(w, d, r, x=0.0, y=0.0):
    """Rounded rectangle centred on (x, y)."""
    r = max(0.01, min(r, w / 2 - 0.01, d / 2 - 0.01))
    return CrossSection.square((w - 2 * r, d - 2 * r), True).offset(r, JoinType.Round, 2, 48).translate((x, y))


def slab(cs, z0, z1):
    return Manifold.extrude(cs, z1 - z0).translate((0, 0, z0))


def tray():
    outer = slab(rrect(OUT_W, OUT_D, R), 0, FLOOR + DEPTH)
    inner = slab(rrect(IN_W, IN_D, R - WALL), FLOOR, FLOOR + DEPTH + 1)
    return outer - inner


def lid():
    """Printed plate down: the plate, with the plug on top (it goes into the tray)."""
    plate = slab(rrect(OUT_W, OUT_D + GRIP, R, 0, GRIP / 2), 0, FLOOR)
    pw, pd = IN_W - 2 * FIT, IN_D - 2 * FIT
    ring = rrect(pw, pd, R - WALL - FIT) - rrect(pw - 2 * PLUG_W, pd - 2 * PLUG_W, R - WALL - FIT - PLUG_W)
    return plate + slab(ring, FLOOR - 0.01, FLOOR + PLUG_H)


def assembled():
    """Lid on the tray, for the viewer."""
    return tray() + lid().mirror((0, 0, 1)).translate((0, 0, 2 * FLOOR + DEPTH))


def to_trimesh(m):
    mesh = m.to_mesh()
    return trimesh.Trimesh(np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts), process=False)


def main():
    for name, man in (("case-tray", tray()), ("case-lid", lid())):
        t = to_trimesh(man)
        assert man.status().name == "NoError" and t.is_watertight, name
        t.export(HERE / f"{name}.stl")
        print(f"{name}.stl: {len(t.faces)} triangles, size {np.ptp(t.bounds, axis=0).round(1)} mm")


if __name__ == "__main__":
    main()
