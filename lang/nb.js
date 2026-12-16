// Norwegian (bokmål) text for A11y Simulation Glasses.
//
// For translators:
//   1. Copy this file to lang/<code>.js, where <code> is the language code
//      (for example "sv" or "de"), and change "nb" in the addLanguage call below.
//   2. Translate the values. Keep every key, all HTML tags and attributes
//      (class="...", id="linseoversikt") and every placeholder unchanged.
//   3. Add the language to lang/languages.js (code and native name).
//   4. Open booklet.html?lang=<code>, booklet-addon.html?lang=<code> and
//      booklet-3d.html?lang=<code> and check that the text fits on each page.
//
// Placeholders, filled in by assets/glasses.js:
//   {p:start}           page number of a page in this booklet, e.g. 2
//   {p:cover..tasks}    page range, e.g. 1–7
//   {p:frames}          all frame sheets, e.g. 10–14
//   {main:lenses}       page number of a page in the main booklet (used in the add-on)
//   {total}             number of pages in this booklet
//   {n}                 current page number (footer pattern only)
//   {a}, {b}            lens numbers (frame sheet headings only)
// Page ids, main booklet: cover, start, build, test, lenses, teachers, tasks,
// fronts-film, fronts-paper, frames (frame-1 … frame-5).
// Page ids, add-on: guide, lenses-film, lenses-paper, double-frame.
// Page ids, 3D-frame inserts: inserts-guide, inserts-film, inserts-film-2.
// Never write page numbers as plain digits: the page order may change.

