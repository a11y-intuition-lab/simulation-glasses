# A11y Simulation Glasses

Part of [A11y Intuition Lab](https://a11y-intuition-lab.github.io) — *Play. Reflect. Design for everyone.*

> **Status: draft.** The booklet has not been printed or assembled yet.
> Fit, lens mounting and the number of tape layers still need testing.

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

The booklet is in Norwegian for now: see [`no/`](no/) and its
[README](no/README.md). An English version is planned.

## Contents

| File | What it is |
|---|---|
| [`no/simuleringsbriller.html`](no/simuleringsbriller.html) | The 14-page booklet: guide, lens fronts and frames. Open in Chrome or Edge and print at 100 %. |
| [`no/simuleringsbriller-alternativ.html`](no/simuleringsbriller-alternativ.html) | 4-page add-on: separate lenses, an eye chart and a two-layer frame. |
| `no/simuleringsbriller.js`, `.css` | Shared drawing code and styles for both files and the laser script. |
| [`no/ramme-laser.svg`](no/ramme-laser.svg) | A4 sheet with two single frames for a laser cutter (red = cut, blue = score). |
| [`no/lag-laserfil.mjs`](no/lag-laserfil.mjs) | Regenerates the laser file from the booklet: `node lag-laserfil.mjs` (add `--logo` to engrave the logo). |
| [`fonts/`](fonts/) | Self-hosted Poppins and Nunito Sans (SIL OFL 1.1). |
| [`docs/prior-art.md`](docs/prior-art.md) | Existing commercial and DIY simulation glasses. |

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

## Safety

- Do not walk, use stairs, cycle or drive while wearing the glasses.
- Sit down, and take them off if you feel dizzy or get a headache.

## Prior art

See [docs/prior-art.md](docs/prior-art.md) for existing commercial and DIY
simulation glasses.

## License

- Templates, images and text: [CC BY 4.0](LICENSE-CC-BY-4.0.txt)
- Code (`no/lag-laserfil.mjs` and the script in the booklet): [MIT](LICENSE-MIT.txt)
- Fonts: SIL Open Font License 1.1, see [`fonts/OFL.txt`](fonts/OFL.txt)
