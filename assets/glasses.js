// A11y Simulation Glasses: geometry, SVG drawing and page builder.
// This file holds no human-language text. All text comes from lang/<code>.js.
//
// All measurements are in millimetres. The SVGs use a viewBox in mm and
// width/height in mm, so printing at 100 % gives the right size.
//
// laser/make-laser-file.mjs reads LINSE, OVERLAPP, APNING, RAMME, rrekt,
// TAB … medTabber, ARM_STI and the lab-logo symbol straight from this file
// with regular expressions. Keep them as top-level declarations.

const LINSE = { b: 54, h: 40, r: 12 };   // the lens that is cut out (width, height, corner radius)
const OVERLAPP = 3;                       // how much larger the lens is than the opening, per side
const APNING = { b: LINSE.b - 2 * OVERLAPP, h: LINSE.h - 2 * OVERLAPP, r: LINSE.r - OVERLAPP };
const RAMME = { bredde: 140, hoyde: 48, bro: 20, klaff: 25, klaffSmalning: 6 };
// APNING: the glass opening in the frame. RAMME: frame width, height, bridge, side flap
// and how much the side flap narrows.

let idTeller = 0;
const nyId = (prefiks) => `${prefiks}-${++idTeller}`;

// Rounded rectangle centred on (cx, cy)
function rrekt(cx, cy, b, h, r) {
  const x0 = cx - b / 2, x1 = cx + b / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  return `M${x0 + r},${y0} H${x1 - r} A${r},${r} 0 0 1 ${x1},${y0 + r} V${y1 - r} ` +
         `A${r},${r} 0 0 1 ${x1 - r},${y1} H${x0 + r} A${r},${r} 0 0 1 ${x0},${y1 - r} ` +
         `V${y0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} Z`;
}

// The nose curve at the bottom of the frame: from x = 9 up to 12 mm above the
// bottom edge at x = 0 and down to x = -9. yb: y of the bottom edge.
// Starts with H9 from the current point and ends with a space.
const neseKurve = (yb) => `H9 C8,${yb - 5} 4,${yb - 12} 0,${yb - 12} C-4,${yb - 12} -8,${yb - 5} -9,${yb} `;

// Tabs: short uncut bits so the parts stay in the sheet when the single frame
// is laser cut (see laser/make-laser-file.mjs). They also show on the printout.
const TAB = 0.8;        // width of each tab in mm. Adjust for the material.
const TAB_MIN = 20;     // straight lines shorter than this get no tab
const TAB_TO = 60;      // lines longer than this get two tabs

// Reads a path with absolute commands (M H V L C A Z) and puts tabs in the
// middle of the long straight lines. Curves are cut as before.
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
      default: throw new Error(`Unknown command ${cmd} in path`);
    }
  }
  return ut.trim();
}

// Outline of the arm, 152 mm long, from y -8 to 27
const ARM_STI = "M0,-8 H12 L110,-5 C138,-5 150,8 152,24 L142,27 C140,12 130,5 110,5 L12,8 H0 Z";

// A11y Intuition Lab logo. Injected into the page, and engraved by the laser script.
const LOGO_SYMBOL = `<symbol id="lab-logo" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#103c52"/><g transform="translate(11.7982,4) scale(0.0161453)"><path d="M0,0 L31,0 L41,1 L51,3 L68,7 L87,13 L95,16 L104,20 L123,30 L138,40 L148,48 L158,57 L164,62 L171,70 L180,81 L190,95 L200,113 L209,134 L215,155 L217,164 L219,178 L219,219 L215,245 L211,261 L202,283 L194,299 L184,314 L177,323 L166,336 L150,352 L147,355 L162,364 L176,374 L186,382 L200,393 L215,407 L228,419 L235,427 L242,434 L251,445 L260,455 L272,471 L286,490 L301,513 L313,533 L326,556 L336,577 L344,592 L358,624 L373,663 L387,705 L398,745 L404,770 L410,800 L415,833 L418,860 L419,874 L419,917 L416,936 L410,951 L402,963 L392,973 L381,980 L370,985 L357,989 L343,991 L273,991 L255,988 L242,983 L227,974 L215,963 L207,955 L196,940 L187,926 L178,914 L166,900 L153,887 L139,876 L122,864 L100,852 L80,844 L68,840 L52,836 L30,833 L-7,833 L-31,837 L-61,846 L-90,860 L-108,872 L-121,882 L-133,893 L-146,906 L-155,917 L-167,934 L-174,945 L-183,956 L-190,964 L-201,973 L-211,980 L-225,986 L-235,989 L-248,991 L-319,991 L-336,988 L-351,983 L-361,977 L-371,969 L-379,960 L-387,946 L-391,934 L-393,924 L-394,912 L-394,875 L-390,831 L-386,803 L-380,772 L-372,737 L-366,716 L-358,690 L-346,655 L-331,618 L-316,585 L-305,563 L-292,540 L-279,518 L-263,494 L-253,480 L-241,464 L-230,451 L-222,441 L-208,426 L-182,400 L-174,393 L-157,379 L-139,366 L-122,355 L-121,353 L-125,351 L-137,340 L-144,332 L-152,323 L-164,306 L-175,286 L-183,266 L-189,245 L-192,231 L-193,223 L-193,177 L-188,150 L-179,123 L-169,103 L-160,89 L-148,73 L-141,66 L-134,58 L-123,48 L-107,36 L-92,27 L-75,18 L-61,13 L-53,10 L-36,5 L-20,2 Z " fill="#f0c96b"/></g></symbol>`;

// Brand texts stay in English in every language.
const BRAND = {
  name: "A11y Intuition Lab",
  tagline: "Play. Reflect. Design for everyone.",
  url: "a11yintuition.org/simulation-glasses",
};

