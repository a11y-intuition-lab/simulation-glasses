// Makes the laser cutting file for the spectacle frame in the booklet.
// The measurements, the arm, the tabs and the logo are all read from
// assets/glasses.js, so the laser file follows the printed template.
//
//   node laser/make-laser-file.mjs                 -> laser/frame-laser.svg
//   node laser/make-laser-file.mjs other.svg       -> other.svg
//   --logo                                         engrave the logo on the frame and the arms
//
// Colours follow the usual laser cutter convention:
//   red   #FF0000  cut
//   blue  #0000FF  score (low power, do not cut through)
//   black #000000  engrave (logo, only with --logo)
//
// The comment written into the SVG is still in Norwegian (kept unchanged so the
// output stays byte-identical with earlier versions).
import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const mappe = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const LOGO = args.includes("--logo");
const utArg = args.find((a) => !a.startsWith("--"));
const utfil = utArg ? resolve(utArg) : join(mappe, "frame-laser.svg");
const kilde = join(mappe, "..", "assets", "glasses.js");
const html = readFileSync(kilde, "utf8");

const hent = (re, navn) => {
  const m = html.match(re);
  if (!m) throw new Error(`Could not find ${navn} in ${basename(kilde)}`);
  return m[0];
};
const { LINSE, OVERLAPP, APNING, RAMME, rrekt, TAB, medTabber } = new Function(`
  ${hent(/const LINSE = .*$/m, "LINSE")}
  ${hent(/const OVERLAPP = .*$/m, "OVERLAPP")}
  ${hent(/const APNING = .*$/m, "APNING")}
  ${hent(/const RAMME = .*$/m, "RAMME")}
  ${hent(/function rrekt\([\s\S]*?\n}/, "rrekt")}
  ${hent(/const TAB = [\s\S]*?\nfunction medTabber\([\s\S]*?\n}/, "medTabber")}
  return { LINSE, OVERLAPP, APNING, RAMME, rrekt, TAB, medTabber };
`)();
const ARM = hent(/const ARM_STI = "([^"]+)"/, "ARM_STI").match(/"([^"]+)"/)[1];

// The logo is engraved in black. It is read from the lab-logo symbol in glasses.js.
// merke(x, y, d): a square mark in the middle of the frame, d mm wide.
// armLogo: the logo on the arm, centred on (0, 0).
const svart = (svg) => svg.replace(/fill="#[0-9A-Fa-f]+"/g, 'fill="#000000"');
const symbol = (id) => {
  const m = html.match(new RegExp(`<symbol id="${id}" viewBox="([^"]+)">([\\s\\S]*?)</symbol>`));
  return m && { viewBox: m[1].split(" ").map(Number), innhold: m[2] };
};
let merke = () => "", armLogo = "";
if (LOGO) {
  // A11y Intuition Lab: only the figure is engraved, not the dark background.
  const lab = symbol("lab-logo");
  if (!lab) throw new Error(`No logo found in ${basename(kilde)}`);
  const figur = svart(lab.innhold.replace(/<rect[^>]*\/>/, ""));
  const [, , vb] = lab.viewBox;
  merke = (x, y, dm) => `<g transform="translate(${x - dm / 2} ${y - dm / 2}) scale(${dm / vb})">${figur}</g>`;
  armLogo = merke(0, 0, 11);
}

const KUTT = 'fill="none" stroke="#FF0000" stroke-width="0.1"';
const RILL = 'fill="none" stroke="#0000FF" stroke-width="0.1"';


const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
const apX = R.bro / 2 + APNING.b / 2;
// Same outline as ramme("enkel") in assets/glasses.js
const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} H9 ` +
             `C8,${hh - 5} 4,${hh - 12} 0,${hh - 12} C-4,${hh - 12} -8,${hh - 5} -9,${hh} ` +
             `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh} Z`;

// The glass openings have no tabs, so the pieces fall out in the cutter.
const ramme = (x, y) => `<g class="ramme" transform="translate(${x} ${y})">
    <path d="${rrekt(-apX, 0, APNING.b, APNING.h, APNING.r)}" ${KUTT}/>
    <path d="${rrekt(apX, 0, APNING.b, APNING.h, APNING.r)}" ${KUTT}/>
    <path d="${medTabber(kant)}" ${KUTT}/>
    <line x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}" ${RILL}/>
    <line x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}" ${RILL}/>
    ${merke(0, -hh + 6.5, 9)}
  </g>`;

// The arm: 152 mm long, from y -8 to 27. The other arm is mirrored.
const arm = (x, y, speil) => `<g class="arm" transform="translate(${x} ${y})">
    <g${speil ? ' transform="translate(152 0) scale(-1 1)"' : ""}>
      <path d="${medTabber(ARM)}" ${KUTT}/>
      <line x1="12" y1="-8" x2="12" y2="8" ${RILL}/>
    </g>
    <g transform="translate(${speil ? 152 - 62 : 62} 0)">${armLogo}</g>
  </g>`;

// Two complete glasses on one A4 sheet (210 × 297 mm)
const B = 210, H = 297, SETT_H = R.hoyde + 3 + 35 + 3 + 35;
const topp = (H - 2 * SETT_H - 12) / 2;
const sett = (y0) => `
  ${ramme(B / 2, y0 + hh)}
  ${arm((B - 152) / 2, y0 + R.hoyde + 3 + 8, false)}
  ${arm((B - 152) / 2, y0 + R.hoyde + 3 + 35 + 3 + 8, true)}`;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Simuleringsbriller, to enkle rammer på et A4-ark for laserkutter. Laget av lag-laserfil.mjs.
     Rødt: kutt, med tabber på ${TAB} mm så delene blir sittende i arket. Blått: rill (brett bakover).${LOGO ? " Svart: gravering." : ""}
     Lim armene på innsiden av sideklaffene. Linsen er ${LINSE.b} × ${LINSE.h} mm og overlapper åpningen med ${OVERLAPP} mm. -->
<svg xmlns="http://www.w3.org/2000/svg" width="${B}mm" height="${H}mm" viewBox="0 0 ${B} ${H}">
  ${sett(topp)}
  ${sett(topp + SETT_H + 12)}
</svg>
`;
writeFileSync(utfil, svg);
console.log(`Wrote ${basename(utfil)} (A4, two frames, ${TAB} mm tabs${LOGO ? ", with logo" : ""})`);
