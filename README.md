# consulting.destinova.it

Landing di Massimo Caria · Destinova Consulting: "Prima il problema".

Sito statico costruito con Vite. Nessun backend, nessuna chiave API, nessun tracciamento. I font sono ospitati sul sito stesso (pacchetti @fontsource), quindi la pagina non chiama servizi di terze parti.

## Sviluppo

```
npm install
npm run dev
```

## Pubblicazione

Vercel pubblica automaticamente il ramo `main`; ogni altro ramo genera un'anteprima.

Struttura:
- `index.html`: contenuti della pagina
- `src/style.css`: stile (design system Destinova)
- `src/main.js`: font e Value Proposition Canvas interattivo
- `public/`: immagine di anteprima social, sitemap, robots

## Dove fa male (messaggi vocali)

- Il sito registra fino a 60 secondi di voce e li invia a `/api/sfogo` (funzione Vercel a Francoforte).
- La funzione li passa allo script Google in `integrazioni/sfogati-drive.gs`, che li salva nella cartella Drive di Max e li cestina dopo 30 giorni.
- Variabili su Vercel, sia Production sia Preview: `SFOGATI_SCRIPT_URL` (URL /exec dell'app web) e `SFOGATI_SECRET` (la stessa chiave dello script).
- Dopo aver cambiato le variabili serve una nuova build.