// ---------------------------------------------------------------------------
// Languages

const LANGUAGES = {};          // code -> language object, filled by lang/<code>.js
let LANGUAGE_LIST = [];        // [{ code, name }], from lang/languages.js
const FALLBACK_LANGUAGES = ["en", "nb"];
let T = null;                  // the language in use while drawing

// Replaces {key} with vars[key]. Unknown keys are left as they are.
const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

// ---------------------------------------------------------------------------
// Lenses: structure only. The texts (short, name, what, todo) come from the language.
// medium: "film" (transparency film) or "paper".

// Patterns are drawn in lens coordinates: x -27..27, y -20..20, seen from the front.
// oye: "h" = the user's right eye (left on the sheet), "v" = the user's left eye.
// nese: +1 if the nose is to the right on the sheet, -1 if to the left.

// Deterministic randomness, so the template is the same every time
function prng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

  // The cross marks where to pierce the paper; on film the hole is just clear (kryss = false)
  tunnel: (oye, nese, kryss = true) => `<rect x="-30" y="-25" width="60" height="50" fill="#000"/>
      <circle cx="0" cy="0" r="2.5" fill="#fff"${kryss ? ' stroke="#000" stroke-width=".15"' : ""}/>
      ${kryss ? '<path d="M-1.2,0 H1.2 M0,-1.2 V1.2" stroke="#999" stroke-width=".15"/>' : ""}`,

  // Seen from the front, the user's left side is to the right on the sheet.
  halvVenstre: () => `<rect x="0" y="-25" width="30" height="50" fill="#000"/>`,
  halvHoyre: () => `<rect x="-30" y="-25" width="30" height="50" fill="#000"/>`,
};

const linser = [
  { nr: 1, monster: "katarakt", medium: "film" },
  { nr: 2, monster: "makula", medium: "film" },
  { nr: 3, monster: "glaukom", medium: "film" },
  { nr: 4, monster: "retinopati", medium: "film" },
  { nr: 5, monster: "netthinne", medium: "film" },
  { nr: 6, monster: "tunnel", medium: "paper" },
  { nr: 7, monster: "halvVenstre", medium: "paper" },
  { nr: 8, monster: "halvHoyre", medium: "paper" },
  { nr: 9, monster: "tom", medium: "paper" },
];

// Extra squares on the sheet that are not in the lens table
const ekstra = {
  "r": { nr: "R", monster: "tom", medium: "film" },
};

// Lens structure merged with its texts in the current language
const medTekst = (l) => l && { ...l, short: "", name: "", what: "", todo: "", ...(T.lenses[l.nr] || {}) };
const finnLinse = (id) => medTekst(ekstra[String(id).toLowerCase()] ?? linser.find((l) => String(l.nr) === String(id)));