SimGlasses.addLanguage("nb", {
  name: "Norsk bokmål",
  title: {
    main: "Simuleringsbriller – utskriftsmal · A11y Intuition Lab",
    addon: "Simuleringsbriller, alternativ: enkeltlinser og dobbel ramme · A11y Intuition Lab",
    print3d: "Simuleringsbriller, alternativ: innlegg for 3D-printet ramme · A11y Intuition Lab",
  },

  ui: {
    toolbar: "Innstillinger for utskrift",
    print: "Skriv ut / lagre som PDF",
    frameColour: "Rammefarge",
    language: "Språk",
    printHint: "Skriv ut i <strong>faktisk størrelse (100 %)</strong>. Sjekk at målestreken nederst er 100 mm.",
  },
  frameColours: {
    white: "Hvit (sparer blekk)",
    lab: "A11y Intuition Lab-blå",
    black: "Svart",
  },

  // Footer on every page: "{footer} · {page footer label}"
  footer: "Side {n} av {total}",
  decimalSeparator: ",",
  media: { film: "Film", paper: "Papir" },

  // Lens texts, keyed by lens number. "R" is the spare lens or insert.
  lenses: {
    1: { short: "Grå stær", name: "Grå stær (katarakt)",
      what: "Tåkete, gulnet syn med blending og lav kontrast.",
      todo: "Skriv ut i farge, eller legg gult filter eller en gul plastmappe over. 2 lag matt tape eller et tynt lag vaselin." },
    2: { short: "Makuladegenerasjon", name: "Aldersrelatert makuladegenerasjon",
      what: "Mørk eller uskarp flekk midt i synsfeltet, mens sidesynet er bevart. Rette linjer kan også se bølgete ut. Det viser ikke brillene.",
      todo: "1 lag matt tape over hele linsen." },
    3: { short: "Glaukom", name: "Glaukom (grønn stær)",
      what: "Sidesynet blir gradvis borte, ofte uten at man merker det selv. Skarpsynet i midten er ofte bevart lenge.",
      todo: "Ingen." },
    4: { short: "Diabetisk retinopati", name: "Diabetisk retinopati",
      what: "Flekkvis tap av syn og nedsatt skarphet.",
      todo: "1 lag matt tape over hele linsen." },
    5: { short: "Netthinneløsning", name: "Netthinneløsning, ett øye",
      what: "En skygge eller et «gardin» over deler av synsfeltet på ett øye. Det er akutt: lysglimt, nye flytende flekker eller et gardin i synet krever legehjelp straks.",
      todo: "Ingen. Linsen for venstre øye er tom." },
    6: { short: "Tunnelsyn", name: "Tunnelsyn",
      what: "Bare en liten sentral del av synsfeltet er igjen, som ved langtkommen retinitis pigmentosa eller glaukom. Hullet gjør bildet litt skarpere enn ved ekte tunnelsyn.",
      todo: "Stikk hull i den hvite sirkelen med en spiss blyant eller nål. Mindre hull gir smalere tunnel." },
    7: { short: "Halvsidig venstre", name: "Halvsidig synstap, venstre",
      what: "Brukerens venstre halvdel av synsfeltet er borte på begge øyne, ofte etter hjerneslag. Noen får også nedsatt oppmerksomhet mot den siden. Det viser ikke brillene.",
      todo: "Skjær ut det grå feltet." },
    8: { short: "Halvsidig høyre", name: "Halvsidig synstap, høyre",
      what: "Brukerens høyre halvdel av synsfeltet er borte på begge øyne.",
      todo: "Skjær ut det grå feltet." },
    9: { short: "Bare lysoppfatning", name: "Bare lysoppfatning",
      what: "Man skiller lys fra mørke, men ser ikke former. Vil dere forstå hvordan blinde bruker løsningen, test heller med skjermleser.",
      todo: "Ikke skjær ut glassene: papiret er linsen. Det slipper gjennom lys, men ikke former. Blir det for mørkt, skriv ut fronten på 80 g papir." },
    R: { short: "Reserve" },
  },

  // Labels inside the drawn templates (plain text, no HTML)
  svg: {
    eyeRight: "H",               // the user's right eye
    eyeLeft: "V",                // the user's left eye
    noseRight: "nese →",
    noseLeft: "← nese",
    cutOut: "skjær ut",
    doNotCut: "ikke skjær ut",
    number: "Nr.",
    glueTab: "lim",
    glueArm: ["lim armen", "her"],  // two lines on the narrow flap
    glueArmHere: "lim armen her",
    flap: ["Med ramme:", "klipp bort", "", "Uten ramme:", "brett"],  // five lines on the side flaps of a lens front
    scale: "= 100 mm",
    coverCaption: "Her med linse 3, glaukom.",
    assemblyFold: "bretten er overkanten",
    assemblyGlue: "lim her",
    assemblyLens: "linsens plass",
    eyeChartTitle: "Synstavle for 3 meter (omtrentlig)",
    eyeChartHelp: "Heng opp i øyehøyde og still deg 3 m unna. Den minste raden du leser gir omtrent synsskarpheten (1,0 er normalt).",
  },

  // Frame sheets (main booklet)
  frameSheet: {
    title: "Brilleramme",
    medium: "Skriv ut på 250 g papir",
    notes: [
      "Små opphold i klippelinjen er tabber, så laserkuttede deler blir sittende i arket. Klipper du for hånd, klipper du rett over dem.",
      "Stiplet linje: rill og brett bakover. Heltrukken linje: klipp. Den ene armen er speilvendt: én til hver side. Se side {p:build}.",
    ],
    footer: "Ramme",
    heading: "Brilleramme til linse {a} og {b}",       // for screen readers only
    headingSpare: "Brilleramme til linse {a} og en reserve",
  },

  pages: {
    // ---------- Main booklet ----------
    cover: {
      title: "Simuleringsbriller",
      subtitle: "Et byggesett med ni linser som gir et inntrykk av noen synsnedsettelser. Lag brillene selv, og bruk dem til å finne barrierer i det du lager.",
      contentsHeading: "Innhold i heftet",
      contents: `
    <li><span class="sidetall">{p:start..lenses}</span><span>Kom i gang, bygg brillene, bruk dem i en test, linsene</span><span class="papir">Vanlig papir</span></li>
    <li><span class="sidetall">{p:teachers..tasks}</span><span>For lærere og forelesere, oppgavekort og funnskjema</span><span class="papir">Vanlig papir</span></li>
    <li><span class="sidetall">{p:fronts-film}</span><span>Linsefront 1–5: flekker, tåke og innsnevret synsfelt</span><span class="papir film">Overheadfilm</span></li>
    <li><span class="sidetall">{p:fronts-paper}</span><span>Linsefront 6–9: tunnelsyn, halvsidig synstap, lysoppfatning</span><span class="papir tykt">160 g</span></li>
    <li><span class="sidetall">{p:frames}</span><span>Rammer, to per ark, nummerert for linse 1–9</span><span class="papir tykt">250 g</span></li>`,
    },

    start: {
      title: "Kom i gang",
      footer: "Kom i gang",
      html: `
  <p class="ingress">Med heftet lager du simuleringsbriller og bruker dem til å finne barrierer i en nettside, en app eller et skjema. Brillene gir et grovt inntrykk av noen synsnedsettelser.</p>

  <h2>Dette skriver du ut</h2>
  <table>
    <thead><tr><th>Side</th><th>Innhold</th><th>Skriv ut på</th></tr></thead>
    <tbody>
      <tr><td>{p:cover..tasks}</td><td>Forside, veiledning, lærerside, oppgavekort og funnskjema</td><td>Vanlig papir. Kopier side {p:tasks} til hver gruppe.</td></tr>
      <tr><td>{p:fronts-film}</td><td>Linsefront 1–5</td><td><strong>Overheadfilm</strong> som passer til skriveren</td></tr>
      <tr><td>{p:fronts-paper}</td><td>Linsefront 6–9</td><td><strong>160 g papir</strong></td></tr>
      <tr><td>{p:frames}</td><td>Rammer, to per ark, én til hver linse og en reserve. Valgfritt: uten ramme brukes frontene alene.</td><td><strong>250 g papir</strong></td></tr>
    </tbody>
  </table>

  <div class="boks viktig">
    <p><strong>Velg riktig overheadfilm.</strong> Film for blekkskriver smelter i laserskriver. Står det ikke på pakken, ikke bruk den.</p>
    <p><strong>Faktisk størrelse.</strong> Velg «Faktisk størrelse» eller 100 % i utskriftsdialogen, ikke «Tilpass til side». Mål streken nederst på arket: den skal være 100 mm.</p>
    <p><strong>Tykt papir.</strong> Vanlig 80 g papir går i alle skrivere. Det er tykt papir som kan by på problemer: mange kontorskrivere tar bare 160–220 g, og ofte bare fra manuell mating. Rammen bør ha 250 g. Papirfrontene holder med 160 g, fordi de festes på rammen.</p>
    <p><strong>Velg sider.</strong> Skriv sidetallet i feltet «Sider» i utskriftsdialogen, for eksempel {p:fronts-film} for filmen.</p>
  </div>

  <h2>Utstyr</h2>
  <div class="to-kol">
    <ul>
      <li>Overheadfilm, A4</li>
      <li>Tykt papir (se over) og vanlig 80 g papir</li>
      <li>Saks og hobbykniv med skjærematte</li>
      <li>Linjal og noe stumpt til å rille brettelinjer (kulepenn uten blekk)</li>
      <li>Limstift, vanlig tape og dobbeltsidig tape</li>
    </ul>
    <ul>
      <li>Matt, gjennomsiktig tape (Scotch Magic eller tilsvarende)</li>
      <li>Gult lysfilter eller en gul plastmappe hvis skriveren ikke har farge</li>
      <li>Vaselin (valgfritt, for blending)</li>
      <li>Billige lesebriller med styrke +3 (valgfritt, for uskarpt syn, se side {p:lenses})</li>
    </ul>
  </div>

  <h2>Tid og mengde</h2>
  <ul>
    <li><strong>Ett sett</strong> er ni linsefronter og fem rammeark med én ramme til hver front: ett filmark (side {p:fronts-film}), ett papirark (side {p:fronts-paper}) og fem rammeark (side {p:frames}). Vil du spare papir, skriv ut bare ett rammeark og bytt frontene med tape.</li>
    <li><strong>Tid:</strong> Regn med omtrent 20–30 minutter for den første rammen og 15 minutter for frontene. Det går raskere neste gang.</li>
    <li><strong>En klasse eller workshop:</strong> ett sett per gruppe på 3–4 personer. Til 25 deltakere trengs 7–8 sett.</li>
  </ul>

  <h2>Passer brillene?</h2>
  <p>Rammen er laget for voksne. Fronten er 140 mm bred, og glassene sitter 68 mm fra midt til midt. Armene når ca. 140 mm bakover før de bøyer ned bak øret. Det er vanlige mål for voksenbriller, men de er ikke prøvd på et hode ennå.</p>`,
    },

    build: {
      title: "Bygg brillene",
      footer: "Bygg brillene",
      html: `
  <div class="boks">
    <p><strong>«Sett forfra»</strong> betyr slik andre ser deg når du har brillene på. Alle maler er tegnet sett forfra. Linsen for høyre øye (H) står derfor til venstre på arket, slik du ser høyre øye til en person som står foran deg.</p>
  </div>

  <h3>1. Linsefronter (side {p:fronts-film..fronts-paper})</h3>
  <ol>
    <li>Klipp ut frontene langs den heltrukne kanten. På papirfrontene skjærer du også ut de grå feltene.</li>
    <li><strong>Med ramme:</strong> klipp bort sideklaffene langs den stiplede linjen. <strong>Uten ramme:</strong> rill den stiplede linjen og brett klaffene bakover. Fest en strikk i klaffene, eller hold fronten foran øynene.</li>
    <li>Gjør etterarbeidet som står i tabellen på side {p:lenses} (tape, filter, hull).</li>
  </ol>

  <h3>2. Ramme (side {p:frames})</h3>
  <ol>
    <li>Rill de stiplede linjene, klipp ut rammen og armene, og skjær ut glassåpningene. Hver ramme har linsenummeret og synstilstanden ferdig trykt.</li>
    <li>Brett sideklaffene bakover. Lim limflikene på armene på innsiden av klaffene, helt bakerst. Den ene armen er speilvendt, så trykket havner på utsiden av begge.</li>
    <li>Legg fronten på innsiden av rammen med trykket mot rammen. <strong>Fast:</strong> bruk dobbeltsidig tape. <strong>Byttbar:</strong> bruk tape som er lett å ta av, så kan samme ramme brukes til flere fronter. Rammen og fronten gjør hverandre stivere.</li>
  </ol>`,
    },

    test: {
      title: "Bruk brillene i en test",
      footer: "Bruk i en test",
      html: `
  <p class="ingress">Brillene er et verktøy for å finne barrierer i det dere lager. Målet er funn om løsningen, ikke om hvordan det er å ha nedsatt syn.</p>

  <div class="to-kol">
    <div>
      <h3>Roller</h3>
      <ul>
        <li><strong>Testperson</strong> har brillene på, løser oppgaven og tenker høyt.</li>
        <li><strong>Testleder</strong> leser opp oppgaven og sier ikke hvordan den løses.</li>
        <li><strong>Noterer</strong> fyller ut funnskjemaet på side {p:tasks}.</li>
      </ul>
    </div>
    <div>
      <h3>Slik gjør dere det</h3>
      <ol>
        <li>Velg 2–3 oppgaver fra oppgavekortene, eller lag egne.</li>
        <li>Testpersonen løser oppgaven først uten briller.</li>
        <li>Gjør den samme oppgaven med én linse om gangen, 10–15 minutter per runde. Bytt roller.</li>
        <li>Noter hvor testpersonen stopper, leter, gjetter eller gir opp.</li>
        <li>Koble funnene til WCAG og vurder alvorlighet.</li>
      </ol>
    </div>
  </div>

  <h3>Hva dere ser etter</h3>
  <ul class="to-kol-liste">
    <li>Tekst som er for liten eller har lav kontrast</li>
    <li>Knapper, felt og ikoner som er vanskelige å skille fra bakgrunnen</li>
    <li>Innhold som forsvinner eller overlapper når man forstørrer</li>
    <li>Fokus som er vanskelig å se eller blir skjult</li>
    <li>Feilmeldinger og beskjeder langt unna der man ser</li>
    <li>Ikoner uten tekst</li>
  </ul>

  <h3>Linser og WCAG-kriterier</h3>
  <table class="wcag">
    <thead><tr><th>Linse</th><th>Kriterier å se etter</th></tr></thead>
    <tbody>
      <tr><td>1, 2, 4: grå stær, makuladegenerasjon, diabetisk retinopati. Også lesebriller for uskarpt syn.</td><td>1.4.3 Kontrast (minimum) · 1.4.4 Endring av tekststørrelse · 1.4.10 Dynamisk tilpasning (Reflow) · 1.4.11 Kontrast for ikke-tekstlig innhold · 1.4.12 Tekstavstand</td></tr>
      <tr><td>3, 6: glaukom, tunnelsyn</td><td>2.4.7 Synlig fokus · 2.4.11 Fokus ikke skjult (minimum), WCAG 2.2 · 1.4.13 Pekerfølsomt innhold eller innhold ved tastaturfokus. Innhold langt unna der man ser, som en feilmelding øverst på siden, dekkes ikke direkte av ett kriterium, men er en viktig barriere.</td></tr>
      <tr><td>5, 7, 8: netthinneløsning, halvsidig synstap</td><td>2.4.7 Synlig fokus · 1.4.10 Dynamisk tilpasning (Reflow). Se også etter innhold helt ute i kantene og lange tekstlinjer.</td></tr>
      <tr><td>9: bare lysoppfatning</td><td>Test heller med skjermleser: 1.1.1 Ikke-tekstlig innhold · 1.3.1 Informasjon og relasjoner · 2.1.1 Tastatur · 4.1.2 Navn, rolle, verdi</td></tr>
    </tbody>
  </table>
  <p class="liten">Kriteriene er forslag til hva dere kan se etter, ikke en fullstendig liste. De norske navnene er hentet fra uu-tilsynet.</p>

  <div class="boks viktig">
    <h3 style="margin-top:0">Dette viser brillene ikke</h3>
    <ul>
      <li><strong>Flekkene følger ikke blikket.</strong> Ved makuladegenerasjon, glaukom og halvsidig synstap følger tapet øyet. Med briller kan man se rundt flekken ved å flytte øynene.</li>
      <li><strong>Hvordan det er å leve med nedsatt syn.</strong> Folk med synsnedsettelser har strategier, hjelpemidler og erfaring. Første gang med briller føles vanskeligere enn hverdagen er for dem.</li>
      <li><strong>Riktige grader.</strong> Brillene er tilnærminger, ikke kalibrerte hjelpemidler.</li>
      <li><strong>Andre funksjonsnedsettelser.</strong> Hørsel, motorikk og kognisjon må testes på andre måter.</li>
    </ul>
    <p>Brillene erstatter ikke testing med personer som har synsnedsettelser. Snakk om barrierene i løsningen i oppsummeringen, ikke om hvor ille det må være å se dårlig.</p>
    <p><strong>Trygghet:</strong> Ikke gå i trapper eller trafikk med brillene på. Ta dem av hvis noen blir svimle eller får hodepine.</p>
  </div>`,
    },

    lenses: {
      title: "Linsene",
      footer: "Linsene",
      // <tbody id="linseoversikt"> is filled with the lens table from the lens texts above.
      html: `
  <p>Hver linsefront har nummer, øye (H = høyre, V = venstre) og navnet på syntilstanden i overkanten, som blir skjult bak rammen.</p>
  <table>
    <thead><tr><th>Nr.</th><th>Linse</th><th>Hva den gir et inntrykk av</th><th>Ark</th><th>Etterarbeid</th></tr></thead>
    <tbody id="linseoversikt"></tbody>
  </table>

  <h3>Om uskarphet</h3>
  <p>Heftet har ingen linse for uskarpt syn. Matt tape sprer lyset og gir lavere kontrast, ikke ekte optisk uskarphet, og flere lag tape blir ujevne. Ekte uskarphet får du med billige lesebriller med styrke rundt +3: da blir det som er langt unna uskarpt for de fleste.</p>

  <h3>Briller over briller</h3>
  <p>Papirrammene passer dårlig over vanlige briller. Deltakere som bruker briller kan holde rammen foran egne briller, eller teste uten egne briller hvis det er trygt.</p>`,
    },

    teachers: {
      title: "For lærere og forelesere",
      footer: "For lærere og forelesere",
      html: `
  <h3>Læringsmål</h3>
  <p>Etter økten kan deltakerne</p>
  <ul>
    <li>kjenne igjen barrierer i en digital løsning for personer med nedsatt syn</li>
    <li>koble funn til relevante WCAG-kriterier</li>
    <li>beskrive hva en simulering ikke viser, og hvorfor testing med brukere trengs</li>
    <li>foreslå konkrete forbedringer i egen løsning</li>
  </ul>
  <p>Se kompetansemålene i læreplanen eller emnebeskrivelsen for faget ditt.</p>

  <h3>Opplegg for 90 minutter</h3>
  <table class="tidsplan">
    <thead><tr><th>Tid</th><th>Aktivitet</th></tr></thead>
    <tbody>
      <tr><td>5 min</td><td>Introduksjon: hva universell utforming er, og hva vi skal finne</td></tr>
      <tr><td>30 min</td><td>Bygg brillene i grupper (side {p:build}). Har dere ferdige sett, bruk tiden på flere testrunder.</td></tr>
      <tr><td>35 min</td><td>Test i grupper med oppgavekort og funnskjema (side {p:test} og {p:tasks}). Bytt roller mellom rundene.</td></tr>
      <tr><td>20 min</td><td>Oppsummering i plenum: funn, WCAG-kriterier og refleksjonsspørsmålene under</td></tr>
    </tbody>
  </table>
  <p><strong>Bare 45 minutter?</strong> Del ut ferdige sett, test i 25 minutter og oppsummer i 15.</p>
  <p><strong>Antall:</strong> ett sett per gruppe på 3–4. Tapes linsene på, kan de byttes, og samme ramme kan brukes av flere grupper etter hverandre.</p>

  <h3>Refleksjonsspørsmål</h3>
  <ol>
    <li>Hvilke barrierer fant dere, og hvilke kunne dere fikset selv i dag?</li>
    <li>Hvilke WCAG-kriterier handler funnene om?</li>
    <li>Hva viste brillene ikke? Hva kan dere ha oversett?</li>
    <li>Hvordan bruker folk med nedsatt syn forstørrelse, skjermleser eller høy kontrast? Hvordan ville løsningen fungert med det?</li>
    <li>Hvordan kunne dere testet med personer som har synsnedsettelser?</li>
  </ol>

  <div class="boks viktig">
    <p><strong>Ramm inn økten som barrierejakt.</strong> Forskning på simulering av funksjonsnedsettelser tyder på at den kan gi mer medlidenhet i stedet for bedre forståelse. Hold fokus på løsningen, og avslutt med hva dere skal endre.</p>
  </div>`,
    },

    tasks: {
      title: "Oppgavekort og funnskjema",
      medium: "Kopier til hver gruppe",
      footer: "Oppgavekort og funnskjema",
      html: `
  <div class="oppgavekort">
    <div class="kort"><p class="kort-nr">Oppgave 1</p><p>Finn telefonnummeret eller e-postadressen for å kontakte dem.</p></div>
    <div class="kort"><p class="kort-nr">Oppgave 2</p><p>Fyll ut et skjema med én feil med vilje. Finn feilmeldingen og rett feilen.</p></div>
    <div class="kort"><p class="kort-nr">Oppgave 3</p><p>Søk etter noe, og åpne det tredje treffet.</p></div>
    <div class="kort"><p class="kort-nr">Oppgave 4</p><p>Finn knappen for å logge inn. Kom dit med bare tastaturet.</p></div>
    <div class="kort"><p class="kort-nr">Oppgave 5</p><p>Finn en bestemt opplysning i en tabell eller liste, for eksempel en pris eller dato.</p></div>
    <div class="kort"><p class="kort-nr">Oppgave 6</p><p>Forstørr siden til 200 %. Les en kort tekst og fortell hva den handler om.</p></div>
  </div>

  <h3>Funnskjema</h3>
  <p class="liten">Alvorlighet: <strong>Stopper</strong> = kom ikke videre. <strong>Vanskelig</strong> = klarte det med mye leting. <strong>Irriterende</strong> = klarte det, men det tok tid.</p>
  <table class="funnskjema">
    <thead><tr><th style="width:12%">Oppgave</th><th style="width:10%">Linse</th><th>Hva skjedde?</th><th style="width:16%">Alvorlighet</th><th style="width:14%">WCAG</th></tr></thead>
    <tbody>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td></td><td></td><td></td><td></td><td></td></tr>
    </tbody>
  </table>`,
    },

    "fronts-film": {
      title: "Linsefront 1–5",
      medium: "Skriv ut på overheadfilm",
      help: "Sett forfra. Klipp langs den heltrukne kanten. Stiplet linje: klipp bort klaffene hvis fronten skal i en ramme, ellers brett dem bakover. Etterarbeid: se tabellen på side {p:lenses}.",
      footer: "Overheadfilm",
    },

    "fronts-paper": {
      title: "Linsefront 6–9",
      medium: "Skriv ut på 160 g papir",
      help: "Sett forfra. Klipp langs den heltrukne kanten, og skjær ut de grå feltene. Stiplet linje: klipp bort klaffene hvis fronten skal i en ramme. Linse 6: stikk hull i den hvite sirkelen. Linse 9: ikke skjær ut glassene, papiret er linsen.",
      footer: "Papir",
    },

    // ---------- Add-on ----------
    guide: {
      title: "Alternativ: enkeltlinser i dobbel ramme",
      footer: "Slik gjør du",
      html: `
  <p class="ingress">Et tillegg til heftet <strong>Simuleringsbriller</strong>. Les «Kom i gang», sikkerhetsrådene og tabellen over linsene i hovedheftet først.</p>

  <h3>Dette skriver du ut</h3>
  <table>
    <thead><tr><th>Side</th><th>Innhold</th><th>Skriv ut på</th></tr></thead>
    <tbody>
      <tr><td>{p:lenses-film}</td><td>Linse 1–5 for to øyne og et reservepar</td><td><strong>Overheadfilm</strong> som passer til skriveren</td></tr>
      <tr><td>{p:lenses-paper}</td><td>Linse 6–9 og en synstavle</td><td>Vanlig 80 g papir</td></tr>
      <tr><td>{p:double-frame}</td><td>Dobbel ramme, én per ark</td><td><strong>160–250 g papir</strong></td></tr>
    </tbody>
  </table>

  <h3>Bygg brillene</h3>
  <p>Dette er et alternativ til ramme og linsefronter i hovedheftet. Den doble rammen har to lag papir med linsene limt mellom lagene. Det gir en stiv ramme med faste linser, men tar lengre tid.</p>
  <ol>
    <li>Rill alle stiplede linjer på trykksiden. Brett arket på midten med trykket ut, så halvdelene ligger rett oppå hverandre. Bretten blir overkanten av rammen.</li>
    <li>Klipp ut rammen og armene gjennom begge lag, og skjær ut glassåpningene. Rammen henger fortsatt sammen i bretten.</li>
    <li>Klipp ut linsene langs den heltrukne kanten. Pilen eller «nese» skal peke mot nesen. Linsen er 3 mm større enn åpningen, så teksten i kanten blir skjult.</li>
    <li>Åpne rammen som en bok, stryk lim på hele innsiden, legg linsene over åpningene, lukk og press godt. En linsefront fra hovedheftet kan også limes inn i stedet for to linser.</li>
    <li>Brett sideklaffene bakover og lim armene på innsiden av klaffene, helt bakerst.</li>
  </ol>
  <figure class="monteringsfigur">
    <div data-monteringstegning></div>
    <figcaption>Dobbel ramme sett forfra. Lim hele innsiden (skravert). Linsene legges mellom lagene før du lukker.</figcaption>
  </figure>

  <p>Etterarbeidet for hver linse (tape, filter, hull) står i tabellen på side {main:lenses} i hovedheftet, med disse unntakene for enkeltlinser:</p>
  <ul>
    <li><strong>Linse 7 og 8:</strong> Klipp ut bare den svarte halvdelen. Fest den med «nese» mot nesen.</li>
    <li><strong>Linse 9:</strong> Klipp ut linsen i vanlig 80 g papir.</li>
  </ul>`,
    },

    "lenses-film": {
      title: "Linse 1–5, ett komplett sett",
      medium: "Skriv ut på overheadfilm",
      help: "H = høyre øye, V = venstre øye, sett forfra (slik andre ser deg). Pilen peker mot nesen. Klipp langs den heltrukne kanten.",
      footer: "Overheadfilm",
    },

    "lenses-paper": {
      title: "Linse 6–9 og synstavle",
      medium: "Skriv ut på vanlig 80 g papir",
      help: "H = høyre øye, V = venstre øye, sett forfra. På linse 6–8 står nummer, navn og «nese» på den svarte delen.",
      footer: "Papir",
    },

    "double-frame": {
      title: "Dobbel brilleramme",
      medium: "Skriv ut på 160–250 g papir",
      note: "Brett på midten med trykket ut og klipp gjennom begge lag. Lim og linser: se side {p:guide}.",
      footer: "Dobbel ramme",
    },

    // ---------- Inserts for a 3D-printed frame ----------
    "inserts-guide": {
      title: "Alternativ: innlegg for 3D-printet ramme",
      footer: "Slik gjør du",
      html: `
  <p class="ingress">Et tillegg til heftet <strong>Simuleringsbriller</strong>. Innleggene er for den 3D-printede rammen, som fortsatt er et utkast. Filene til begge versjonene av rammen ligger på <strong>a11yintuition.org/simulation-glasses/3d/</strong>, og innleggene passer i begge.</p>
  <p>Hvert innlegg er ett lite stykke som dekker begge åpningene og broen. Det skyves inn i en spalte bak på rammefronten, så du kan bytte linse raskt.</p>

  <h3>Dette skriver du ut</h3>
  <table>
    <thead><tr><th>Side</th><th>Innhold</th><th>Skriv ut på</th></tr></thead>
    <tbody>
      <tr><td>{p:inserts-film}</td><td>Innlegg 1–4, og innlegg 5 to ganger</td><td><strong>Overheadfilm</strong> som passer til skriveren</td></tr>
      <tr><td>{p:inserts-film-2}</td><td>Innlegg 6 og 7, to av hver</td><td><strong>Overheadfilm</strong> som passer til skriveren</td></tr>
    </tbody>
  </table>

  <h3>Lag innleggene</h3>
  <ol>
    <li>Skriv ut i faktisk størrelse (100 %) og sjekk at målestreken er 100 mm.</li>
    <li>Klipp ut hvert innlegg langs den heltrukne linjen. Fliken er til å holde i og kan klippes bort.</li>
    <li>Snu innlegg 5 eller 7 for å flytte effekten til det andre øyet eller den andre siden (linse 7 gir da halvsidig synstap til høyre, som linse 8 i hovedheftet). Til linse 9 klipper du et innlegg av vanlig 80 g papir: papiret er linsen.</li>
    <li>Skyv innlegget inn i spalten bak på rammen, med fliken opp.</li>
  </ol>
  <p>Etterarbeidet for hver linse (tape, filter) står i tabellen på side {main:lenses} i hovedheftet.</p>

  <div class="boks viktig">
    <p><strong>Trygghet:</strong> Ikke gå i trapper eller trafikk med brillene på (se side {main:test} i hovedheftet).</p>
    <p><strong>Et verktøy for å finne barrierer, ikke en opplevelse av å ha en funksjonsnedsettelse:</strong> bruk brillene til å finne barrierer i en løsning, slik det står på side {main:test} i hovedheftet.</p>
  </div>`,
    },

    "inserts-film": {
      title: "Innlegg 1–5",
      medium: "Skriv ut på overheadfilm",
      help: "Sett forfra med fliken opp: H = høyre øye, V = venstre øye. Klipp langs den heltrukne linjen. Fliken kan klippes bort. Innlegg 5 er skrevet ut to ganger.",
      footer: "Overheadfilm",
    },

    "inserts-film-2": {
      title: "Innlegg 6 og 7",
      medium: "Skriv ut på overheadfilm",
      help: "Sett forfra med fliken opp: H = høyre øye, V = venstre øye. Klipp langs den heltrukne linjen. Fliken kan klippes bort. Hvert innlegg er skrevet ut to ganger. Snu innlegg 7 for høyre side.",
      footer: "Overheadfilm",
    },
  },
});
