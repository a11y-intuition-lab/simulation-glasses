// Alle mål i millimeter. SVG-ene bruker viewBox i mm og width/height i mm,
// så utskrift i 100 % gir riktig størrelse.

const LINSE = { b: 54, h: 40, r: 12 };   // linsen som klippes ut
const OVERLAPP = 3;                       // linsen er så mye større enn åpningen
const APNING = { b: LINSE.b - 2 * OVERLAPP, h: LINSE.h - 2 * OVERLAPP, r: LINSE.r - OVERLAPP };
const RAMME = { bredde: 140, hoyde: 48, bro: 20, klaff: 25, klaffSmalning: 6 };

let idTeller = 0;
const nyId = (prefiks) => `${prefiks}-${++idTeller}`;

// Avrundet rektangel sentrert i (cx, cy)
function rrekt(cx, cy, b, h, r) {
  const x0 = cx - b / 2, x1 = cx + b / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  return `M${x0 + r},${y0} H${x1 - r} A${r},${r} 0 0 1 ${x1},${y0 + r} V${y1 - r} ` +
         `A${r},${r} 0 0 1 ${x1 - r},${y1} H${x0 + r} A${r},${r} 0 0 1 ${x0},${y1 - r} ` +
         `V${y0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} Z`;
}

// Tabber: små biter som ikke kuttes, så delene blir sittende i arket når den
// enkle rammen laserkuttes (se lag-laserfil.mjs). Vises også på utskriften.
const TAB = 0.8;        // bredden på hver tabb i mm. Juster etter materialet.
const TAB_MIN = 20;     // rette linjer kortere enn dette får ingen tabb
const TAB_TO = 60;      // linjer lengre enn dette får to tabber