function linseSVG(linse, oye) {
  const nese = oye === "h" ? 1 : -1;
  const klipp = nyId("klipp");
  const omriss = rrekt(0, 0, LINSE.b, LINSE.h, LINSE.r);
  const id = `${linse.nr}${oye === "h" ? T.svg.eyeRight : T.svg.eyeLeft}`;
  // Opaque paper lenses: the labels go on the black part, which is what remains
  const dekkende = linse.medium === "paper" && linse.monster !== "tom";
  let merker;
  if (dekkende) {
    const cx = linse.monster === "halvVenstre" ? 13.5 : linse.monster === "halvHoyre" ? -13.5 : 0;
    merker = `<g fill="#fff" font-family="sans-serif" text-anchor="middle">
      <text x="${cx}" y="-10" font-size="3.4" font-weight="700">${id}</text>
      <text x="${cx}" y="9.5" font-size="2.4">${linse.short}</text>
      <text x="${cx}" y="14" font-size="2.4">${nese > 0 ? T.svg.noseRight : T.svg.noseLeft}</text></g>`;
  } else {
    // Film lenses: the labels go in the edge that is hidden behind the frame.
    // White text becomes transparent on the film and reads well in dark areas.
    const mork = linse.monster === "glaukom";
    const fargeTopp = mork || (linse.monster === "netthinne" && oye === "h") ? "#fff" : "#444";
    const fargeBunn = mork ? "#fff" : "#444";
    const farge = mork ? "#fff" : "#444";
    const pilX = nese * (LINSE.b / 2 - 1.5);
    merker = `<path d="M${pilX},0 l${-nese * 1.6},-1.1 v2.2 Z" fill="${farge}"/>
      <text x="0" y="${-LINSE.h / 2 + 2.4}" font-size="2.2" font-weight="700" text-anchor="middle" fill="${fargeTopp}" font-family="sans-serif">${id}</text>
      <text x="0" y="${LINSE.h / 2 - 0.8}" font-size="2" text-anchor="middle" fill="${fargeBunn}" font-family="sans-serif">${linse.short}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LINSE.b + 1}mm" height="${LINSE.h + 1}mm"
      viewBox="${-LINSE.b / 2 - .5} ${-LINSE.h / 2 - .5} ${LINSE.b + 1} ${LINSE.h + 1}" aria-hidden="true">
    <defs><clipPath id="${klipp}"><path d="${omriss}"/></clipPath></defs>
    <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}${merker}</g>
    <path d="${omriss}" fill="none" stroke="#000" stroke-width=".25"/>
  </svg>`;
}

// One pair = right eye above left eye. The grid fills column by column.
function linseark(ider) {
  return ider.map(finnLinse).map((l) => linseSVG(l, "h") + linseSVG(l, "v")).join("");
}

// Text that can be mirrored. The back is mirrored about the fold, so text there
// gets scale(-1 1) and is thereby rotated 180° on the sheet. It then reads the
// right way when the glasses are turned over and the back is seen.
function tekst(x, y, innhold, str, bak, ekstra = "") {
  const t = bak ? `translate(${x} ${y}) scale(-1 1)` : `translate(${x} ${y})`;
  return `<text transform="${t}" font-size="${str}" text-anchor="middle" dominant-baseline="central" ${ekstra}>${innhold}</text>`;
}

// The frame seen from the front, centred on (0,0). The top edge (y = -hh) is the fold.
// modus: "forside" and "bakside" for the double frame, "enkel" for one layer,
// "illustrasjon" for the cover picture.
function ramme(modus, nr = "") {
  // The vision condition is printed under the glass openings when the frame has a lens number
  const navn = nr ? finnLinse(nr)?.short ?? "" : "";
  const bak = modus === "bakside", illu = modus === "illustrasjon", enkel = modus === "enkel" || illu;
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  // Double frame: the top edge between -hb and hb is the fold and is drawn dashed.
  // Single frame: the top edge is an ordinary cutting edge.
  const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} ${neseKurve(hh)}` +
               `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh}`;
  const apninger = rrekt(-apX, 0, APNING.b, APNING.h, APNING.r) + " " + rrekt(apX, 0, APNING.b, APNING.h, APNING.r);
  const forside = `
    <use href="#lab-logo" x="-4.5" y="${-hh + 2}" width="9" height="9"/>
    ${tekst(-apX, -hh + 3.5, BRAND.name, 2.6, false, 'class="ramme-tekst merke-tekst"')}
    ${tekst(apX, -hh + 3.5, BRAND.tagline, 2.2, false, 'class="ramme-tekst merke-tekst"')}`;
  const bakside = `
    ${tekst(hb + R.klaff / 2, -6, T.svg.number, 3.2, true, 'class="ramme-tekst"')}
    <line x1="${hb + 5}" y1="4" x2="${yt - 4}" y2="4" stroke="var(--ramme-tekst)" stroke-width=".25"/>
    ${tekst(-hb - R.klaff / 2, -2, T.svg.glueArm[0], 2.4, true, 'class="ramme-tekst"')}
    ${tekst(-hb - R.klaff / 2, 1.5, T.svg.glueArm[1], 2.4, true, 'class="ramme-tekst"')}
    ${tekst(hb + R.klaff / 2, 12, T.svg.glueArmHere, 2, true, 'class="ramme-tekst"')}`;
  return `
    <path class="ramme-fyll" d="${kant} Z ${apninger}" style="stroke: none"/>
    <path d="${enkel && !illu ? medTabber(kant + " Z") : kant + (enkel ? " Z" : "")}" fill="none" stroke="#000" stroke-width=".3"/>
    <path d="${apninger}" fill="${illu ? "none" : "#e6e6e6"}" stroke="#000" stroke-width=".3"/>
    ${illu ? "" : tekst(-apX, 0, T.svg.cutOut, 3, bak, 'class="hjelpetekst"') + tekst(apX, 0, T.svg.cutOut, 3, bak, 'class="hjelpetekst"')}
    ${enkel ? "" : `<line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${hb}" y2="${-hh}"/>`}
    ${illu ? "" : `<line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}"/>
    <line class="brettelinje" x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}"/>`}
    ${bak ? bakside : forside}
    ${enkel && !illu ? `${tekst(hb + R.klaff / 2, -6, T.svg.number, 3.2, false, 'class="ramme-tekst"')}
      <line x1="${hb + 5}" y1="4" x2="${yt - 4}" y2="4" stroke="var(--ramme-tekst)" stroke-width=".25"/>
      ${nr ? tekst(hb + R.klaff / 2, 0.8, nr, 4.5, false, 'class="ramme-tekst merke-tekst"') : ""}
      ${navn ? tekst(-apX, hh - 3.5, navn, 3, false, 'class="ramme-tekst merke-tekst"') + tekst(apX, hh - 3.5, navn, 3, false, 'class="ramme-tekst merke-tekst"') : ""}` : ""}`;
}

// Arm like on 3D glasses: 16 mm high at the hinge, narrowing to 10 mm, ear bend about 10 mm wide.
// The slogan is on both layers, so it shows on the outside of both arms.
// speil: the arm is mirrored sideways, so the print ends up on the outside of both
// arms when the frame has only one layer. The text is mirrored back so it reads.
// tabber: the outline gets tabs as in the laser file (single frame only).
function arm(x, y, bak, speil = false, tabber = false) {
  // Text is rotated 180° on the back. Mirroring and the back cancel each other out.
  const flipp = bak !== speil;
  return `<g transform="translate(${x} ${y})${speil ? " translate(152 0) scale(-1 1)" : ""}">
    <path class="ramme-fyll" d="${ARM_STI}"${tabber ? ' style="stroke: none"' : ""}/>
    ${tabber ? `<path d="${medTabber(ARM_STI)}" fill="none" stroke="#000" stroke-width=".3"/>` : ""}
    <line class="brettelinje" x1="12" y1="-8" x2="12" y2="8"/>
    ${tekst(6, 0, T.svg.glueTab, 2.6, flipp, 'class="ramme-tekst"')}
    ${tekst(62, 0, `${BRAND.name} · ${BRAND.tagline}`, 3.1, flipp, 'class="ramme-tekst merke-tekst"')}
  </g>`;
}

// Footer text and scale bar at the bottom of a full-page SVG sheet
function arkfot(fot) {
  const H = 297, B = 210;
  return `<text x="12" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">${fot}</text>
    <g transform="translate(${B - 128} ${H - 11})">${kalibreringSVG()}</g>
    <text x="${B - 25}" y="${H - 8}" font-size="2.8" fill="#555" font-family="Nunito Sans, sans-serif">${T.svg.scale}</text>`;
}

// One A4 sheet: the front on the lower half, the back mirrored about the fold in the middle
// tekster: { title, medium, note }, fot: footer text
function rammeark(tekster, fot) {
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
    ${arkhode(tekster.title, tekster.medium)}
    <text x="12" y="${H - 15}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${tekster.note}</text>
    ${arkfot(fot)}
  </svg>`;
}

