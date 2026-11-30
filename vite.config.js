import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Sito statico: nessuna chiave o variabile d'ambiente finisce nel codice inviato al browser.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
      },
    },
  },
});
