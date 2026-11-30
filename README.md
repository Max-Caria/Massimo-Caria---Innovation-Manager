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