// Page header in SVG, like the page header on the other pages
function arkhode(tittel, medium, y = 14) {
  return `<text x="12" y="${y}" font-size="4.6" font-family="Poppins, sans-serif" font-weight="600" fill="#103c52">${tittel}</text>
    <text x="198" y="${y}" font-size="3.6" font-family="Nunito Sans, sans-serif" font-weight="700" fill="#1c516b" text-anchor="end">${medium}</text>
    <line x1="12" y1="${y + 2.5}" x2="198" y2="${y + 2.5}" stroke="#ccc" stroke-width=".3"/>`;
}

// Assembly drawing for the double frame: the whole inside is glued, the lenses lie between the layers
function monteringstegning() {
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  const glue = nyId("glue");
  const omriss = `M${-hb},${-hh} H${hb} L${yt},${-hh + s} V${hh - s} L${hb},${hh} ${neseKurve(hh)}` +
                 `H${-hb} L${-yt},${hh - s} V${-hh + s} Z`;
  const apninger = rrekt(-apX, 0, APNING.b, APNING.h, APNING.r) + " " + rrekt(apX, 0, APNING.b, APNING.h, APNING.r);
  const linse = (cx) => `<path d="${rrekt(cx, 0, LINSE.b, LINSE.h, LINSE.r)}" fill="none" stroke="#1c516b" stroke-width=".6" stroke-dasharray="1.6 1"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="${80 * .75}mm" viewBox="-100 -36 200 80" aria-hidden="true">
    <defs><pattern id="${glue}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="2.4" height="2.4" fill="#fbecc6"/><line x1="0" y1="0" x2="0" y2="2.4" stroke="#c8962a" stroke-width=".9"/></pattern></defs>
    <path d="${omriss} ${apninger}" fill="url(#${glue})" fill-rule="evenodd" stroke="#000" stroke-width=".3"/>
    ${linse(-apX)}${linse(apX)}
    <text x="0" y="-29" font-size="4" text-anchor="middle" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${T.svg.assemblyFold}</text>
    <path d="M0,-27.5 V-25" stroke="#1a1a1a" stroke-width=".5"/>
    <rect x="-96" y="33" width="6" height="4" fill="url(#${glue})" stroke="#c8962a" stroke-width=".3"/>
    <text x="-88" y="36.3" font-size="3.6" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${T.svg.assemblyGlue}</text>
    <line x1="52" y1="35" x2="60" y2="35" stroke="#1c516b" stroke-width=".6" stroke-dasharray="1.6 1"/>
    <text x="62" y="36.3" font-size="3.6" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${T.svg.assemblyLens}</text>
  </svg>`;
}

// Simple eye chart for 3 metres. Letter height = 5 minutes of arc at visual acuity 1.0.
// Height h (mm) = 3000 mm * tan(5') / decimal acuity. Cap height in Arial is about 0.716 of the font size.
// The letters are Sloan letters and are the same in every language.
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
    s += `<text x="4" y="${y.toFixed(2)}" font-size="3" fill="#555" font-family="Nunito Sans, sans-serif">${desimal.toFixed(1).replace(".", T.decimalSeparator ?? ".")}</text>`;
    y += Math.max(3, h * 0.45);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${bredde}mm" height="${y + 2}mm" viewBox="0 0 ${bredde} ${y + 2}" aria-hidden="true">
    <rect x=".2" y=".2" width="${bredde - .4}" height="${y + 1.6}" fill="none" stroke="#bbb" stroke-width=".3" rx="2"/>
    <text x="4" y="6.5" font-size="4" font-weight="600" font-family="Poppins, sans-serif" fill="#103c52">${T.svg.eyeChartTitle}</text>
    <text x="4" y="11.5" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${T.svg.eyeChartHelp}</text>
    ${s}
  </svg>`;
}

// Two single frames per A4 sheet, each with two arms
// nr: the lens numbers printed in the "No." field; an empty string gives an empty field.
// fot: footer text, e.g. "Page 10 of 14 · Frame".
function rammearkEnkel(nr = ["", ""], fot = "") {
  const B = 210, H = 297, hh = RAMME.hoyde / 2;
  const t = T.frameSheet;
  const sett = (y0, n) => `
    <g transform="translate(${B / 2} ${y0 + hh})">${ramme("enkel", n)}</g>
    ${arm(B / 2 - 76, y0 + RAMME.hoyde + 12, false, false, true)}
    ${arm(B / 2 - 76, y0 + RAMME.hoyde + 50, false, true, true)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${B}mm" height="${H}mm" viewBox="0 0 ${B} ${H}" aria-hidden="true">
    ${arkhode(t.title, t.medium, 11)}
    ${sett(17, nr[0])}
    ${sett(148, nr[1])}
    <text x="12" y="${H - 15}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${t.notes[1]}</text>
    <text x="12" y="${H - 19.5}" font-size="3" fill="#1a1a1a" font-family="Nunito Sans, sans-serif">${t.notes[0]}</text>
    ${arkfot(fot)}
  </svg>`;
}

// Cover picture: a single frame with lens 3 (glaucoma) in the openings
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
  <p>${T.svg.coverCaption}</p>`;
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
    <line x1="0" y1="3" x2="100" y2="3" stroke="#000" stroke-width=".4"/>${streker}</svg><span>${T.svg.scale}</span>`;
}

// Paper front: paper is opaque, so whatever should be seen through must be cut out.
// The pattern is drawn in the opening only. Grey area = cut out.
// Used by the lens fronts and the paper inserts. cx: centre of the opening.
function papirglass(linse, cx, oye, nese) {
  const apning = rrekt(0, 0, APNING.b, APNING.h, APNING.r);
  const klipp = nyId("pfront"), apen = nyId("apen");
  const halv = linse.monster === "halvVenstre" ? -1 : linse.monster === "halvHoyre" ? 1 : 0;
  let innhold = "";
  if (halv) {
    // The open half is opposite the black one (see monstre.halvVenstre/halvHoyre)
    const x0 = halv < 0 ? -30 : 0;
    innhold = `<defs><clipPath id="${apen}"><rect x="${x0}" y="-25" width="30" height="50"/></clipPath></defs>
      <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}
        <rect x="${x0}" y="-25" width="30" height="50" fill="#e6e6e6"/></g>
      <g clip-path="url(#${apen})"><path d="${apning}" fill="none" stroke="#000" stroke-width=".3"/></g>
      <line x1="0" y1="${-APNING.h / 2}" x2="0" y2="${APNING.h / 2}" stroke="#000" stroke-width=".3"/>
      <text x="${x0 + 15}" y="1" font-size="2.6" text-anchor="middle" fill="#888" font-family="sans-serif">${T.svg.cutOut}</text>`;
  } else if (linse.monster === "tunnel") {
    innhold = `<g clip-path="url(#${klipp})">${monstre.tunnel()}</g>
      <path d="${apning}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>`;
  } else {
    innhold = `<path d="${apning}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>
      <text x="0" y="1" font-size="2.4" text-anchor="middle" fill="#888" font-family="sans-serif">${T.svg.doNotCut}</text>`;
  }
  return `<defs><clipPath id="${klipp}"><path d="${apning}"/></clipPath></defs>
    <g transform="translate(${cx} 0)">${innhold}</g>`;
}

