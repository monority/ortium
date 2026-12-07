import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { jsonSyntaxErrorHandler, securityHeadersMiddleware } from './server/securityHeaders.ts';
import { createVaultRouter } from './server/vaultRoutes.ts';
import { VaultStore } from './server/vaultStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_VERSION = '1.3.0';

function createViteClientShim(): string {
  return [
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
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '16kb' }));
  app.use(jsonSyntaxErrorHandler);

  const store = new VaultStore(path.resolve(__dirname, 'data'));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      version: APP_VERSION,
      uptimeSec: Math.floor(process.uptime()),
    });
  });

  app.use('/api/vault', createVaultRouter(store));
  app.use('/api', (_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    const viteClientShim = createViteClientShim();
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(viteClientShim);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`ORTIUM server listening on http://0.0.0.0:${port}`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}; flushing Vault store and closing server...`);
    server.close(() => {
      void store.flush().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start ORTIUM server:', err);
  process.exit(1);
});
