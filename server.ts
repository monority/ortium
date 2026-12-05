import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createVaultRouter } from './server/vaultRoutes.js';
import { VaultStore } from './server/vaultStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  const store = new VaultStore(path.resolve(__dirname, 'data'));
  app.use('/api/vault', createVaultRouter(store));

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    // HMR is disabled in preview; serve a lightweight client shim so CSS injection
    // works without opening failing WebSocket connections from /@vite/client.
    const viteClientShim = [
      'const sheets = new Map();',
      'export function updateStyle(id, content) {',
      '  let el = sheets.get(id);',
      '  if (!el) {',
      '    el = document.createElement("style");',
      '    el.setAttribute("type", "text/css");',
      '    el.setAttribute("data-vite-dev-id", id);',
      '    document.head.appendChild(el);',
      '    sheets.set(id, el);',
      '  }',
      '  if (el.textContent !== content) el.textContent = content;',
      '}',
      'export function removeStyle(id) {',
      '  const el = sheets.get(id);',
      '  if (el) { el.remove(); sheets.delete(id); }',
      '}',
      'const noop = () => {};',
      'export function createHotContext() {',
      '  return { data: {}, accept: noop, acceptExports: noop, dispose: noop, prune: noop, decline: noop, invalidate: noop, on: noop, off: noop, send: noop };',
      '}',
      'export function injectQuery(url, query) {',
      '  if (url[0] !== "." && url[0] !== "/") return url;',
      '  const pathname = url.replace(/[?#].*$/, "");',
      '  const { search, hash } = new URL(url, "http://vite.dev");',
      '  return `${pathname}?${query}${search ? "&" + search.slice(1) : ""}${hash || ""}`;',
      '}',
      'export class ErrorOverlay extends HTMLElement {}',
    ].join('\n');

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(viteClientShim);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ORTIUM server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ORTIUM server:', err);
  process.exit(1);
});