// Lens front: the whole front in one piece, with both glasses and the side flaps.
// Same outline as the single frame. The pattern is drawn in the lens area (3 mm larger
// than the opening), and the opening is shown with a thin dashed line.
function linsefront(linse) {
  const R = RAMME, hb = R.bredde / 2, hh = R.hoyde / 2, yt = hb + R.klaff, s = R.klaffSmalning;
  const apX = R.bro / 2 + APNING.b / 2;
  // The front with side flaps. The dashed line is where the flaps are cut off
  // when the front goes in a frame, or folded when it is used without a frame.
  const kant = `M${hb},${-hh} L${yt},${-hh + s} V${hh - s} L${hb},${hh} ${neseKurve(hh)}` +
               `H${-hb} L${-yt},${hh - s} V${-hh + s} L${-hb},${-hh} Z`;
  const klaffTekst = (x) => T.svg.flap
    .map((t, i) => `<text x="${x}" y="${-7 + i * 3.4}" font-size="2.1" text-anchor="middle" fill="#888" font-family="sans-serif">${t}</text>`).join("");
  // The user's right eye is to the left on the sheet (seen from the front)
  const glass = (cx, oye) => {
    const klipp = nyId("front");
    const nese = oye === "h" ? 1 : -1;
    if (linse.medium === "paper") return papirglass(linse, cx, oye, nese);
    return `<defs><clipPath id="${klipp}"><path d="${rrekt(0, 0, LINSE.b, LINSE.h, LINSE.r)}"/></clipPath></defs>
      <g transform="translate(${cx} 0)">
        <g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese)}</g>
        <path d="${rrekt(0, 0, APNING.b, APNING.h, APNING.r)}" fill="none" stroke="#999" stroke-width=".2" stroke-dasharray="1 1"/>
      </g>`;
  };
  const b = 2 * yt + 1, h = R.hoyde + 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}mm" height="${h}mm" viewBox="${-b / 2} ${-h / 2} ${b} ${h}" aria-hidden="true">
    ${glass(-apX, "h")}${glass(apX, "v")}
    <path d="${kant}" fill="none" stroke="#000" stroke-width=".25"/>
    <line class="brettelinje" x1="${-hb}" y1="${-hh}" x2="${-hb}" y2="${hh}"/>
    <line class="brettelinje" x1="${hb}" y1="${-hh}" x2="${hb}" y2="${hh}"/>
    ${klaffTekst(-hb - R.klaff / 2)}${klaffTekst(hb + R.klaff / 2)}
    <text x="0" y="${-hh + 4.5}" font-size="2.6" font-weight="700" text-anchor="middle" fill="#444" font-family="sans-serif">${linse.nr}</text>
    <text x="${-apX}" y="${-hh + 3.5}" font-size="2" text-anchor="middle" fill="#444" font-family="sans-serif">${T.svg.eyeRight} · ${linse.short}</text>
    <text x="${apX}" y="${-hh + 3.5}" font-size="2" text-anchor="middle" fill="#444" font-family="sans-serif">${T.svg.eyeLeft} · ${linse.short}</text>
  </svg>`;
}

// Insert for a 3D-printed frame: one piece of film or paper per lens that covers
// both openings and the bridge, and slides into a slot on the back of the frame
// front, tab up. Derived from the frame: the openings plus a margin all round.
const INNLEGG_MARG = 3;   // margin around the openings, in mm
const INNLEGG_SIDE = 4.5; // larger margin at the outer sides, so the edges sit well under the lip of the slot
const INNLEGG_NESE = 0.5; // smaller margin on the nose side, leaving room for the nose
const INNLEGG = {
  b: RAMME.bro + 2 * APNING.b + 2 * INNLEGG_SIDE,   // 125
  h: APNING.h + 2 * INNLEGG_MARG,                    // 40
  flikB: 20, flikH: 16,                              // grip tab on the top edge, centred; reaches well above the shield
  broH: 10,      // the two lens areas are joined only by a strip this high along the top,
                 // leaving the nose area free for the frame
  fas: 10,       // straight cut across each outer corner (mm along each edge)
  fasNese: 8,    // straight cut across the lower corners beside the nose
};
// Only straight edges, so the insert is easy to cut out with a ruler and a knife.
// The cuts stay clear of the lens openings (keep in step with make_frame_v2.py).

// Outline of the insert: two lens areas joined by a narrow strip along the top
// (with the grip tab), so the frame has room around the nose. Centred on (0, 0).
function innleggKant() {
  const { b, h, flikB, flikH, broH, fas, fasNese } = INNLEGG;
  const hb = b / 2, hh = h / 2, fb = flikB / 2, ft = -hh - flikH;
  const ix = RAMME.bro / 2 - INNLEGG_NESE;   // inner edge of each lens area (9.5 mm)
  const yb = -hh + broH;                     // underside of the strip
  return `M${-hb + fas},${-hh} H${-fb} V${ft} H${fb} V${-hh} H${hb - fas} L${hb},${-hh + fas} ` +
         `V${hh - fas} L${hb - fas},${hh} H${ix + fasNese} L${ix},${hh - fasNese} V${yb} ` +
         `H${-ix} V${hh - fasNese} L${-ix - fasNese},${hh} H${-hb + fas} L${-hb},${hh - fas} V${-hh + fas} Z`;
}

// One insert, seen from the front (the user's right eye on the left), drawn
// rotated 90° so it stands upright on the sheet with the tab to the left.
// medium: "film" draws the pattern over the whole lens area as on the film fronts,
// "paper" uses the paper front treatment (see papirglass).
function innleggSVG(linse, medium) {
  const { b, h, flikB, flikH } = INNLEGG;
  const hh = h / 2;
  const apX = RAMME.bro / 2 + APNING.b / 2;
  // The lens area of the insert on the side of cx (insert coordinates)
  const flate = (cx) => {
    const ix = RAMME.bro / 2 - INNLEGG_NESE, hb = b / 2;
    const [x0, x1] = cx > 0 ? [ix, hb] : [-hb, -ix];
    return { mx: (x0 + x1) / 2, w: x1 - x0 };
  };
  const glass = (cx, oye) => {
    const nese = oye === "h" ? 1 : -1;
    const { mx, w } = flate(cx);
    const klipp = nyId("innlegg");
    if (medium === "paper") {
      return `<defs><clipPath id="${klipp}"><path d="${rrekt(mx, 0, w, h, INNLEGG.fas / 2)}"/></clipPath></defs>
        <g clip-path="url(#${klipp})">${papirglass(linse, cx, oye, nese)}</g>`;
    }
    // clip to this lens area of the insert outline (the outline, cut at the edge of the strip)
    const halv = nyId("halv");
    return `<defs><clipPath id="${klipp}"><path transform="translate(${-cx} 0)" d="${innleggKant()}"/></clipPath>
        <clipPath id="${halv}"><rect x="${mx - cx - w / 2}" y="${-hh}" width="${w}" height="${h}"/></clipPath></defs>
      <g transform="translate(${cx} 0)">
        <g clip-path="url(#${halv})"><g clip-path="url(#${klipp})">${monstre[linse.monster](oye, nese, false)}</g></g>
      </g>`;
  };
  // Eye letters in the margin above each opening, with a light halo so they read on dark patterns
  const oyeY = -APNING.h / 2 - 0.8;
  const oyeTekst = (x, t) => `<text x="${x}" y="${oyeY}" font-size="2" font-weight="700" text-anchor="middle" fill="#444" stroke="#fff" stroke-width=".5" paint-order="stroke" font-family="sans-serif">${t}</text>`;
  // Tab text: number and short name. Squeezed only if it would not fit.
  const flikTekst = `${linse.nr} ${linse.short}`.trim();
  const plass = flikB - 2, fs = 1.8;
  const klem = flikTekst.length * fs * 0.52 > plass ? ` textLength="${plass}" lengthAdjust="spacingAndGlyphs"` : "";
  const vb = [-hh - flikH - .5, -b / 2 - .5, h + flikH + 1, b + 1];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vb[2]}mm" height="${vb[3]}mm" viewBox="${vb.join(" ")}" aria-hidden="true">
    <g transform="rotate(-90)">
      ${glass(-apX, "h")}${glass(apX, "v")}
      ${oyeTekst(-apX, T.svg.eyeRight)}${oyeTekst(apX, T.svg.eyeLeft)}
      <text x="0" y="${-hh - flikH / 2 + fs * 0.35}" font-size="${fs}" text-anchor="middle" fill="#444" font-family="sans-serif"${klem}><tspan font-weight="700">${linse.nr}</tspan> ${linse.short}</text>
      <path class="innlegg-kant" d="${innleggKant()}" fill="none" stroke="#000" stroke-width=".25"/>
    </g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Booklets. The builder owns the page order: it numbers the pages, writes the
// footers and fills in page placeholders such as {p:lenses} in the text.

const BOOKLETS = {
  main: [
    { id: "cover", kind: "cover" },
    { id: "start", kind: "prose" },
    { id: "build", kind: "prose" },
    { id: "test", kind: "prose" },
    { id: "lenses", kind: "prose" },
    { id: "teachers", kind: "prose" },
    { id: "tasks", kind: "prose" },
    { id: "fronts-film", kind: "fronts", lenses: [1, 2, 3, 4, 5] },
    { id: "fronts-paper", kind: "fronts", lenses: [6, 7, 8, 9] },
    { id: "frame-1", group: "frames", kind: "frame", lenses: [1, 2] },
    { id: "frame-2", group: "frames", kind: "frame", lenses: [3, 4] },
    { id: "frame-3", group: "frames", kind: "frame", lenses: [5, 6] },
    { id: "frame-4", group: "frames", kind: "frame", lenses: [7, 8] },
    { id: "frame-5", group: "frames", kind: "frame", lenses: [9, ""] },
  ],
  addon: [
    { id: "guide", kind: "prose" },
    { id: "lenses-film", kind: "lensSheet", lenses: [1, 2, 3, 4, 5, "r"] },
    { id: "lenses-paper", kind: "lensSheet", lenses: [6, 7, 8, 9], two: true, eyeChart: true },
    { id: "double-frame", kind: "doubleFrame" },
  ],
  print3d: [
    { id: "inserts-guide", kind: "prose" },
    { id: "inserts-film", kind: "inserts", medium: "film", lenses: [1, 2, 3, 4, 5, 5] },
    { id: "inserts-film-2", kind: "inserts", medium: "film", lenses: [6, 6, 7, 7] },
  ],
};

// Page id or group -> [first, last] page number
function pageMap(booklet) {
  const map = {};
  BOOKLETS[booklet].forEach((p, i) => {
    map[p.id] = [i + 1, i + 1];
    if (p.group) map[p.group] = [map[p.group]?.[0] ?? i + 1, i + 1];
  });
  return map;
}

// Fills in {p:id}, {p:from..to}, {main:id} and {total}
function resolvePlaceholders(str, booklet) {
  const maps = { p: pageMap(booklet), main: pageMap("main") };
  const total = BOOKLETS[booklet].length;
  return str
    .replace(/\{(p|main):([\w-]+)(?:\.\.([\w-]+))?\}/g, (m, which, from, to) => {
      const map = maps[which], a = map[from], b = map[to ?? from];
      if (!a || !b) { console.warn(`Unknown page placeholder ${m}`); return m; }
      return a[0] === b[1] ? String(a[0]) : `${a[0]}–${b[1]}`;
    })
    .replace(/\{total\}/g, String(total));
}

function pageFooter(label, n, total) {
  return `${fill(T.footer, { n, total })} · ${label}`;
}

const sidefot = (fot) =>
  `<div class="sidefot"><span>${fot}</span><span class="kalibrering">${kalibrering()}</span></div>`;

const sidehode = (id, title, medium) =>
  `<div class="sidehode"><h2 id="${id}">${title}</h2>${medium ? `<span class="medium">${medium}</span>` : ""}</div>`;

function buildPage(page, n, total) {
  const t = T.pages[page.id] || {};
  const hid = `p-${page.id}`;
  switch (page.kind) {
    case "cover":
      return `<section class="side forside" aria-labelledby="${hid}">
  <div class="forside-topp">
    <svg class="forside-logo" viewBox="0 0 24 24" aria-hidden="true"><use href="#lab-logo"/></svg>
    <div>
      <p class="forside-lab">${BRAND.name}</p>
      <p class="forside-slagord">${BRAND.tagline}</p>
    </div>
  </div>
  <h1 id="${hid}" class="forside-tittel">${t.title}</h1>
  <p class="forside-undertittel">${t.subtitle}</p>
  <div class="forside-bilde">${forsidebilde()}</div>
  <h2 class="forside-h2">${t.contentsHeading}</h2>
  <ul class="innhold">${t.contents}</ul>
  <p class="forside-fot">${BRAND.url}</p>
