# Simuleringsbriller

Et hefte du skriver ut og bruker til å lage simuleringsbriller selv: papirrammer og linsefronter på overheadfilm og papir som gir et inntrykk av ni synsnedsettelser. Brillene brukes til å finne barrierer i digitale løsninger. Det er en del av A11y Intuition Lab.

## Bruk

Åpne `simuleringsbriller.html` i Chrome eller Edge og velg «Skriv ut / lagre som PDF». Skriv ut i faktisk størrelse (100 %). Heftet er 14 sider, og noen av dem skal på annet papir:

| Side | Innhold | Papir |
|---|---|---|
| 1–7 | Forside, veiledning, lærerside, oppgavekort og funnskjema | Vanlig papir |
| 8 | Linsefront 1–5, begge glass i ett stykke | Overheadfilm |
| 9 | Linsefront 6–9 | 160 g papir |
| 10–14 | Rammer, to per ark, nummerert for linse 1–9 og en reserve | 250 g papir |

Frontene festes på innsiden av rammen, med dobbeltsidig tape eller med tape som er lett å ta av. Sideklaffene på frontene klippes bort langs den stiplede linjen når fronten skal i en ramme. Uten ramme brettes de bakover.

### Alternativ: enkeltlinser i dobbel ramme

`simuleringsbriller-alternativ.html` er et tillegg på 4 sider: veiledning, linse 1–5 på overheadfilm, linse 6–9 og synstavle på 80 g papir, og en dobbel ramme på 160–250 g papir der linsene limes mellom lagene.

### Laserkutting

`ramme-laser.svg` er et A4-ark med to enkle rammer for laserkutter. Rødt er kutt, blått er rill. Kuttlinjene har små tabber, så delene blir sittende i arket og kan sendes som et kit. Lag fila på nytt med `node lag-laserfil.mjs`, eller `node lag-laserfil.mjs --logo` for å gravere logoen. Bredden på tabbene (`TAB`) står i `simuleringsbriller.js` og må prøves ut for materialet.

Alle mål er i millimeter. Malene tegnes som SVG med JavaScript i `simuleringsbriller.js`, som begge HTML-filene og laserskriptet bruker. Stilene står i `simuleringsbriller.css`.

## Status

- Ikke skrevet ut eller satt sammen ennå. Passformen, hvordan frontene best festes og hvor mange tapelag som trengs, må prøves.
- Kobling fra linse til WCAG er et forslag. Kriterienavnene er hentet fra uu-tilsynet.

## Veikart

- Kildeliste med forskning på simulering av funksjonsnedsettelser
- Versjon, dato og hvordan heftet skal siteres
- Engelsk versjon
- Linser for uskarpt syn. Matt tape gir trolig ujevnt resultat og er tatt ut. Alternativer å prøve: matt film i ett lag, slipt film, lesebriller, og en lesetavle for 40–50 cm
- Barnestørrelse (rammen skrevet ut på 90 %, linsene i samme skala)
- Vernebriller fra butikk og 3D-printet ramme som alternativ til papir
- Fargesynsvansker, som bør simuleres på skjerm og ikke med filter

## Lisens

Maler, bilder og tekst: [CC BY 4.0](../LICENSE-CC-BY-4.0.txt). Kode (`lag-laserfil.mjs` og skriptet i HTML-fila): [MIT](../LICENSE-MIT.txt). Fontene Poppins og Nunito Sans ligger i `../fonts/` under SIL Open Font License 1.1.
