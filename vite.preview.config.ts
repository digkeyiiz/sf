import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

/** Serverless preview of the open world (bot matches only): npm run build:preview */
export default defineConfig({
  plugins: [react({ jsxImportSource: '@i18n' }), tailwindcss()],
  base: './',
  publicDir: false,
  resolve: { alias: { '@i18n': path.resolve(import.meta.dirname, 'src/i18n') } },
  build: {
    outDir: 'dist-preview',
    emptyOutDir: true,
    rollupOptions: { input: 'br.html', output: { entryFileNames: 'game.js', chunkFileNames: '[name].js', assetFileNames: 'game[extname]' } },
  },
});