</section>`;
    case "prose":
      return `<section class="side" aria-labelledby="${hid}">
  ${sidehode(hid, t.title, t.medium)}
  ${t.html}
  ${sidefot(pageFooter(t.footer, n, total))}
</section>`;
    case "fronts":
      return `<section class="side ark fronter" aria-labelledby="${hid}">
  ${sidehode(hid, t.title, t.medium)}
  <p class="arkhjelp">${t.help}</p>
  <div class="frontark">${page.lenses.map(finnLinse).map(linsefront).join("")}</div>
  ${sidefot(pageFooter(t.footer, n, total))}
</section>`;
    case "lensSheet":
      return `<section class="side ark" aria-labelledby="${hid}">
  ${sidehode(hid, t.title, t.medium)}
  <p class="arkhjelp">${t.help}</p>
  <div class="linseark${page.two ? " to" : ""}">${linseark(page.lenses)}</div>
  ${page.eyeChart ? `<div class="synstavle">${synstavle()}</div>` : ""}
  ${sidefot(pageFooter(t.footer, n, total))}
</section>`;
    case "inserts":
      return `<section class="side ark innleggside" aria-labelledby="${hid}">
  ${sidehode(hid, t.title, t.medium)}
  <p class="arkhjelp">${t.help}</p>
  <div class="innleggark">${page.lenses.map(finnLinse).map((l) => innleggSVG(l, page.medium)).join("")}</div>
  ${sidefot(pageFooter(t.footer, n, total))}