// Leser en sti med absolutte kommandoer (M H V L C A Z) og lager tabber
// midt på de lange rette linjene. Buer kuttes som før.
function medTabber(sti) {
  const tokens = sti.match(/[MHVLCAZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = null, ut = "", penn = null;
  const tall = () => parseFloat(tokens[i++]);
  const f = (v) => +v.toFixed(3);
  const flytt = (px, py) => {
    if (!penn || penn[0] !== px || penn[1] !== py) ut += `M${f(px)},${f(py)} `;
  };
  const linje = (x1, y1) => {
    const lengde = Math.hypot(x1 - x, y1 - y);
    const n = lengde < TAB_MIN ? 0 : lengde < TAB_TO ? 1 : 2;
    const ux = (x1 - x) / lengde, uy = (y1 - y) / lengde;
    let fra = 0;
    flytt(x, y);
    for (let k = 1; k <= n; k++) {
      const midt = (lengde * k) / (n + 1);
      ut += `L${f(x + ux * (midt - TAB / 2))},${f(y + uy * (midt - TAB / 2))} `;
      fra = midt + TAB / 2;
      ut += `M${f(x + ux * fra)},${f(y + uy * fra)} `;
    }
    ut += `L${f(x1)},${f(y1)} `;
    penn = [x1, y1]; x = x1; y = y1;
  };
  while (i < tokens.length) {
    if (/[A-Z]/.test(tokens[i])) cmd = tokens[i++];
    switch (cmd) {
      case "M": x = sx = tall(); y = sy = tall(); penn = null; cmd = "L"; break;
      case "L": linje(tall(), tall()); break;
      case "H": linje(tall(), y); break;
      case "V": linje(x, tall()); break;
      case "C": {
        const p = [tall(), tall(), tall(), tall(), tall(), tall()];
        flytt(x, y); ut += `C${p.map(f).join(",")} `;
        x = p[4]; y = p[5]; penn = [x, y]; break;
      }
      case "A": {
        const p = [tall(), tall(), tall(), tall(), tall(), tall(), tall()];
        flytt(x, y); ut += `A${p.slice(0, 5).join(" ")} ${f(p[5])},${f(p[6])} `;
        x = p[5]; y = p[6]; penn = [x, y]; break;
      }
      case "Z": i++; if (x !== sx || y !== sy) linje(sx, sy); cmd = null; break;
      default: throw new Error(`Ukjent kommando ${cmd} i stien`);
    }
  }
  return ut.trim();
}

// Deterministisk tilfeldighet, så malen blir lik hver gang
function prng(frø) {
  return function () {
    frø |= 0; frø = (frø + 0x6D2B79F5) | 0;
    let t = Math.imul(frø ^ (frø >>> 15), 1 | frø);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Mønstrene tegnes i linsens koordinater: x -27..27, y -20..20, sett forfra.
// oye: "h" = brukerens høyre øye (venstre på arket), "v" = brukerens venstre øye.
// nese: +1 hvis nesen er mot høyre på arket, -1 hvis mot venstre.
const monstre = {
  tom: () => "",

  katarakt: () => {
    const g = nyId("kat");
    return `<defs><radialGradient id="${g}" cx="0" cy="0" r="30" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#a5781f" stop-opacity=".55"/>
        <stop offset="1" stop-color="#d4b23a" stop-opacity=".4"/></radialGradient></defs>
      <rect x="-30" y="-25" width="60" height="50" fill="url(#${g})"/>`;
  },

  makula: (oye, nese) => {
    const g = nyId("amd");
    const tilf = prng(oye === "h" ? 11 : 23);
    let flekker = `<circle cx="${nese * 1}" cy="1" r="11" fill="url(#${g})"/>`;
    for (let i = 0; i < 5; i++) {
      const v = tilf() * Math.PI * 2, d = 5 + tilf() * 4;
      flekker += `<circle cx="${(Math.cos(v) * d).toFixed(2)}" cy="${(Math.sin(v) * d * .8 + 1).toFixed(2)}" r="${(3 + tilf() * 3).toFixed(2)}" fill="url(#${g})"/>`;
    }
    return `<defs><radialGradient id="${g}">
        <stop offset="0" stop-color="#1a1a1a" stop-opacity=".95"/>
        <stop offset=".5" stop-color="#2a2a2a" stop-opacity=".8"/>
        <stop offset="1" stop-color="#333" stop-opacity="0"/></radialGradient></defs>${flekker}`;
  },

  glaukom: (oye, nese) => {
    const g = nyId("gla");
    return `<defs><radialGradient id="${g}" cx="${nese * 2}" cy="1" r="27" gradientUnits="userSpaceOnUse"
        gradientTransform="translate(0 1) scale(1 .85) translate(0 -1)">
        <stop offset="0" stop-color="#111" stop-opacity="0"/>
        <stop offset=".35" stop-color="#111" stop-opacity="0"/>
        <stop offset=".7" stop-color="#111" stop-opacity=".75"/>
        <stop offset="1" stop-color="#111" stop-opacity=".97"/></radialGradient></defs>
      <rect x="-30" y="-25" width="60" height="50" fill="url(#${g})"/>
      <path d="M${-nese * 14},-4 C${-nese * 10},-13 ${nese * 4},-14 ${nese * 12},-9 L${nese * 10},-6 C${nese * 3},-10 ${-nese * 8},-9 ${-nese * 11},-2 Z" fill="#111" fill-opacity=".55"/>`;
  },

  retinopati: (oye) => {
    const tilf = prng(oye === "h" ? 101 : 202);
    let s = "";
    for (let i = 0; i < 16; i++) {
      const x = -22 + tilf() * 44, y = -15 + tilf() * 30;
      const rx = 1.2 + tilf() * 3.2, ry = rx * (.5 + tilf() * .6), rot = tilf() * 180;
      s += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}"
              transform="rotate(${rot.toFixed(0)} ${x.toFixed(2)} ${y.toFixed(2)})" fill="#2b1810" fill-opacity="${(.75 + tilf() * .22).toFixed(2)}"/>`;
    }
    for (let i = 0; i < 20; i++) {
      s += `<circle cx="${(-23 + tilf() * 46).toFixed(2)}" cy="${(-16 + tilf() * 32).toFixed(2)}" r=".45" fill="#2b1810"/>`;
    }
    return s;
  },

  netthinne: (oye) => {
    if (oye !== "h") return "";
    let bolge = "";
    for (let x = 30; x >= -30; x -= 3) {
      const y = -1 + Math.sin(x / 5) * 2.2 + Math.sin(x / 2.3) * .8;
      bolge += ` L${x},${y.toFixed(2)}`;
    }
    return `<path d="M-30,-25 H30${bolge} Z" fill="#1a1a1a" fill-opacity=".9"/>`;
  },

  tunnel: () => `<rect x="-30" y="-25" width="60" height="50" fill="#000"/>
      <circle cx="0" cy="0" r="2.5" fill="#fff" stroke="#000" stroke-width=".15"/>
      <path d="M-1.2,0 H1.2 M0,-1.2 V1.2" stroke="#999" stroke-width=".15"/>`,

  // Sett forfra er brukerens venstre side til høyre på arket.
  halvVenstre: () => `<rect x="0" y="-25" width="30" height="50" fill="#000"/>`,
  halvHoyre: () => `<rect x="-30" y="-25" width="30" height="50" fill="#000"/>`,
};

const linser = [
  { nr: 1, kort: "Grå stær", navn: "Grå stær (katarakt)", medium: "Film", monster: "katarakt",
    hva: "Tåkete, gulnet syn med blending og lav kontrast.",
    gjor: "Skriv ut i farge, eller legg gult filter eller en gul plastmappe over. 2 lag matt tape eller et tynt lag vaselin." },
  { nr: 2, kort: "Makuladegenerasjon", navn: "Aldersrelatert makuladegenerasjon", medium: "Film", monster: "makula",
    hva: "Mørk eller uskarp flekk midt i synsfeltet, mens sidesynet er bevart. Rette linjer kan også se bølgete ut. Det viser ikke brillene.",
    gjor: "1 lag matt tape over hele linsen." },
  { nr: 3, kort: "Glaukom", navn: "Glaukom (grønn stær)", medium: "Film", monster: "glaukom",
    hva: "Sidesynet blir gradvis borte, ofte uten at man merker det selv. Skarpsynet i midten er ofte bevart lenge.",
    gjor: "Ingen." },
  { nr: 4, kort: "Diabetisk retinopati", navn: "Diabetisk retinopati", medium: "Film", monster: "retinopati",
    hva: "Flekkvis tap av syn og nedsatt skarphet.",
    gjor: "1 lag matt tape over hele linsen." },
  { nr: 5, kort: "Netthinneløsning", navn: "Netthinneløsning, ett øye", medium: "Film", monster: "netthinne",
    hva: "En skygge eller et «gardin» over deler av synsfeltet på ett øye. Det er akutt: lysglimt, nye flytende flekker eller et gardin i synet krever legehjelp straks.",
    gjor: "Ingen. Linsen for venstre øye er tom." },
  { nr: 6, kort: "Tunnelsyn", navn: "Tunnelsyn", medium: "Papir", monster: "tunnel",
    hva: "Bare en liten sentral del av synsfeltet er igjen, som ved langtkommen retinitis pigmentosa eller glaukom. Hullet gjør bildet litt skarpere enn ved ekte tunnelsyn.",
    gjor: "Stikk hull i den hvite sirkelen med en spiss blyant eller nål. Mindre hull gir smalere tunnel." },
  { nr: 7, kort: "Halvsidig venstre", navn: "Halvsidig synstap, venstre", medium: "Papir", monster: "halvVenstre",
    hva: "Brukerens venstre halvdel av synsfeltet er borte på begge øyne, ofte etter hjerneslag. Noen får også nedsatt oppmerksomhet mot den siden. Det viser ikke brillene.",
    gjor: "Skjær ut det grå feltet." },
  { nr: 8, kort: "Halvsidig høyre", navn: "Halvsidig synstap, høyre", medium: "Papir", monster: "halvHoyre",
    hva: "Brukerens høyre halvdel av synsfeltet er borte på begge øyne.",
    gjor: "Skjær ut det grå feltet." },
  { nr: 9, kort: "Bare lysoppfatning", navn: "Bare lysoppfatning", medium: "Papir", monster: "tom",
    hva: "Man skiller lys fra mørke, men ser ikke former. Vil dere forstå hvordan blinde bruker løsningen, test heller med skjermleser.",
    gjor: "Ikke skjær ut glassene: papiret er linsen. Det slipper gjennom lys, men ikke former. Blir det for mørkt, skriv ut fronten på 80 g papir." },
];

function linseSVG(linse, oye) {
  const nese = oye === "h" ? 1 : -1;
  const klipp = nyId("klipp");
  const omriss = rrekt(0, 0, LINSE.b, LINSE.h, LINSE.r);
  const id = `${linse.nr}${oye.toUpperCase()}`;
  // Dekkende papirlinser: merkene står på den svarte delen, som er det som blir igjen
  const dekkende = linse.medium === "Papir" && linse.monster !== "tom";
  let merker;
  if (dekkende) {
    const cx = linse.monster === "halvVenstre" ? 13.5 : linse.monster === "halvHoyre" ? -13.5 : 0;
    merker = `<g fill="#fff" font-family="sans-serif" text-anchor="middle">
      <text x="${cx}" y="-10" font-size="3.4" font-weight="700">${id}</text>
      <text x="${cx}" y="9.5" font-size="2.4">${linse.kort}</text>
      <text x="${cx}" y="14" font-size="2.4">${nese > 0 ? "nese →" : "← nese"}</text></g>`;
  } else {
    // Filmlinser: merkene står i kanten som skjules bak rammen
    // Hvit tekst blir gjennomsiktig på filmen, og leses godt i mørke felt
    const mork = linse.monster === "glaukom";
    const fargeTopp = mork || (linse.monster === "netthinne" && oye === "h") ? "#fff" : "#444";
    const fargeBunn = mork ? "#fff" : "#444";
    const farge = mork ? "#fff" : "#444";
    const pilX = nese * (LINSE.b / 2 - 1.5);
    merker = `<path d="M${pilX},0 l${-nese * 1.6},-1.1 v2.2 Z" fill="${farge}"/>
      <text x="0" y="${-LINSE.h / 2 + 2.4}" font-size="2.2" font-weight="700" text-anchor="middle" fill="${fargeTopp}" font-family="sans-serif">${id}</text>
      <text x="0" y="${LINSE.h / 2 - 0.8}" font-size="2" text-anchor="middle" fill="${fargeBunn}" font-family="sans-serif">${linse.kort}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LINSE.b + 1}mm" height="${LINSE.h + 1}mm"
      viewBox="${-LINSE.b / 2 - .5} ${-LINSE.h / 2 - .5} ${LINSE.b + 1} ${LINSE.h + 1}" aria-hidden="true">
    <defs><clipPath id="${klipp}"><path d="${omriss}"/></clipPath></defs>
    <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}${merker}</g>
    <path d="${omriss}" fill="none" stroke="#000" stroke-width=".25"/>
  </svg>`;
}

// Ekstra ruter på arket som ikke står i oversikten
const ekstra = {
  "r": { nr: "R", kort: "Reserve", monster: "tom", medium: "Film" },
};
const finnLinse = (id) => ekstra[id] ?? linser.find((l) => String(l.nr) === id);

// Ett par = høyre øye over venstre øye. Gridet fyller kolonne for kolonne.
function linseark(ider) {
  return ider.map(finnLinse).map((l) => linseSVG(l, "h") + linseSVG(l, "v")).join("");
}

// Tekst som kan speilvendes. Baksiden ligger speilet om bretten, så tekst der
// får scale(-1 1) og blir dermed rotert 180° på arket. Da leses den riktig
// når brillene snus og man ser baksiden.
function tekst(x, y, innhold, str, bak, ekstra = "") {
  const t = bak ? `translate(${x} ${y}) scale(-1 1)` : `translate(${x} ${y})`;
  return `<text transform="${t}" font-size="${str}" text-anchor="middle" dominant-baseline="central" ${ekstra}>${innhold}</text>`;
}

// Rammen sett forfra, sentrert i (0,0). Overkanten (y = -hh) er bretten.
// modus: "forside" og "bakside" for dobbel ramme, "enkel" for ett lag
function ramme(modus, nr = "") {
  // Synstilstanden står under glassåpningene når rammen har et linsenummer
  const navn = nr ? linser.find((l) => String(l.nr) === String(nr))?.kort ?? "" : "";
  const bak = modus === "bakside", illu = modus === "illustrasjon", enkel = modus === "enkel" || illu;
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  // Dobbel ramme: overkanten mellom -hb og hb er bretten og tegnes stiplet.
  // Enkel ramme: overkanten er en vanlig klippekant.
  const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} H9 ` +
               `C8,${hh - 5} 4,${hh - 12} 0,${hh - 12} C-4,${hh - 12} -8,${hh - 5} -9,${hh} ` +
               `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh}`;
  const apninger = rrekt(-apX, 0, APNING.b, APNING.h, APNING.r) + " " + rrekt(apX, 0, APNING.b, APNING.h, APNING.r);
  const forside = `
    <use href="#lab-logo" x="-4.5" y="${-hh + 2}" width="9" height="9"/>
    ${tekst(-apX, -hh + 3.5, "A11y Intuition Lab", 2.6, false, 'class="ramme-tekst merke-tekst"')}
    ${tekst(apX, -hh + 3.5, "Play. Reflect. Design for everyone.", 2.2, false, 'class="ramme-tekst merke-tekst"')}`;
  const bakside = `
    ${tekst(hb + R.klaff / 2, -6, "Nr.", 3.2, true, 'class="ramme-tekst"')}
    <line x1="${hb + 5}" y1="4" x2="${yt - 4}" y2="4" stroke="var(--ramme-tekst)" stroke-width=".25"/>
    ${tekst(-hb - R.klaff / 2, -2, "lim armen", 2.4, true, 'class="ramme-tekst"')}
    ${tekst(-hb - R.klaff / 2, 1.5, "her", 2.4, true, 'class="ramme-tekst"')}
    ${tekst(hb + R.klaff / 2, 12, "lim armen her", 2, true, 'class="ramme-tekst"')}`;
  return `
    <path class="ramme-fyll" d="${kant} Z ${apninger}" style="stroke: none"/>
    <path d="${enkel && !illu ? medTabber(kant + " Z") : kant + (enkel ? " Z" : "")}" fill="none" stroke="#000" stroke-width=".3"/>
    <path d="${apninger}" fill="${illu ? "none" : "#e6e6e6"}" stroke="#000" stroke-width=".3"/>
    ${illu ? "" : tekst(-apX, 0, "skjær ut", 3, bak, 'class="hjelpetekst"') + tekst(apX, 0, "skjær ut", 3, bak, 'class="hjelpetekst"')}
    ${enkel ? "" : `<line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${hb}" y2="${-hh}"/>`}
    ${illu ? "" : `<line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}"/>
    <line class="brettelinje" x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}"/>`}
    ${bak ? bakside : forside}
    ${enkel && !illu ? `${tekst(hb + R.klaff / 2, -6, "Nr.", 3.2, false, 'class="ramme-tekst"')}
      <line x1="${hb + 5}" y1="4" x2="${yt - 4}" y2="4" stroke="var(--ramme-tekst)" stroke-width=".25"/>
      ${nr ? tekst(hb + R.klaff / 2, 0.8, nr, 4.5, false, 'class="ramme-tekst merke-tekst"') : ""}
      ${navn ? tekst(-apX, hh - 3.5, navn, 3, false, 'class="ramme-tekst merke-tekst"') + tekst(apX, hh - 3.5, navn, 3, false, 'class="ramme-tekst merke-tekst"') : ""}` : ""}`;
}

const ARM_STI = "M0,-8 H12 L110,-5 C138,-5 150,8 152,24 L142,27 C140,12 130,5 110,5 L12,8 H0 Z";

// Arm som på 3D-briller: 16 mm høy ved hengslet, smalner til 10 mm, ørebøy ca. 10 mm bred.
// Slagordet står på begge lag, så det synes på utsiden av begge armene.
// speil: armen speiles sideveis, så trykket havner på utsiden av begge armene
// når rammen bare har ett lag. Teksten speiles tilbake så den kan leses.
// tabber: omrisset får tabber som i laserfila (bare den enkle rammen).
function arm(x, y, bak, speil = false, tabber = false) {
  // Tekst skal roteres 180° på baksiden. Speiling og baksiden opphever hverandre.
  const flipp = bak !== speil;
  return `<g transform="translate(${x} ${y})${speil ? " translate(152 0) scale(-1 1)" : ""}">
    <path class="ramme-fyll" d="${ARM_STI}"${tabber ? ' style="stroke: none"' : ""}/>
    ${tabber ? `<path d="${medTabber(ARM_STI)}" fill="none" stroke="#000" stroke-width=".3"/>` : ""}
    <line class="brettelinje" x1="12" y1="-8" x2="12" y2="8"/>
    ${tekst(6, 0, "lim", 2.6, flipp, 'class="ramme-tekst"')}
    ${tekst(62, 0, "A11y Intuition Lab · Play. Reflect. Design for everyone.", 3.1, flipp, 'class="ramme-tekst merke-tekst"')}
  </g>`;
}

// Ett A4-ark: forsiden på nederste halvdel, baksiden speilet om bretten på midten
function rammeark() {
  const B = 210, H = 297, F = H / 2, hh = RAMME.hoyde / 2;
  const halvdel = (bak) => `
    <g transform="translate(${B / 2} ${F + hh})">${ramme(bak ? "bakside" : "forside")}</g>
    ${arm(B / 2 - 76, F + RAMME.hoyde + 12, bak)}
    ${arm(B / 2 - 76, F + RAMME.hoyde + 50, bak, true)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${B}mm" height="${H}mm" viewBox="0 0 ${B} ${H}" aria-hidden="true">
    <g transform="translate(0 ${H}) scale(1 -1)">${halvdel(true)}</g>
    ${halvdel(false)}
    <line class="brettelinje" x1="0" y1="${F}" x2="8" y2="${F}"/>
    <line class="brettelinje" x1="${B - 8}" y1="${F}" x2="${B}" y2="${F}"/>
    ${arkhode("Dobbel brilleramme", "Skriv ut på 160–250 g papir")}
    <text x="12" y="${H - 15}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">Brett på midten med trykket ut og klipp gjennom begge lag. Lim og linser: se side 1.</text>
    <text x="12" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">Side 4 av 4 · Dobbel ramme</text>
    <g transform="translate(${B - 128} ${H - 11})">${kalibreringSVG()}</g>
    <text x="${B - 25}" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">= 100 mm</text>
  </svg>`;
}

// Sidehode i SVG, likt sidehodet på de andre sidene
function arkhode(tittel, medium, y = 14) {
  return `<text x="12" y="${y}" font-size="4.6" font-family="Poppins, sans-serif" font-weight="600" fill="#103c52">${tittel}</text>
    <text x="198" y="${y}" font-size="3.6" font-family="Nunito Sans, sans-serif" font-weight="700" fill="#1c516b" text-anchor="end">${medium}</text>
    <line x1="12" y1="${y + 2.5}" x2="198" y2="${y + 2.5}" stroke="#ccc" stroke-width=".3"/>`;
}

// Monteringstegning for dobbel ramme: hele innsiden limes, linsene ligger mellom lagene
function monteringstegning() {
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  const lim = nyId("lim");
  const omriss = `M${-hb},${-hh} H${hb} L${yt},${-hh + s} V${hh - s} L${hb},${hh} H9 ` +
                 `C8,${hh - 5} 4,${hh - 12} 0,${hh - 12} C-4,${hh - 12} -8,${hh - 5} -9,${hh} ` +
                 `H${-hb} L${-yt},${hh - s} V${-hh + s} Z`;
  const apninger = rrekt(-apX, 0, APNING.b, APNING.h, APNING.r) + " " + rrekt(apX, 0, APNING.b, APNING.h, APNING.r);
  const linse = (cx) => `<path d="${rrekt(cx, 0, LINSE.b, LINSE.h, LINSE.r)}" fill="none" stroke="#1c516b" stroke-width=".6" stroke-dasharray="1.6 1"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="${80 * .75}mm" viewBox="-100 -36 200 80" aria-hidden="true">
    <defs><pattern id="${lim}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="2.4" height="2.4" fill="#fbecc6"/><line x1="0" y1="0" x2="0" y2="2.4" stroke="#c8962a" stroke-width=".9"/></pattern></defs>
    <path d="${omriss} ${apninger}" fill="url(#${lim})" fill-rule="evenodd" stroke="#000" stroke-width=".3"/>
    ${linse(-apX)}${linse(apX)}
    <text x="0" y="-29" font-size="4" text-anchor="middle" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">bretten er overkanten</text>
    <path d="M0,-27.5 V-25" stroke="#1a1a1a" stroke-width=".5"/>
    <rect x="-96" y="33" width="6" height="4" fill="url(#${lim})" stroke="#c8962a" stroke-width=".3"/>
    <text x="-88" y="36.3" font-size="3.6" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">lim her</text>
    <line x1="52" y1="35" x2="60" y2="35" stroke="#1c516b" stroke-width=".6" stroke-dasharray="1.6 1"/>
    <text x="62" y="36.3" font-size="3.6" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">linsens plass</text>
  </svg>`;
}

// Enkel synstavle for 3 meter. Bokstavhøyde = 5 bueminutter ved synsskarphet 1,0.
// Høyden h (mm) = 3000 mm * tan(5') / desimal. Cap height i Arial er ca. 0,716 av fontstørrelsen.
function synstavle() {
  const rader = [[0.3, "HVZDS"], [0.5, "NCKRO"], [0.7, "ZSHVD"], [1.0, "KONRC"]];
  const bredde = 170;
  let y = 16, s = "";
  for (const [desimal, bokstaver] of rader) {
    const h = 3000 * Math.tan((5 / 60) * Math.PI / 180) / desimal;
    y += h;
    const avstand = h * 1.6;
    const start = bredde / 2 - (bokstaver.length - 1) * avstand / 2;
    [...bokstaver].forEach((b, i) => {
      s += `<text x="${(start + i * avstand).toFixed(2)}" y="${y.toFixed(2)}" font-size="${(h / 0.716).toFixed(2)}" text-anchor="middle" font-family="Arial, 'Liberation Sans', Helvetica, sans-serif">${b}</text>`;
    });
    s += `<text x="4" y="${y.toFixed(2)}" font-size="3" fill="#555" font-family="Nunito Sans, sans-serif">${desimal.toFixed(1).replace(".", ",")}</text>`;
    y += Math.max(3, h * 0.45);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${bredde}mm" height="${y + 2}mm" viewBox="0 0 ${bredde} ${y + 2}" aria-hidden="true">
    <rect x=".2" y=".2" width="${bredde - .4}" height="${y + 1.6}" fill="none" stroke="#bbb" stroke-width=".3" rx="2"/>
    <text x="4" y="6.5" font-size="4" font-weight="600" font-family="Poppins, sans-serif" fill="#103c52">Synstavle for 3 meter (omtrentlig)</text>
    <text x="4" y="11.5" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">Heng opp i øyehøyde og still deg 3 m unna. Den minste raden du leser gir omtrent synsskarpheten (1,0 er normalt).</text>
    ${s}
  </svg>`;
}

// To enkle rammer per A4-ark, hver med to armer
// nr: linsenumrene som står i «Nr.»-feltet, tom streng gir et tomt felt.
// side: bunntekst, f.eks. "Side 10 av 14".
function rammearkEnkel(nr = ["", ""], side = "") {
  const B = 210, H = 297, hh = RAMME.hoyde / 2;
  const sett = (y0, n) => `
    <g transform="translate(${B / 2} ${y0 + hh})">${ramme("enkel", n)}</g>
    ${arm(B / 2 - 76, y0 + RAMME.hoyde + 12, false, false, true)}
    ${arm(B / 2 - 76, y0 + RAMME.hoyde + 50, false, true, true)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${B}mm" height="${H}mm" viewBox="0 0 ${B} ${H}" aria-hidden="true">
    ${arkhode("Brilleramme", "Skriv ut på 250 g papir", 11)}
    ${sett(17, nr[0])}
    ${sett(148, nr[1])}
    <text x="12" y="${H - 15}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">Stiplet linje: rill og brett bakover. Heltrukken linje: klipp. Den ene armen er speilvendt: én til hver side. Se side 3.</text>
    <text x="12" y="${H - 19.5}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">Små opphold i klippelinjen er tabber, så laserkuttede deler blir sittende i arket. Klipper du for hånd, klipper du rett over dem.</text>
    <text x="12" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">${side ? side + " · " : ""}Ramme</text>
    <g transform="translate(${B - 128} ${H - 11})">${kalibreringSVG()}</g>
    <text x="${B - 25}" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">= 100 mm</text>
  </svg>`;
}

// Forsidebilde: en enkel ramme med to ulike linser i åpningene
function forsidebilde() {
  const apX = RAMME.bro / 2 + APNING.b / 2;
  const glass = (cx, monster, oye) => {
    const id = nyId("fs");
    return `<defs><clipPath id="${id}"><path d="${rrekt(0, 0, APNING.b, APNING.h, APNING.r)}"/></clipPath></defs>
      <g transform="translate(${cx} 0)"><path d="${rrekt(0, 0, APNING.b, APNING.h, APNING.r)}" fill="#fdfdfb"/>
      <g clip-path="url(#${id})">${monstre[monster](oye, oye === "h" ? 1 : -1)}</g></g>`;
  };
  const b = RAMME.bredde + 2 * RAMME.klaff + 4, h = RAMME.hoyde + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b * .88}mm" height="${h * .88}mm" viewBox="${-b / 2} ${-h / 2} ${b} ${h}" aria-hidden="true">
    ${glass(-apX, "glaukom", "h")}${glass(apX, "glaukom", "v")}
    <g style="--ramme:#f0c96b; --ramme-tekst:#103c52">${ramme("illustrasjon")}</g>
  </svg>
  <p>Her med linse 3, glaukom.</p>`;
}

function kalibreringSVG() {
  let streker = `<line x1="0" y1="3" x2="100" y2="3" stroke="#000" stroke-width=".4"/>`;
  for (let i = 0; i <= 10; i++) {
    streker += `<line x1="${i * 10}" y1="${i % 5 === 0 ? 0 : 1}" x2="${i * 10}" y2="3" stroke="#000" stroke-width=".25"/>`;
  }
  return streker;
}

function kalibrering() {
  let streker = "";
  for (let i = 0; i <= 10; i++) {
    streker += `<line x1="${i * 10}" y1="${i % 5 === 0 ? 0 : 1}" x2="${i * 10}" y2="3" stroke="#000" stroke-width=".25"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="3mm" viewBox="0 0 100 3" aria-hidden="true">
    <line x1="0" y1="3" x2="100" y2="3" stroke="#000" stroke-width=".4"/>${streker}</svg><span>= 100 mm</span>`;
}

// Linsefront: hele forsiden i ett stykke film, med begge glass og sideklaffene.
// Samme omriss som den enkle rammen. Mønsteret tegnes i linsens areal (3 mm større
// enn åpningen), og åpningen vises med en tynn stiplet linje.
function linsefront(linse) {
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  // Fronten med sideklaffer. Den stiplede linjen er der klaffene klippes bort
  // når fronten skal i en ramme, eller brettes når den brukes uten ramme.
  const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} H9 ` +
               `C8,${hh - 5} 4,${hh - 12} 0,${hh - 12} C-4,${hh - 12} -8,${hh - 5} -9,${hh} ` +
               `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh} Z`;
  const klaffTekst = (x) => ["Med ramme:", "klipp bort", "", "Uten ramme:", "brett"]
    .map((t, i) => `<text x="${x}" y="${-7 + i * 3.4}" font-size="2.1" text-anchor="middle" fill="#888" font-family="sans-serif">${t}</text>`).join("");
  // Brukerens høyre øye står til venstre på arket (sett forfra)
  const apning = rrekt(0, 0, APNING.b, APNING.h, APNING.r);
  const glass = (cx, oye) => {
    const klipp = nyId("front");
    const nese = oye === "h" ? 1 : -1;
    if (linse.medium === "Papir") return papirglass(cx, oye, nese);
    return `<defs><clipPath id="${klipp}"><path d="${rrekt(0, 0, LINSE.b, LINSE.h, LINSE.r)}"/></clipPath></defs>
      <g transform="translate(${cx} 0)">
        <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}</g>
        <path d="${rrekt(0, 0, APNING.b, APNING.h, APNING.r)}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>
      </g>`;
  };
  // Papirfront: papiret er ugjennomsiktig, så det som skal ses gjennom må skjæres ut.
  // Mønsteret tegnes bare i åpningen. Grått felt = skjær ut.
  function papirglass(cx, oye, nese) {
    const klipp = nyId("pfront"), apen = nyId("apen");
    const halv = linse.monster === "halvVenstre" ? -1 : linse.monster === "halvHoyre" ? 1 : 0;
    let innhold = "";
    if (halv) {
      // Den åpne halvdelen ligger motsatt av den svarte (se monstre.halvVenstre/halvHoyre)
      const x0 = halv < 0 ? -30 : 0;
      innhold = `<defs><clipPath id="${apen}"><rect x="${x0}" y="-25" width="30" height="50"/></clipPath></defs>
        <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}
          <rect x="${x0}" y="-25" width="30" height="50" fill="#e6e6e6"/></g>
        <g clip-path="url(#${apen})"><path d="${apning}" fill="none" stroke="#000" stroke-width=".3"/></g>
        <line x1="0" y1="${-APNING.h / 2}" x2="0" y2="${APNING.h / 2}" stroke="#000" stroke-width=".3"/>
        <text x="${x0 + 15}" y="1" font-size="2.6" text-anchor="middle" fill="#888" font-family="sans-serif">skjær ut</text>`;
    } else if (linse.monster === "tunnel") {
      innhold = `<g clip-path="url(#${klipp})">${monstre.tunnel()}</g>
        <path d="${apning}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>`;
    } else {
      innhold = `<path d="${apning}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>
        <text x="0" y="1" font-size="2.4" text-anchor="middle" fill="#888" font-family="sans-serif">ikke skjær ut</text>`;
    }
    return `<defs><clipPath id="${klipp}"><path d="${apning}"/></clipPath></defs>
      <g transform="translate(${cx} 0)">${innhold}</g>`;
  }
  const b = 2 * yt + 1, h = R.hoyde + 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}mm" height="${h}mm" viewBox="${-b / 2} ${-h / 2} ${b} ${h}" aria-hidden="true">
    ${glass(-apX, "h")}${glass(apX, "v")}
    <path d="${kant}" fill="none" stroke="#000" stroke-width=".25"/>
    <line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}"/>
    <line class="brettelinje" x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}"/>
    ${klaffTekst(-hb - R.klaff / 2)}${klaffTekst(hb + R.klaff / 2)}
    <text x="0" y="${-hh + 4.5}" font-size="2.6" font-weight="700" text-anchor="middle" fill="#444" font-family="sans-serif">${linse.nr}</text>
    <text x="${-apX}" y="${-hh + 3.5}" font-size="2" text-anchor="middle" fill="#444" font-family="sans-serif">H · ${linse.kort}</text>
    <text x="${apX}" y="${-hh + 3.5}" font-size="2" text-anchor="middle" fill="#444" font-family="sans-serif">V · ${linse.kort}</text>
  </svg>`;
}

// Bygg sidene
document.querySelectorAll("[data-linseark]").forEach((el) => {
  el.innerHTML = linseark(el.dataset.linseark.split(","));
});
document.querySelectorAll("[data-frontark]").forEach((el) => {
  el.innerHTML = el.dataset.frontark.split(",").map(finnLinse).map(linsefront).join("");
});
document.querySelectorAll("[data-rammeark]").forEach((el) => { el.innerHTML = rammeark(); });
document.querySelectorAll("[data-rammeark-enkel]").forEach((el) => {
  el.innerHTML = rammearkEnkel((el.dataset.rammearkEnkel || ",").split(","), el.dataset.side || "");
});
document.querySelectorAll("[data-forsidebilde]").forEach((el) => { el.innerHTML = forsidebilde(); });
document.querySelectorAll("[data-monteringstegning]").forEach((el) => { el.innerHTML = monteringstegning(); });
document.querySelectorAll("[data-synstavle]").forEach((el) => { el.innerHTML = synstavle(); });
document.querySelectorAll("[data-kalibrering]").forEach((el) => { el.innerHTML = kalibrering(); });
const oversikt = document.getElementById("linseoversikt");
if (oversikt) oversikt.innerHTML = linser.map((l) =>
  `<tr><td>${l.nr}</td><td>${l.navn}</td><td>${l.hva}</td><td>${l.medium}</td><td>${l.gjor}</td></tr>`).join("");

const farger = {
  hvit: ["#ffffff", "#103c52"],
  lab: ["#103c52", "#fdfdfb"],
  svart: ["#1a1a1a", "#ffffff"],
};
document.getElementById("rammefarge")?.addEventListener("change", (e) => {
  const [fyll, tekst] = farger[e.target.value];
  document.documentElement.style.setProperty("--ramme", fyll);
  document.documentElement.style.setProperty("--ramme-tekst", tekst);
});
