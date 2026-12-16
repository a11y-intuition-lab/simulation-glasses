// English text for A11y Simulation Glasses (the default language).
//
// For translators:
//   1. Copy this file to lang/<code>.js, where <code> is the language code
//      (for example "sv" or "de"), and change "en" in the addLanguage call below.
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

SimGlasses.addLanguage("en", {
  name: "English",
  title: {
    main: "Simulation glasses – printable template · A11y Intuition Lab",
    addon: "Simulation glasses, alternative: single lenses and double frame · A11y Intuition Lab",
    print3d: "Simulation glasses, alternative: inserts for a 3D-printed frame · A11y Intuition Lab",
  },

  ui: {
    toolbar: "Print settings",
    print: "Print / save as PDF",
    frameColour: "Frame colour",
    language: "Language",
    printHint: "Print at <strong>actual size (100%)</strong>. Check that the scale bar at the bottom is 100 mm.",
  },
  frameColours: {
    white: "White (saves ink)",
    lab: "A11y Intuition Lab blue",
    black: "Black",
  },

  // Footer on every page: "{footer} · {page footer label}"
  footer: "Page {n} of {total}",
  decimalSeparator: ".",
  media: { film: "Film", paper: "Paper" },

  // Lens texts, keyed by lens number. "R" is the spare lens or insert.
  lenses: {
    1: { short: "Cataract", name: "Cataract",
      what: "Cloudy, yellowed vision with glare and low contrast.",
      todo: "Print in colour, or lay a yellow filter or a yellow plastic sleeve over it. 2 layers of matte tape or a thin layer of petroleum jelly." },
    2: { short: "Macular degeneration", name: "Age-related macular degeneration",
      what: "A dark or blurred patch in the middle of the visual field, while side vision is kept. Straight lines can also look wavy. The glasses do not show this.",
      todo: "1 layer of matte tape over the whole lens." },
    3: { short: "Glaucoma", name: "Glaucoma",
      what: "Side vision is lost gradually, often without the person noticing. Sharp central vision is often kept for a long time.",
      todo: "None." },
    4: { short: "Diabetic retinopathy", name: "Diabetic retinopathy",
      what: "Patchy loss of vision and reduced sharpness.",
      todo: "1 layer of matte tape over the whole lens." },
    5: { short: "Retinal detachment", name: "Retinal detachment, one eye",
      what: "A shadow or “curtain” over part of the visual field in one eye. This is acute: flashes, new floaters or a curtain in your vision need medical help straight away.",
      todo: "None. The lens for the left eye is empty." },
    6: { short: "Tunnel vision", name: "Tunnel vision",
      what: "Only a small central part of the visual field is left, as in advanced retinitis pigmentosa or glaucoma. The hole makes the picture a little sharper than real tunnel vision.",
      todo: "Pierce the white circle with a sharp pencil or a needle. A smaller hole gives a narrower tunnel." },
    7: { short: "Hemianopia left", name: "Hemianopia, left",
      what: "The user's left half of the visual field is lost in both eyes, often after a stroke. Some people also pay less attention to that side. The glasses do not show this.",
      todo: "Cut out the grey area." },
    8: { short: "Hemianopia right", name: "Hemianopia, right",
      what: "The user's right half of the visual field is lost in both eyes.",
      todo: "Cut out the grey area." },
    9: { short: "Light perception only", name: "Light perception only",
      what: "The person can tell light from dark but cannot see shapes. To understand how blind people use your design, test with a screen reader instead.",
      todo: "Do not cut out the lenses: the paper is the lens. It lets light through but not shapes. If it is too dark, print the front on 80 gsm paper." },
    R: { short: "Spare" },
  },

  // Labels inside the drawn templates (plain text, no HTML)
  svg: {
    eyeRight: "R",               // the user's right eye
    eyeLeft: "L",                // the user's left eye
    noseRight: "nose →",
    noseLeft: "← nose",
    cutOut: "cut out",
    doNotCut: "do not cut out",
    number: "No.",
    glueTab: "glue",
    glueArm: ["glue arm", "here"],  // two lines on the narrow flap
    glueArmHere: "glue arm here",
    flap: ["With frame:", "cut off", "", "Without frame:", "fold"],  // five lines on the side flaps of a lens front
    scale: "= 100 mm",
    coverCaption: "Shown with lens 3, glaucoma.",
    assemblyFold: "the fold is the top edge",
    assemblyGlue: "glue here",
    assemblyLens: "lens goes here",
    eyeChartTitle: "Eye chart for 3 metres (approximate)",
    eyeChartHelp: "Hang at eye level and stand 3 m away. The smallest row you can read gives roughly your visual acuity (1.0 is normal).",
  },

  // Frame sheets (main booklet)
  frameSheet: {
    title: "Glasses frame",
    medium: "Print on 250 gsm card",
    notes: [
      "Small gaps in the cut line are tabs, so laser-cut parts stay in the sheet. If you cut by hand, cut straight across them.",
      "Dashed line: score and fold backwards. Solid line: cut. One arm is mirrored: one for each side. See page {p:build}.",
    ],
    footer: "Frame",
    heading: "Glasses frame for lens {a} and {b}",       // for screen readers only
    headingSpare: "Glasses frame for lens {a} and a spare",
  },

  pages: {
    // ---------- Main booklet ----------
    cover: {
      title: "Simulation glasses",
      subtitle: "A kit with nine lenses that give an impression of some visual impairments. Build the glasses yourself, and use them to find barriers in what you make.",
      contentsHeading: "Contents of this booklet",
      contents: `
    <li><span class="sidetall">{p:start..lenses}</span><span>Getting started, building the glasses, using them in a test, the lenses</span><span class="papir">Plain paper</span></li>
    <li><span class="sidetall">{p:teachers..tasks}</span><span>For teachers and lecturers, task cards and findings sheet</span><span class="papir">Plain paper</span></li>
    <li><span class="sidetall">{p:fronts-film}</span><span>Lens fronts 1–5: patches, haze and narrowed visual field</span><span class="papir film">Transparency film</span></li>
    <li><span class="sidetall">{p:fronts-paper}</span><span>Lens fronts 6–9: tunnel vision, hemianopia, light perception</span><span class="papir tykt">160 gsm</span></li>
    <li><span class="sidetall">{p:frames}</span><span>Frames, two per sheet, numbered for lenses 1–9</span><span class="papir tykt">250 gsm</span></li>`,
    },

    start: {
      title: "Getting started",
      footer: "Getting started",
      html: `
  <p class="ingress">With this booklet you make simulation glasses and use them to find barriers in a website, an app or a form. The glasses give a rough impression of some visual impairments.</p>

  <h2>What to print</h2>
  <table>
    <thead><tr><th>Page</th><th>Contents</th><th>Print on</th></tr></thead>
    <tbody>
      <tr><td>{p:cover..tasks}</td><td>Cover, guide, teacher page, task cards and findings sheet</td><td>Plain paper. Copy page {p:tasks} for each group.</td></tr>
      <tr><td>{p:fronts-film}</td><td>Lens fronts 1–5</td><td><strong>Transparency film</strong> that suits your printer</td></tr>
      <tr><td>{p:fronts-paper}</td><td>Lens fronts 6–9</td><td><strong>160 gsm paper</strong></td></tr>
      <tr><td>{p:frames}</td><td>Frames, two per sheet, one for each lens and a spare. Optional: without a frame the fronts are used on their own.</td><td><strong>250 gsm card</strong></td></tr>
    </tbody>
  </table>

  <div class="boks viktig">
    <p><strong>Choose the right transparency film.</strong> Inkjet film melts in a laser printer. If the pack does not say, do not use it.</p>
    <p><strong>Actual size.</strong> Choose “Actual size” or 100% in the print dialogue, not “Fit to page”. Measure the line at the bottom of the sheet: it should be 100 mm.</p>
    <p><strong>Thick paper.</strong> Ordinary 80 gsm paper works in every printer. Thick paper is what can cause trouble: many office printers only take 160–220 gsm, and often only from the manual feed. The frame should be 250 gsm. The paper fronts are fine on 160 gsm, because they are attached to the frame.</p>
    <p><strong>Choose pages.</strong> Type the page number in the “Pages” field of the print dialogue, for example {p:fronts-film} for the film.</p>
  </div>

  <h2>Materials</h2>
  <div class="to-kol">
    <ul>
      <li>Transparency film, A4</li>
      <li>Thick card (see above) and plain 80 gsm paper</li>
      <li>Scissors and a craft knife with a cutting mat</li>
      <li>Ruler and something blunt for scoring fold lines (a ballpoint pen with no ink)</li>
      <li>Glue stick, ordinary tape and double-sided tape</li>
    </ul>
    <ul>
      <li>Matte transparent tape (e.g. Scotch Magic)</li>
      <li>Yellow light filter or a yellow plastic sleeve if the printer has no colour</li>
      <li>Petroleum jelly (optional, for glare)</li>
      <li>Cheap +3 reading glasses (optional, for blurred vision, see page {p:lenses})</li>
    </ul>
  </div>

  <h2>Time and quantities</h2>
  <ul>
    <li><strong>One set</strong> is nine lens fronts and five frame sheets with one frame for each front: one film sheet (page {p:fronts-film}), one paper sheet (page {p:fronts-paper}) and five frame sheets (page {p:frames}). To save paper, print only one frame sheet and swap the fronts with tape.</li>
    <li><strong>Time:</strong> Allow about 20–30 minutes for the first frame and 15 minutes for the fronts. It goes faster next time.</li>
    <li><strong>A class or workshop:</strong> one set per group of 3–4 people. For 25 participants you need 7–8 sets.</li>
  </ul>

  <h2>Do the glasses fit?</h2>
  <p>The frame is made for adults. The front is 140 mm wide, and the lenses are 68 mm apart, centre to centre. The arms reach about 140 mm back before they bend down behind the ear. These are common measurements for adult glasses, but they have not yet been tried on a head.</p>`,
    },

    build: {
      title: "Build the glasses",
      footer: "Build the glasses",
      html: `
  <div class="boks">
    <p><strong>“Seen from the front”</strong> means the way others see you when you are wearing the glasses. All templates are drawn seen from the front. The lens for the right eye (R) is therefore on the left of the sheet, just as you see the right eye of a person standing in front of you.</p>
  </div>

  <h3>1. Lens fronts (page {p:fronts-film..fronts-paper})</h3>
  <ol>
    <li>Cut out the fronts along the solid edge. On the paper fronts, also cut out the grey areas.</li>
    <li><strong>With a frame:</strong> cut off the side flaps along the dashed line. <strong>Without a frame:</strong> score the dashed line and fold the flaps backwards. Attach an elastic band to the flaps, or hold the front in front of your eyes.</li>
    <li>Do the finishing steps listed in the table on page {p:lenses} (tape, filter, hole).</li>
  </ol>

  <h3>2. Frame (page {p:frames})</h3>
  <ol>
    <li>Score the dashed lines, cut out the frame and the arms, and cut out the lens openings. Each frame has the lens number and the vision condition already printed on it.</li>
    <li>Fold the side flaps backwards. Glue the glue tabs on the arms to the inside of the flaps, right at the back. One arm is mirrored, so the print ends up on the outside of both.</li>
    <li>Place the front on the inside of the frame with the print facing the frame. <strong>Fixed:</strong> use double-sided tape. <strong>Swappable:</strong> use tape that is easy to remove, so the same frame can be used for several fronts. The frame and the front make each other stiffer.</li>
  </ol>`,
    },

    test: {
      title: "Use the glasses in a test",
      footer: "Use in a test",
      html: `
  <p class="ingress">The glasses are a tool for finding barriers in what you make. The aim is findings about the design, not about what it is like to have a visual impairment.</p>

  <div class="to-kol">
    <div>
      <h3>Roles</h3>
      <ul>
        <li><strong>Test person</strong> wears the glasses, does the task and thinks aloud.</li>
        <li><strong>Facilitator</strong> reads the task aloud, without saying how to solve it.</li>
        <li><strong>Note-taker</strong> fills in the findings sheet on page {p:tasks}.</li>
      </ul>
    </div>
    <div>
      <h3>How to do it</h3>
      <ol>
        <li>Choose 2–3 tasks from the task cards, or make your own.</li>
        <li>The test person first does the task without glasses.</li>
        <li>Do the same task with one lens at a time, 10–15 minutes per round. Swap roles.</li>
        <li>Note where the test person stops, searches, guesses or gives up.</li>
        <li>Link the findings to WCAG and rate how serious they are.</li>
      </ol>
    </div>
  </div>

  <h3>What to look for</h3>
  <ul class="to-kol-liste">
    <li>Text that is too small or has low contrast</li>
    <li>Buttons and fields hard to tell from the background</li>
    <li>Content that overlaps when enlarged</li>
    <li>Focus that is hard to see or gets hidden</li>
    <li>Messages far from where the person looks</li>
    <li>Icons without text</li>
  </ul>

  <h3>Lenses and WCAG criteria</h3>
  <table class="wcag">
    <thead><tr><th>Lens</th><th>Criteria to look for</th></tr></thead>
    <tbody>
      <tr><td>1, 2, 4: cataract, macular degeneration, diabetic retinopathy. Also reading glasses for blurred vision.</td><td>1.4.3 Contrast (Minimum) · 1.4.4 Resize Text · 1.4.10 Reflow · 1.4.11 Non-text Contrast · 1.4.12 Text Spacing</td></tr>
      <tr><td>3, 6: glaucoma, tunnel vision</td><td>2.4.7 Focus Visible · 2.4.11 Focus Not Obscured (Minimum), WCAG 2.2 · 1.4.13 Content on Hover or Focus. Content far from where the person looks, such as an error message at the top of the page, is not covered by one criterion but is an important barrier.</td></tr>
      <tr><td>5, 7, 8: retinal detachment, hemianopia</td><td>2.4.7 Focus Visible · 1.4.10 Reflow. Also look for content right at the edges and long lines of text.</td></tr>
      <tr><td>9: light perception only</td><td>Test with a screen reader instead: 1.1.1 Non-text Content · 1.3.1 Info and Relationships · 2.1.1 Keyboard · 4.1.2 Name, Role, Value</td></tr>
    </tbody>
  </table>
  <p class="liten">The criteria are suggestions for what to look for, not a complete list. The names are from WCAG 2.2 (W3C).</p>

  <div class="boks viktig">
    <h3 style="margin-top:0">What the glasses do not show</h3>
    <ul>
      <li><strong>The patches do not follow your gaze.</strong> In macular degeneration, glaucoma and hemianopia the loss moves with the eye. With glasses you can see around the patch by moving your eyes.</li>
      <li><strong>What it is like to live with a visual impairment.</strong> People with visual impairments have strategies, aids and experience. Your first time with the glasses feels harder than their everyday life.</li>
      <li><strong>Correct prescriptions.</strong> The glasses are approximations, not calibrated aids.</li>
      <li><strong>Other disabilities.</strong> Hearing, motor and cognitive barriers must be tested in other ways.</li>
    </ul>
    <p>The glasses do not replace testing with people who have visual impairments. In the debrief, talk about barriers in the design, not how awful it must be to see badly.</p>
    <p><strong>Safety:</strong> Do not climb stairs or go near traffic with the glasses on. Take them off if anyone feels dizzy or gets a headache.</p>
  </div>`,
    },

    lenses: {
      title: "The lenses",
      footer: "The lenses",
      // <tbody id="linseoversikt"> is filled with the lens table from the lens texts above.
      html: `
  <p>Each lens front has a number, the eye (R = right, L = left) and the name of the vision condition along the top edge, which is hidden behind the frame.</p>
  <table>
    <thead><tr><th>No.</th><th>Lens</th><th>What it gives an impression of</th><th>Sheet</th><th>Finishing</th></tr></thead>
    <tbody id="linseoversikt"></tbody>
  </table>

  <h3>About blur</h3>
  <p>The booklet has no lens for blurred vision. Matte tape scatters light and lowers contrast, but it is not real optical blur, and several layers of tape become uneven. For real blur, use cheap reading glasses of around +3: most people then see things far away as blurred.</p>

  <h3>Glasses over glasses</h3>
  <p>The paper frames fit badly over ordinary glasses. Participants who wear glasses can hold the frame in front of their own glasses, or test without their own glasses if that is safe.</p>`,
    },

    teachers: {
      title: "For teachers and lecturers",
      footer: "For teachers and lecturers",
      html: `
  <h3>Learning outcomes</h3>
  <p>After the session, participants can</p>
  <ul>
    <li>recognise barriers in a digital design for people with low vision</li>
    <li>link findings to relevant WCAG criteria</li>
    <li>describe what a simulation does not show, and why testing with users is needed</li>
    <li>suggest concrete improvements to their own design</li>
  </ul>
  <p>See the learning outcomes in your curriculum or course description.</p>

  <h3>A 90-minute plan</h3>
  <table class="tidsplan">
    <thead><tr><th>Time</th><th>Activity</th></tr></thead>
    <tbody>
      <tr><td>5 min</td><td>Introduction: what accessibility is, and what we are going to find</td></tr>
      <tr><td>30 min</td><td>Build the glasses in groups (page {p:build}). If you have ready-made sets, use the time for more test rounds.</td></tr>
      <tr><td>35 min</td><td>Test in groups with the task cards and findings sheet (pages {p:test} and {p:tasks}). Swap roles between rounds.</td></tr>
      <tr><td>20 min</td><td>Debrief together: findings, WCAG criteria and the reflection questions below</td></tr>
    </tbody>
  </table>
  <p><strong>Only 45 minutes?</strong> Hand out ready-made sets, test for 25 minutes and debrief for 15.</p>
  <p><strong>Quantities:</strong> one set per group of 3–4. If the lenses are taped on, they can be swapped, and the same frame can be used by several groups in turn.</p>

  <h3>Reflection questions</h3>
  <ol>
    <li>Which barriers did you find, and which could you fix yourselves today?</li>
    <li>Which WCAG criteria do the findings relate to?</li>
    <li>What did the glasses not show? What might you have missed?</li>
    <li>How do people with low vision use magnification, a screen reader or high contrast? How would your design work with those?</li>
    <li>How could you test with people who have visual impairments?</li>
  </ol>

  <div class="boks viktig">
    <p><strong>Frame the session as a barrier hunt.</strong> Research on disability simulation suggests it can lead to pity rather than better understanding. Keep the focus on the design, and end with what you are going to change.</p>
  </div>`,
    },

    tasks: {
      title: "Task cards and findings sheet",
      medium: "Copy for each group",
      footer: "Task cards and findings sheet",
      html: `
  <div class="oppgavekort">
    <div class="kort"><p class="kort-nr">Task 1</p><p>Find the phone number or e-mail address to contact them.</p></div>
    <div class="kort"><p class="kort-nr">Task 2</p><p>Fill in a form with one deliberate mistake. Find the error message and correct the mistake.</p></div>
    <div class="kort"><p class="kort-nr">Task 3</p><p>Search for something, and open the third result.</p></div>
    <div class="kort"><p class="kort-nr">Task 4</p><p>Find the button for logging in. Get there using only the keyboard.</p></div>
    <div class="kort"><p class="kort-nr">Task 5</p><p>Find a specific piece of information in a table or list, for example a price or a date.</p></div>
    <div class="kort"><p class="kort-nr">Task 6</p><p>Zoom the page to 200%. Read a short text and say what it is about.</p></div>
  </div>

  <h3>Findings sheet</h3>
  <p class="liten">Severity: <strong>Blocks</strong> = could not continue. <strong>Hard</strong> = managed it with a lot of searching. <strong>Annoying</strong> = managed it, but it took time.</p>
  <table class="funnskjema">
    <thead><tr><th style="width:12%">Task</th><th style="width:10%">Lens</th><th>What happened?</th><th style="width:16%">Severity</th><th style="width:14%">WCAG</th></tr></thead>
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
      title: "Lens fronts 1–5",
      medium: "Print on transparency film",
      help: "Seen from the front. Cut along the solid edge. Dashed line: cut off the flaps if the front is going into a frame, otherwise fold them backwards. Finishing: see the table on page {p:lenses}.",
      footer: "Transparency film",
    },

    "fronts-paper": {
      title: "Lens fronts 6–9",
      medium: "Print on 160 gsm paper",
      help: "Seen from the front. Cut along the solid edge, and cut out the grey areas. Dashed line: cut off the flaps if the front is going into a frame. Lens 6: pierce the white circle. Lens 9: do not cut out the lenses, the paper is the lens.",
      footer: "Paper",
    },

    // ---------- Add-on ----------
    guide: {
      title: "Alternative: single lenses in a double frame",
      footer: "How to",
      html: `
  <p class="ingress">An add-on to the booklet <strong>Simulation glasses</strong>. First read “Getting started”, the safety advice and the table of lenses in the main booklet.</p>

  <h3>What to print</h3>
  <table>
    <thead><tr><th>Page</th><th>Contents</th><th>Print on</th></tr></thead>
    <tbody>
      <tr><td>{p:lenses-film}</td><td>Lenses 1–5 for two eyes and a spare pair</td><td><strong>Transparency film</strong> that suits your printer</td></tr>
      <tr><td>{p:lenses-paper}</td><td>Lenses 6–9 and an eye chart</td><td>Plain 80 gsm paper</td></tr>
      <tr><td>{p:double-frame}</td><td>Double frame, one per sheet</td><td><strong>160–250 gsm paper</strong></td></tr>
    </tbody>
  </table>

  <h3>Build the glasses</h3>
  <p>This is an alternative to the frame and lens fronts in the main booklet. The double frame has two layers of paper with the lenses glued between them. It gives a stiff frame with fixed lenses, but takes longer.</p>
  <ol>
    <li>Score all dashed lines on the printed side. Fold the sheet in half with the print outwards, so the halves lie exactly on top of each other. The fold becomes the top edge of the frame.</li>
    <li>Cut out the frame and the arms through both layers, and cut out the lens openings. The frame stays joined at the fold.</li>
    <li>Cut out the lenses along the solid edge. The arrow or “nose” should point towards the nose. The lens is 3 mm larger than the opening, so the text at the edge is hidden.</li>
    <li>Open the frame like a book, spread glue over the whole inside, place the lenses over the openings, close it and press firmly. A lens front from the main booklet can also be glued in instead of two lenses.</li>
    <li>Fold the side flaps backwards and glue the arms to the inside of the flaps, right at the back.</li>
  </ol>
  <figure class="monteringsfigur">
    <div data-monteringstegning></div>
    <figcaption>Double frame seen from the front. Glue the whole inside (hatched). Place the lenses between the layers before you close it.</figcaption>
  </figure>

  <p>The finishing steps for each lens (tape, filter, hole) are in the table on page {main:lenses} of the main booklet, with these exceptions for single lenses:</p>
  <ul>
    <li><strong>Lenses 7 and 8:</strong> Cut out only the black half. Attach it with “nose” towards the nose.</li>
    <li><strong>Lens 9:</strong> Cut out the lens from plain 80 gsm paper.</li>
  </ul>`,
    },

    "lenses-film": {
      title: "Lenses 1–5, one complete set",
      medium: "Print on transparency film",
      help: "R = right eye, L = left eye, seen from the front (the way others see you). The arrow points towards the nose. Cut along the solid edge.",
      footer: "Transparency film",
    },

    "lenses-paper": {
      title: "Lenses 6–9 and eye chart",
      medium: "Print on plain 80 gsm paper",
      help: "R = right eye, L = left eye, seen from the front. On lenses 6–8 the number, name and “nose” are on the black part.",
      footer: "Paper",
    },

    "double-frame": {
      title: "Double glasses frame",
      medium: "Print on 160–250 gsm paper",
      note: "Fold in half with the print outwards and cut through both layers. Glue and lenses: see page {p:guide}.",
      footer: "Double frame",
    },

    // ---------- Inserts for a 3D-printed frame ----------
    "inserts-guide": {
      title: "Alternative: inserts for a 3D-printed frame",
      footer: "How to",
      html: `
  <p class="ingress">An add-on to the booklet <strong>Simulation glasses</strong>. The inserts are for the 3D-printed frame, which is still a draft. The files for both versions of the frame are at <strong>a11yintuition.org/simulation-glasses/3d/</strong>; the inserts fit both.</p>
  <p>Each insert is one small piece that covers both openings and the bridge. It slides into a slot on the back of the frame front, so you can swap lenses quickly.</p>

  <h3>What to print</h3>
  <table>
    <thead><tr><th>Page</th><th>Contents</th><th>Print on</th></tr></thead>
    <tbody>
      <tr><td>{p:inserts-film}</td><td>Inserts 1–4, and insert 5 twice</td><td><strong>Transparency film</strong> that suits your printer</td></tr>
      <tr><td>{p:inserts-film-2}</td><td>Inserts 6 and 7, twice each</td><td><strong>Transparency film</strong> that suits your printer</td></tr>
    </tbody>
  </table>

  <h3>Make the inserts</h3>
  <ol>
    <li>Print at actual size (100%) and check that the scale bar measures 100 mm.</li>
    <li>Cut out each insert along the solid line. The tab is for gripping and can be cut off.</li>
    <li>Turn insert 5 or 7 over to move the effect to the other eye or the other side (lens 7 then gives right-side hemianopia, as lens 8 in the main booklet). For lens 9, cut an insert from plain 80 gsm paper: the paper is the lens.</li>
    <li>Slide the insert into the slot on the back of the frame, tab up.</li>
  </ol>
  <p>The finishing steps for each lens (tape, filter) are in the table on page {main:lenses} of the main booklet.</p>

  <div class="boks viktig">
    <p><strong>Safety:</strong> Do not climb stairs or go near traffic with the glasses on (see page {main:test} of the main booklet).</p>
    <p><strong>A barrier-finding tool, not a disability experience:</strong> use the glasses to find barriers in a design, as described on page {main:test} of the main booklet.</p>
  </div>`,
    },

    "inserts-film": {
      title: "Inserts 1–5",
      medium: "Print on transparency film",
      help: "Seen from the front with the tab up: R = right eye, L = left eye. Cut along the solid line; the tab is optional. Insert 5 is printed twice.",
      footer: "Transparency film",
    },

    "inserts-film-2": {
      title: "Inserts 6 and 7",
      medium: "Print on transparency film",
      help: "Seen from the front with the tab up: R = right eye, L = left eye. Cut along the solid line; the tab is optional. Each insert is printed twice. Turn insert 7 over for the right side.",
      footer: "Transparency film",
    },
  },
});