</section>`;
    case "frame": {
      const f = T.frameSheet;
      const [a, b] = page.lenses;
      const heading = fill(b === "" ? f.headingSpare : f.heading, { a, b });
      return `<section class="side rammeside" aria-labelledby="${hid}">
  <h2 id="${hid}" class="visuelt-skjult">${heading}</h2>
  <div>${rammearkEnkel(page.lenses.map(String), pageFooter(f.footer, n, total))}</div>
</section>`;
    }
    case "doubleFrame":
      return `<section class="side rammeside" aria-labelledby="${hid}">
  <h2 id="${hid}" class="visuelt-skjult">${t.title}</h2>
  <div>${rammeark(t, pageFooter(t.footer, n, total))}</div>
</section>`;
    default:
      throw new Error(`Unknown page kind ${page.kind}`);
  }
}

// Frame colours (fill, text) for the on-screen colour menu
const farger = {
  white: ["#ffffff", "#103c52"],
  lab: ["#103c52", "#fdfdfb"],
  black: ["#1a1a1a", "#ffffff"],
};

function buildToolbar(booklet, code) {
  const bar = document.createElement("div");
  bar.className = "verktoy";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", T.ui.toolbar);
  const colours = booklet === "main" ? `
  <label>${T.ui.frameColour}
    <select id="rammefarge">
      ${Object.keys(farger).map((k) => `<option value="${k}">${T.frameColours[k]}</option>`).join("")}
    </select>
  </label>` : "";
  const list = LANGUAGE_LIST.length ? LANGUAGE_LIST : [{ code, name: T.name }];
  const languages = `
  <label>${T.ui.language}
    <select id="sprak">
      ${list.map((l) => `<option value="${l.code}" lang="${l.code}"${l.code === code ? " selected" : ""}>${l.name}</option>`).join("")}
    </select>
  </label>`;
  bar.innerHTML = `
  <button type="button">${T.ui.print}</button>${colours}${languages}
  <span>${T.ui.printHint}</span>`;
  bar.querySelector("button").addEventListener("click", () => window.print());
  bar.querySelector("#rammefarge")?.addEventListener("change", (e) => {
    const [fyll, tekst] = farger[e.target.value];
    document.documentElement.style.setProperty("--ramme", fyll);
    document.documentElement.style.setProperty("--ramme-tekst", tekst);
  });
  bar.querySelector("#sprak").addEventListener("change", (e) => {
    const params = new URLSearchParams(location.search);
    params.set("lang", e.target.value);
    location.search = params.toString();
  });
  return bar;
}

function injectLogo() {
  if (document.getElementById("lab-logo")) return;
  const holder = document.createElement("div");
  holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${LOGO_SYMBOL}</svg>`;
  document.body.prepend(holder.firstChild);
}

