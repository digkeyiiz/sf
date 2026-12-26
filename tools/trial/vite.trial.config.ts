import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
const root = import.meta.dirname;
const dir = path.resolve(root, 'public/assets/br');
const h = crypto.createHash('md5');
for (const f of fs.readdirSync(dir).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f)));
export default defineConfig({
  define: { __BR_ASSET_V__: JSON.stringify(h.digest('hex').slice(0, 8)) },
  plugins: [react({ jsxImportSource: '@i18n' }), tailwindcss(), { name: 'here', transformIndexHtml: (s) => s.replaceAll('__HERE__', process.env.HERE ?? '') }],
  resolve: { alias: { '@i18n': path.resolve(root, 'src/i18n') } },
  build: { outDir: 'trial', emptyOutDir: true },
});
