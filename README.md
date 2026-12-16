# A11y Simulation Glasses

Part of [A11y Intuition Lab](https://a11yintuition.org/) — *Play. Reflect. Design for everyone.*

> **Status: draft.** The booklets have not been printed or assembled yet,
> and the 3D frame has not been test-printed. Fit, lens mounting and the
> number of tape layers still need testing.

## What this is

A printable booklet for making your own vision simulation glasses: a paper
frame with swappable lens fronts on transparency film (overhead sheets) and
paper that
give a rough impression of nine vision conditions. Use them in workshops
and teaching to find barriers in digital products: websites, apps, forms.

The glasses are a **barrier-finding tool, not a disability experience.**
Wearing them for a few minutes does not show what it is like to live with
low vision. People adapt, use assistive technology and have their own
strategies. Use the glasses to find barriers in a design, then fix the
design. They do not replace testing with people who have vision
impairments.

The booklet is in English, with Norwegian (bokmål) as an alternative. All
text lives in one file per language, so more translations can be added
(see [Translating](#translating)).

## Contents

| File | What it is |
|---|---|
| [`booklet.html`](booklet.html) | The 14-page booklet: guide, lens fronts and frames. Open in a browser, pick a language (`booklet.html?lang=nb`) and print at 100 %. |
| [`booklet-addon.html`](booklet-addon.html) | 4-page add-on: separate lenses, an eye chart and a two-layer frame. Same `?lang=` choice. |
| [`booklet-3d.html`](booklet-3d.html) | 3-page add-on: one film insert per lens for the 3D-printed frame. Same `?lang=` choice. |
| [`3d/`](3d/) | The 3D-printed frame: STL files, a viewer ([`3d/index.html`](3d/index.html)) with printing and assembly steps, and the generator `3d/make_frame.py`. Also an optional front cover that protects the glasses and holds the inserts (`3d/make_case.py`). [`3d/v2/`](3d/v2/) is version 2: the shield built into the front and arms that fold behind it (`3d/v2/make_frame_v2.py`). |
| [`assets/glasses.js`](assets/glasses.js) | Geometry, SVG drawing and page builder for all three booklets and the laser script. No human-language text. |
| [`assets/glasses.css`](assets/glasses.css) | Styles for the booklets. |
| [`assets/fonts/`](assets/fonts/) | Self-hosted Poppins and Nunito Sans (SIL OFL 1.1). |
| [`lang/`](lang/) | One file per language with all text (`en.js`, `nb.js`), and the list of languages (`languages.js`). |
| [`laser/frame-laser.svg`](laser/frame-laser.svg) | A4 sheet with two single frames for a laser cutter (red = cut, blue = score). |
| [`laser/make-laser-file.mjs`](laser/make-laser-file.mjs) | Regenerates the laser file from `assets/glasses.js`: `node laser/make-laser-file.mjs` (add `--logo` to engrave the logo). |
| [`prior-art.html`](prior-art.html) | Existing commercial and DIY simulation glasses. |

The pages are drawn with JavaScript when the file opens, so the booklets
work straight from disk (`file://`) without a server or build step. All
measurements are in millimetres.

## Lenses

| No. | Lens | Material |
|---|---|---|
| 1 | Cataract | Film, yellow tint + matte tape |
| 2 | Age-related macular degeneration | Film |
| 3 | Glaucoma | Film |
| 4 | Diabetic retinopathy | Film |
| 5 | Retinal detachment, one eye | Film |
| 6 | Tunnel vision | Paper with a pinhole |
| 7–8 | Hemianopia, left / right | Paper |
| 9 | Light perception only | Plain 80 g paper |

Blur lenses are left out for now: layers of matte tape are likely to give uneven,
uncalibrated results. Cheap +3 reading glasses give real optical blur. Colour vision
deficiency is also left out: it is better simulated on screen than with
physical filters.

## Making them

Print the booklet at actual size (100 %) and check that the scale bar
measures 100 mm. Pages 1–7 go on plain paper, lens fronts 1–5 (page 8) on
transparency film, lens fronts 6–9 (page 9) on 160 g paper and the frames
(pages 10–14, numbered for each lens) on 250 g card. Cut the side flaps off
a front along the dashed line and fix it inside a frame with double-sided
tape, or with removable tape to swap fronts. Without a frame, fold the
flaps back instead.

**Use transparency film made for your printer type.** Inkjet film in a
laser printer can melt and damage the printer.

The add-on (`booklet-addon.html`) has separate lenses for both eyes on
film and 80 g paper, a rough eye chart for 3 metres, and a double frame on
160–250 g paper with the lenses glued between the two layers.

The inserts (`booklet-3d.html`) are for the 3D-printed frame in `3d/`.
Each insert is one piece, 125 × 40 mm plus a 20 × 16 mm grip tab, that covers both
openings and the bridge and slides into a slot on the back of the frame
front, tab up. Inserts 1–7 all go on transparency film, with 5, 6 and 7
printed twice. Turned over, insert 7 gives right-side hemianopia (lens 8), and
lens 9 is cut from plain 80 g paper. `make-pdf.py` makes a print-ready PDF with
each page as an image, for printers that struggle with transparency.

### 3D-printed frame (draft)

`3d/` has STL files for a frame front, a slot piece that sits on its back,
two arms that click onto hinge bars, and an optional shield that blocks the
view round the lenses, as simulation glasses usually do. Open
[`3d/index.html`](3d/index.html) for a 3D viewer, the file list and the
printing and assembly steps. The parts are generated by
`3d/make_frame.py` (Python with numpy, shapely, manifold3d and trimesh):
change the sizes at the top and run `python3 3d/make_frame.py`. None of it
has been test-printed yet. With the shield on, the arms do not fold flat.

### Laser cutting

`laser/frame-laser.svg` is an A4 sheet with two single frames for a laser
cutter. Red is cut, blue is score. The cut lines have small tabs, so the
parts stay in the sheet and can be handed out as a kit. Regenerate it with
`node laser/make-laser-file.mjs`, or `node laser/make-laser-file.mjs --logo`
to engrave the logo. The tab width (`TAB`) is set in `assets/glasses.js`
and needs testing for the material.

## Translating

1. Copy `lang/en.js` to `lang/<code>.js` and change the code in the
   `SimGlasses.addLanguage("en", …)` call.
2. Translate the values. Keep the keys, the HTML tags and the placeholders
   such as `{p:lenses}` (page numbers are filled in by the page builder).
3. Add the language to `lang/languages.js`.
4. Open `booklet.html?lang=<code>` and check that the text fits each page.

If a language file is missing, the booklet falls back to English, then
Norwegian.

## Safety

- Do not walk, use stairs, cycle or drive while wearing the glasses.
- Sit down, and take them off if you feel dizzy or get a headache.

## Roadmap

- Source list with research on disability simulation
- Version, date and how to cite the booklet
- Blur lenses. Matte tape probably gives uneven results and has been left
  out. Alternatives to try: one layer of matte film, sanded film, reading
  glasses, and a reading chart for 40–50 cm
- Child size (frame printed at 90 %, lenses at the same scale)
- Shop-bought safety glasses as an alternative to paper
- Test-print the 3D frame; move the hinges so the arms fold flat with the shield on
- Colour vision deficiency, which is better simulated on screen than with
  filters
- The lens-to-WCAG mapping is a suggestion. English criterion names are
  from WCAG 2.2 (W3C); the Norwegian names are taken from uu-tilsynet

## Prior art

See [prior-art.html](prior-art.html) for existing commercial and DIY
simulation glasses.

## License

- Templates, images and text: [CC BY 4.0](LICENSE-CC-BY-4.0.txt)
- Code (`assets/glasses.js`, `laser/make-laser-file.mjs`, `3d/make_frame.py`): [MIT](LICENSE-MIT.txt)
- 3D models (`3d/*.stl`): [CC BY 4.0](LICENSE-CC-BY-4.0.txt)
- Fonts: SIL Open Font License 1.1, see [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt)