// Builds a whole booklet ("main", "addon" or "print3d") into <main> in the given language
function buildBooklet(booklet, code) {
  T = LANGUAGES[code];
  document.documentElement.lang = code;
  document.title = T.title[booklet];
  injectLogo();
  let main = document.querySelector("main");
  if (!main) { main = document.createElement("main"); document.body.append(main); }
  main.before(buildToolbar(booklet, code));
  const pages = BOOKLETS[booklet];
  main.innerHTML = pages.map((p, i) => resolvePlaceholders(buildPage(p, i + 1, pages.length), booklet)).join("\n");
  main.querySelectorAll("[data-monteringstegning]").forEach((el) => { el.innerHTML = monteringstegning(); });
  const oversikt = main.querySelector("#linseoversikt");
  if (oversikt) oversikt.innerHTML = resolvePlaceholders(linser.map(medTekst).map((l) =>
    `<tr><td>${l.nr}</td><td>${l.name}</td><td>${l.what}</td><td>${T.media[l.medium]}</td><td>${l.todo}</td></tr>`).join(""), booklet);
}

// Loads lang/<code>.js. Falls back to en, then nb, if a file is missing.
// Resolves with the code of the language that was loaded.
const SCRIPT_BASE = (document.currentScript?.src ?? "").replace(/assets\/glasses\.js(\?.*)?$/, "");
function loadLanguage(code) {
  const chain = [...new Set([code, ...FALLBACK_LANGUAGES])]
    .filter((c) => typeof c === "string" && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(c));
  return new Promise((resolve, reject) => {
    const next = (i) => {
      if (i >= chain.length) return reject(new Error("No language file could be loaded"));
      const c = chain[i];
      if (LANGUAGES[c]) return resolve(c);
      const s = document.createElement("script");
      s.src = `${SCRIPT_BASE}lang/${c}.js`;
      s.onload = () => (LANGUAGES[c] ? resolve(c) : next(i + 1));
      s.onerror = () => { s.remove(); next(i + 1); };
      document.head.append(s);
    };
    next(0);
  });
}

// Runs code with a given language active (for the public drawing functions)
function withLanguage(code, fn) {
  if (!LANGUAGES[code]) throw new Error(`Language ${code} is not loaded`);
  const before = T;
  T = LANGUAGES[code];
  try { return fn(); } finally { T = before; }
}

const SimGlasses = {
  addLanguage(code, data) { LANGUAGES[code] = data; },
  setLanguages(list) { LANGUAGE_LIST = list; },
  get languages() { return LANGUAGE_LIST.slice(); },
  loadLanguage,
  buildBooklet,
  // Lens numbers and structure: [{ nr, monster, medium }]
  lenses: linser.map((l) => ({ ...l })),
  // SVG strings for previews. They need assets/glasses.css for the dashed lines.
  lensFrontSVG: (nr, code) => withLanguage(code, () => linsefront(finnLinse(nr))),
  lensSVG: (nr, eye, code) => withLanguage(code, () => linseSVG(finnLinse(nr), eye === "left" ? "v" : "h")),
  insertSVG: (nr, medium, code) => withLanguage(code, () => innleggSVG(finnLinse(nr), medium)),
  coverPictureSVG: (code) => withLanguage(code, () => forsidebilde()),
  logoSymbol: LOGO_SYMBOL,
  injectLogo,
};
window.SimGlasses = SimGlasses;

// Pages with <body data-booklet="main|addon|print3d"> build themselves from ?lang=
document.addEventListener("DOMContentLoaded", () => {
  const booklet = document.body.dataset.booklet;
  if (!booklet || !BOOKLETS[booklet]) return;
  const wanted = new URLSearchParams(location.search).get("lang") || "en";
  loadLanguage(wanted)
    .then((code) => buildBooklet(booklet, code))
    .catch((err) => {
      console.error(err);
      document.querySelector("main").textContent = "Could not load any language file from lang/.";
    });
});
