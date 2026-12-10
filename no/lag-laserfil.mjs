// Lager laserkuttefila for brillerammen fra heftet.
// Målene, armen og tabbene hentes fra simuleringsbriller.js og logoen fra HTML-fila, så laserfila følger malen.
//
//   node lag-laserfil.mjs                              -> ramme-laser.svg
//   node lag-laserfil.mjs simuleringsbriller-x.html    -> ramme-laser-x.svg
//   --logo                                             graver logoen på rammen og armene
//
// Farger etter vanlig konvensjon for laserkuttere:
//   rød  #FF0000  kutt
//   blå  #0000FF  rill (lav effekt, skjær ikke gjennom)
//   svart #000000 gravering (logo, bare med --logo)
import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const mappe = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const LOGO = args.includes("--logo");
const kilde = resolve(args.find((a) => !a.startsWith("--")) ?? join(mappe, "simuleringsbriller.html"));
const utfil = join(dirname(kilde), basename(kilde, ".html").replace("simuleringsbriller", "ramme-laser") + ".svg");
// Målene og funksjonene står i skriptfila ved siden av (simuleringsbriller.js), logoen i HTML-fila.
const skript = join(dirname(kilde), "simuleringsbriller.js");
const html = readFileSync(kilde, "utf8") + "\n" + readFileSync(skript, "utf8");

const hent = (re, navn) => {
  const m = html.match(re);
  if (!m) throw new Error(`Fant ikke ${navn} i ${basename(kilde)}`);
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

// Logoen graveres i svart. Den hentes fra symbolene i HTML-fila.
// merke(x, y, d): et kvadratisk merke midt på rammen, d mm bredt.
// armLogo: logoen på armen, sentrert i (0, 0).
const svart = (svg) => svg.replace(/fill="#[0-9A-Fa-f]+"/g, 'fill="#000000"');
const symbol = (id) => {
  const m = html.match(new RegExp(`<symbol id="${id}" viewBox="([^"]+)">([\\s\\S]*?)</symbol>`));
  return m && { viewBox: m[1].split(" ").map(Number), innhold: m[2] };
};
let merke = () => "", armLogo = "";
if (LOGO) {
  // A11y Intuition Lab: bare figuren graveres, uten den mørke bakgrunnsflaten.
  const lab = symbol("lab-logo");
  if (!lab) throw new Error(`Fant ingen logo i ${basename(kilde)}`);
  const figur = svart(lab.innhold.replace(/<rect[^>]*\/>/, ""));
  const [, , vb] = lab.viewBox;
  merke = (x, y, dm) => `<g transform="translate(${x - dm / 2} ${y - dm / 2}) scale(${dm / vb})">${figur}</g>`;
  armLogo = merke(0, 0, 11);
}

const KUTT = 'fill="none" stroke="#FF0000" stroke-width="0.1"';
const RILL = 'fill="none" stroke="#0000FF" stroke-width="0.1"';


const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
const apX = R.bro / 2 + APNING.b / 2;
// Samme omriss som ramme("enkel") i simuleringsbriller.html
const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} H9 ` +
             `C8,${hh - 5} 4,${hh - 12} 0,${hh - 12} C-4,${hh - 12} -8,${hh - 5} -9,${hh} ` +
             `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh} Z`;

// Glassåpningene har ingen tabber, så bitene faller ut i kutteren.
const ramme = (x, y) => `<g class="ramme" transform="translate(${x} ${y})">
    <path d="${rrekt(-apX, 0, APNING.b, APNING.h, APNING.r)}" ${KUTT}/>
    <path d="${rrekt(apX, 0, APNING.b, APNING.h, APNING.r)}" ${KUTT}/>
    <path d="${medTabber(kant)}" ${KUTT}/>
    <line x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}" ${RILL}/>
    <line x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}" ${RILL}/>
    ${merke(0, -hh + 6.5, 9)}
  </g>`;

// Armen: 152 mm lang, fra y -8 til 27. Den andre armen speiles.
const arm = (x, y, speil) => `<g class="arm" transform="translate(${x} ${y})">
    <g${speil ? ' transform="translate(152 0) scale(-1 1)"' : ""}>
      <path d="${medTabber(ARM)}" ${KUTT}/>
      <line x1="12" y1="-8" x2="12" y2="8" ${RILL}/>
    </g>
    <g transform="translate(${speil ? 152 - 62 : 62} 0)">${armLogo}</g>
  </g>`;

// To komplette briller på ett A4-ark (210 × 297 mm)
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
console.log(`Skrev ${basename(utfil)} (A4, to rammer, tabber på ${TAB} mm${LOGO ? ", med logo" : ""})`);
