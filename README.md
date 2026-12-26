# Stele Landing Page

Landing page ufficiale di **Stele**, startup legal tech AI-native focalizzata sul mercato italiano.

Il sito presenta la società in ottica company-first e introduce **SprintAct** come prima linea di prodotto per la ricerca legale (dominio dedicato: `sprintact.eu`).

## Posizionamento

Stele costruisce strumenti AI affidabili per il settore legale italiano, con focus su:

- accessibilità dei dati istituzionali e normativi
- verificabilità delle fonti
- utilità operativa per professionisti, aziende e istituzioni

## Struttura della pagina

La landing è organizzata in sezioni narrative:

- `Hero` (company statement + CTA SprintAct)
- `Research` (paper, case study, note metodologiche)
- `Products` (SprintAct: preciso, veloce, versatile)
- `Developers / GitHub` (materiali aperti per developer)
- `Mission`
- `Team`
- `Contact`
- `Footer`

## Localizzazione (IT/EN)

Le traduzioni sono centralizzate in:

- `src/contexts/LanguageContext.tsx`

Comportamento lingua:

1. Se esiste una lingua salvata in `localStorage`, viene usata quella.
2. Altrimenti viene letta la lingua del browser (`navigator.languages` / `navigator.language`).
3. Supporto attuale: `it`, `en`.
4. Fallback di default: **italiano**.

## Tema e UX

- Supporto **light/dark mode**
- Navbar fissa con smooth-scroll alle sezioni
- Pattern grafico esteso su tutta la pagina in dark mode
- Bottone "back to top" in basso a sinistra

## Stack tecnico

- React 18 + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui (componenti UI)
- Resend tramite API `server/` (form contatti e candidature)

## Sviluppo locale

Prerequisiti consigliati:

- Node.js 18+
- npm

Installazione e avvio:

```bash
npm install
npm run dev
```

Build di produzione:

```bash
npm run build
```

La build genera ogni pagina pubblica come HTML completo (`scripts/prerender.mjs`, a partire da
`src/entry-server.tsx`): motori di ricerca e assistenti AI che non eseguono JavaScript leggono testo e link, e il
browser riprende lo stesso markup. Lo script dà a ogni pagina titolo, descrizione, canonical e tag social, mette i
dati strutturati dell'azienda nella home, scrive `sitemap.xml` (indicata in `robots.txt`) e `404.html`. Una nuova
pagina pubblica va aggiunta sia alle rotte di `src/App.tsx` sia a `PAGES` nello script. Le pagine sono generate in
italiano; la lingua salvata o del browser si applica appena la pagina è caricata.

Preview build locale:

```bash
npm run preview
```

## Deploy su GitHub Pages

Questo progetto è configurato per deploy via `gh-pages`.

Comando unico:

```bash
npm run deploy
```

Flusso:

1. `predeploy` esegue `npm run build` e `npm run test:e2e`: se un form non può inviare, il sito non viene pubblicato
2. `deploy` pubblica `dist` sul branch `gh-pages`

L'indirizzo dell'API dei form (`VITE_HIRING_API_URL`) è in `.env.production`: è pubblico, finisce nel JavaScript del
sito. Se manca, la build di produzione si ferma, perché i form candidature e contatti non potrebbero inviare nulla.

`npm run test:e2e` prova i due form in Chrome sulla build in `dist` (serve Chrome installato). Dopo la pubblicazione,
con la variabile d'ambiente `E2E_LIVE=1`, li prova sul sito online. Gli invii sono sempre simulati: non arrivano
candidature né email di prova.

## Contatti e social

- Form contatti in `src/components/ContactSection.tsx`: invia a `POST /v1/contact` dell'API (`VITE_HIRING_API_URL`), che inoltra via Resend a info@stele.it.com
- Alcuni social possono essere temporaneamente nascosti/commentati in attesa di aggiornamento contenuti

## Dove aggiornare i contenuti

- Copy e traduzioni: `src/contexts/LanguageContext.tsx`
- Composizione pagina: `src/pages/Index.tsx`
- Sezioni: `src/components/*Section.tsx`
- Navbar: `src/components/Navbar.tsx`
